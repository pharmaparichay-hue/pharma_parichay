import "server-only";
import crypto from "crypto";
import type { Collection, Db } from "mongodb";
import { BRAND } from "./brand";
import { getDbAndEnsureSeed } from "./db";
import { nextId } from "./mongodb";
import { sendPaymentSuccessEmail } from "./notifications";

type Doc = { _id: number } & Record<string, unknown>;

function col(db: Db, name: string): Collection<Doc> {
  return db.collection<Doc>(name);
}

export type PlanType = "half_yearly" | "yearly";

export type PriceQuote = {
  planType: PlanType;
  label: string;
  durationDays: number;
  baseAmount: number;
  mrpAmount: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
};

export type PaymentRecord = {
  id: number;
  store_id: number;
  user_id: number;
  plan_type: PlanType;
  base_amount: number;
  discount_amount: number;
  gst_amount: number;
  total_amount: number;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: "created" | "paid" | "failed";
  mode: "razorpay" | "demo";
  created_at: string;
  paid_at: string | null;
};

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export async function isReferralDiscountEligible(storeId: number): Promise<boolean> {
  const db = await getDbAndEnsureSeed();
  const referral = await col(db, "referrals").findOne({ store_id: storeId });
  if (!referral) return false;
  if (referral.status === "rejected" || referral.status === "plan_paid" || referral.status === "paid") {
    return false;
  }
  const paidCount = await col(db, "payments").countDocuments({ store_id: storeId, status: "paid" });
  return paidCount === 0;
}

export function calculatePlanQuote(planType: PlanType, hasReferral: boolean): PriceQuote {
  const isYearly = planType === "yearly";
  const baseAmount = isYearly ? BRAND.priceYearly : BRAND.priceHalfYearly;
  const mrpAmount = isYearly ? BRAND.priceYearlyMrp : BRAND.priceHalfYearlyMrp;
  const discountAmount = hasReferral
    ? isYearly
      ? BRAND.referralYearly
      : BRAND.referralHalfYearly
    : 0;
  const taxableAmount = Math.max(0, baseAmount - discountAmount);
  const gstAmount = Math.round(taxableAmount * BRAND.gstRate);
  const totalAmount = taxableAmount + gstAmount;

  return {
    planType,
    label: isYearly ? "1 Year Plan (Custom Domain)" : "1 Year Plan (Subdomain)",
    durationDays: 365,
    baseAmount,
    mrpAmount,
    discountAmount,
    taxableAmount,
    gstAmount,
    totalAmount,
  };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function createPaymentRecord(input: {
  storeId: number;
  userId: number;
  quote: PriceQuote;
  orderId: string;
  mode: "razorpay" | "demo";
}): Promise<PaymentRecord> {
  const db = await getDbAndEnsureSeed();
  const id = await nextId("payments");
  const doc: PaymentRecord & { _id: number } = {
    _id: id,
    id,
    store_id: input.storeId,
    user_id: input.userId,
    plan_type: input.quote.planType,
    base_amount: input.quote.baseAmount,
    discount_amount: input.quote.discountAmount,
    gst_amount: input.quote.gstAmount,
    total_amount: input.quote.totalAmount,
    razorpay_order_id: input.orderId,
    razorpay_payment_id: null,
    status: "created",
    mode: input.mode,
    created_at: new Date().toISOString(),
    paid_at: null,
  };
  await col(db, "payments").insertOne(doc);
  return doc;
}

export async function getStorePayments(storeId: number): Promise<PaymentRecord[]> {
  const db = await getDbAndEnsureSeed();
  const docs = await col(db, "payments").find({ store_id: storeId }).sort({ created_at: -1 }).limit(20).toArray();
  return docs.map((d) => ({
    id: d._id,
    store_id: Number(d.store_id),
    user_id: Number(d.user_id),
    plan_type: (d.plan_type as PlanType) ?? "yearly",
    base_amount: Number(d.base_amount ?? 0),
    discount_amount: Number(d.discount_amount ?? 0),
    gst_amount: Number(d.gst_amount ?? 0),
    total_amount: Number(d.total_amount ?? 0),
    razorpay_order_id: String(d.razorpay_order_id ?? ""),
    razorpay_payment_id: (d.razorpay_payment_id as string | null) ?? null,
    status: (d.status as PaymentRecord["status"]) ?? "created",
    mode: (d.mode as PaymentRecord["mode"]) ?? "demo",
    created_at: String(d.created_at ?? ""),
    paid_at: (d.paid_at as string | null) ?? null,
  }));
}

export async function completePaymentAndActivatePlan(input: {
  orderId: string;
  paymentId: string;
}): Promise<{ ok: boolean; error?: string }> {
  const db = await getDbAndEnsureSeed();
  const payment = await col(db, "payments").findOne({ razorpay_order_id: input.orderId });
  if (!payment) return { ok: false, error: "Payment order not found." };
  if (payment.status === "paid") return { ok: true };

  const nowIso = new Date().toISOString();
  const storeId = Number(payment.store_id);
  const planType = (payment.plan_type as PlanType) ?? "yearly";
  const durationDays = 365;

  await col(db, "payments").updateOne(
    { _id: payment._id },
    { $set: { status: "paid", razorpay_payment_id: input.paymentId, paid_at: nowIso } },
  );

  // Extend store plan_expires_at from max(now, current expiry)
  const store = await col(db, "stores").findOne({ _id: storeId });
  if (store) {
    const currentExpiry = Math.max(
      Date.now(),
      store.plan_expires_at ? new Date(String(store.plan_expires_at)).getTime() : 0,
    );
    const nextExpiry = new Date(currentExpiry + durationDays * 24 * 60 * 60 * 1000).toISOString();
    await col(db, "stores").updateOne(
      { _id: storeId },
      {
        $set: {
          plan_type: planType,
          plan_expires_at: nextExpiry,
        },
      },
    );

    const ownerUserId = Number(store.owner_id ?? payment.user_id ?? 0);
    const owner = ownerUserId ? await col(db, "users").findOne({ _id: ownerUserId }) : null;
    const ownerEmail = owner?.email ? String(owner.email) : "";
    if (ownerEmail) {
      await sendPaymentSuccessEmail({
        store: {
          id: storeId,
          name: String(store.name ?? "Your Store"),
          slug: String(store.slug ?? ""),
          custom_domain: store.custom_domain ? String(store.custom_domain) : null,
          domain_verified: Number(store.domain_verified ?? 0),
          plan_type: planType,
          plan_expires_at: nextExpiry,
        },
        ownerEmail,
        planLabel: planType === "yearly" ? "1 Year · Custom Domain Plan" : "1 Year · Subdomain Plan",
        totalAmount: Number(payment.total_amount ?? 0),
        paymentId: input.paymentId,
        validUntil: nextExpiry,
      });
    }
  }

  // Automatically unlock Agent Referral commission once on the first paid plan only
  const referral = await col(db, "referrals").findOne({ store_id: storeId });
  if (referral && referral.status !== "plan_paid" && referral.status !== "paid" && referral.status !== "rejected") {
    const commission =
      planType === "yearly" ? BRAND.agentCommissionYearly : BRAND.agentCommissionHalfYearly;
    await col(db, "referrals").updateOne(
      { _id: referral._id },
      { $set: { plan_type: planType, commission, status: "plan_paid" } },
    );
  }

  return { ok: true };
}
