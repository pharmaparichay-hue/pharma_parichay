import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getStoreByOwner } from "@/lib/stores";
import { getStoreReferral } from "@/lib/referrals";
import {
  calculatePlanQuote,
  createPaymentRecord,
  isRazorpayConfigured,
  type PlanType,
} from "@/lib/payments";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const store = await getStoreByOwner(user.id);
  if (!store) {
    return NextResponse.json({ error: "Create your store first." }, { status: 400 });
  }

  const body = (await req.json().catch(() => ({}))) as { planType?: string };
  const planType: PlanType = body.planType === "half_yearly" ? "half_yearly" : "yearly";
  const referral = await getStoreReferral(store.id);
  const quote = calculatePlanQuote(planType, Boolean(referral));
  const amountPaise = quote.totalAmount * 100;

  if (isRazorpayConfigured()) {
    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `pp_${store.id}_${Date.now()}`,
        notes: {
          store_id: String(store.id),
          store_name: store.name,
          plan_type: planType,
        },
      }),
    });

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      return NextResponse.json(
        { error: `Razorpay order creation failed: ${errText}` },
        { status: 502 },
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    await createPaymentRecord({
      storeId: store.id,
      userId: user.id,
      quote,
      orderId: rzpOrder.id,
      mode: "razorpay",
    });

    return NextResponse.json({
      mode: "razorpay",
      keyId,
      orderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency,
      quote,
      prefill: {
        name: store.owner_name ?? store.name,
        email: user.email,
        contact: store.phone,
      },
      storeName: store.name,
    });
  }

  // Local test checkout fallback when RAZORPAY_KEY_ID / SECRET are not yet set
  const demoOrderId = `demo_order_${store.id}_${Date.now()}`;
  await createPaymentRecord({
    storeId: store.id,
    userId: user.id,
    quote,
    orderId: demoOrderId,
    mode: "demo",
  });

  return NextResponse.json({
    mode: "demo",
    keyId: "",
    orderId: demoOrderId,
    amountPaise,
    currency: "INR",
    quote,
    prefill: {
      name: store.owner_name ?? store.name,
      email: user.email,
      contact: store.phone,
    },
    storeName: store.name,
  });
}
