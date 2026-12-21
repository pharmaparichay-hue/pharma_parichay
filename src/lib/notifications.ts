import "server-only";
import type { Collection, Db } from "mongodb";
import { BRAND, displayUrl, formatDate, SITE_URL, storeUrl } from "./brand";
import { getDbAndEnsureSeed } from "./db";
import { escapeHtml, sendEmail } from "./email";
import { nextId } from "./mongodb";
import { hasPaidPlan } from "./stores";

export type EmailLogType =
  | "store_live"
  | "payment_success"
  | "store_verified"
  | "draft_reminder"
  | "trial_expiring"
  | "plan_expiring"
  | "weekly_stock_due";

export type EmailLogRecord = {
  id: number;
  store_id: number | null;
  store_name: string | null;
  to: string;
  type: EmailLogType;
  period_key: string | null;
  subject: string;
  status: "sent" | "failed";
  provider: string;
  error: string | null;
  sent_at: string;
};

type Doc = { _id: number } & Record<string, unknown>;

function col(db: Db, name: string): Collection<Doc> {
  return db.collection<Doc>(name);
}

const CONTACT_EMAIL = "pharmaparichay@gmail.com";
const SUPPORT_PHONE = "+91 83686 29022";

function wrapEmailHtml(opts: {
  badge: string;
  title: string;
  intro: string;
  rows?: Array<[string, string]>;
  ctaLabel: string;
  ctaUrl: string;
  secondaryNote?: string;
}): string {
  const rowsHtml = opts.rows?.length
    ? `<table style="width:100%;border-collapse:collapse;margin:18px 0;background:#ffffff;border:1px solid #dbe6f5;border-radius:12px;overflow:hidden;">
        ${opts.rows
          .map(
            ([k, v]) => `<tr>
              <td style="padding:10px 14px;border-bottom:1px solid #eef3fb;font-size:13px;color:#526680;font-weight:600;width:42%;">${escapeHtml(k)}</td>
              <td style="padding:10px 14px;border-bottom:1px solid #eef3fb;font-size:13px;color:#0f2847;font-weight:700;word-break:break-word;">${escapeHtml(v)}</td>
            </tr>`,
          )
          .join("")}
      </table>`
    : "";

  return `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#f7faff;border-radius:16px;border:1px solid #dbe6f5;color:#0f2847;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:800;color:#15803d;letter-spacing:0.06em;text-transform:uppercase;">
        ${escapeHtml(BRAND.name)} · ${escapeHtml(opts.badge)}
      </p>
      <h1 style="margin:0 0 10px;font-size:22px;font-weight:800;line-height:1.25;color:#091c47;">
        ${escapeHtml(opts.title)}
      </h1>
      <p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:#384d6b;">
        ${escapeHtml(opts.intro)}
      </p>
      ${rowsHtml}
      <div style="margin:22px 0 18px;">
        <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#0d3c91;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
          ${escapeHtml(opts.ctaLabel)} →
        </a>
      </div>
      ${
        opts.secondaryNote
          ? `<p style="margin:0 0 14px;font-size:12.5px;line-height:1.5;color:#475d7a;">${escapeHtml(opts.secondaryNote)}</p>`
          : ""
      }
      <hr style="border:none;border-top:1px solid #dbe6f5;margin:18px 0;" />
      <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
        Need help? WhatsApp / Call <strong>${SUPPORT_PHONE}</strong> (10:00 AM – 6:00 PM) or email
        <a href="mailto:${CONTACT_EMAIL}" style="color:#0d3c91;">${CONTACT_EMAIL}</a>.<br />
        ${escapeHtml(BRAND.name)} is a cloud system owned by <a href="https://sociallyconnect.in/" style="color:#0d3c91;">SociallyConnect</a>.
      </p>
    </div>
  `.trim();
}

async function hasEmailBeenSent(storeId: number, type: EmailLogType, periodKey: string): Promise<boolean> {
  const db = await getDbAndEnsureSeed();
  const hit = await col(db, "email_logs").findOne({
    store_id: storeId,
    type,
    period_key: periodKey,
    status: "sent",
  } as Record<string, unknown>);
  return Boolean(hit);
}

export async function sendAndLogEmail(opts: {
  storeId: number | null;
  storeName: string | null;
  to: string;
  type: EmailLogType;
  periodKey?: string | null;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  const recipient = opts.to.trim();
  if (!recipient || !recipient.includes("@")) return false;

  const result = await sendEmail({
    to: recipient,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });

  try {
    const db = await getDbAndEnsureSeed();
    const id = await nextId("email_logs");
    await col(db, "email_logs").insertOne({
      _id: id,
      store_id: opts.storeId,
      store_name: opts.storeName,
      to: recipient,
      type: opts.type,
      period_key: opts.periodKey ?? null,
      subject: opts.subject,
      status: result.ok ? "sent" : "failed",
      provider: result.provider,
      error: result.ok ? null : result.error,
      sent_at: new Date().toISOString(),
    });
  } catch {
    // Logging should never block the caller
  }

  return result.ok;
}

type StoreEmailTarget = {
  id: number;
  name: string;
  slug: string;
  custom_domain?: string | null;
  domain_verified?: number;
  trial_ends_at?: string | null;
  plan_type?: string | null;
  plan_expires_at?: string | null;
};

export async function sendStoreLiveEmail(store: StoreEmailTarget, ownerEmail: string) {
  const base = SITE_URL.replace(/\/$/, "");
  const liveUrl = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const subdomainLabel = displayUrl(store.slug, store.custom_domain, store.domain_verified);
  const paid = hasPaidPlan(store);
  const planName = paid
    ? store.plan_type === "yearly"
      ? "1 Year · Custom Domain Plan"
      : "1 Year · Subdomain Plan"
    : `${BRAND.trialDays}-Day Free Trial (Subdomain)`;
  const validUntil = paid ? formatDate(store.plan_expires_at) : formatDate(store.trial_ends_at);

  const subject = `Welcome to ${BRAND.name}! ${store.name} is now live`;
  const html = wrapEmailHtml({
    badge: "Store Live",
    title: `Thank you! ${store.name} is now live`,
    intro:
      "Thank you for registering your medical store on Pharma Parichay. Your online storefront, drug licence disclosure, pharmacist card, and counter QR poster are now ready.",
    rows: [
      ["Store Name", store.name],
      ["Store Website / Subdomain", subdomainLabel],
      ["Direct Link", liveUrl],
      ["Active Plan", planName],
      ["Amount Paid", paid ? "Paid" : "₹0 (7-Day Free Trial)"],
      ["Valid Until", validUntil],
    ],
    ctaLabel: "Open Store Dashboard",
    ctaUrl: `${base}/dashboard`,
    secondaryNote: paid
      ? "Remember to upload your closing medicine stock every week to stay compliant."
      : `Your ${BRAND.trialDays}-day free trial is active until ${validUntil}. You can upgrade anytime from Billing & Plans.`,
  });

  const text = `Thank you! ${store.name} is now live on ${BRAND.name}.\nWebsite: ${liveUrl}\nPlan: ${planName}\nValid until: ${validUntil}\nDashboard: ${base}/dashboard`;

  return sendAndLogEmail({
    storeId: store.id,
    storeName: store.name,
    to: ownerEmail,
    type: "store_live",
    periodKey: `live_${store.id}`,
    subject,
    html,
    text,
  });
}

export async function sendPaymentSuccessEmail(opts: {
  store: StoreEmailTarget;
  ownerEmail: string;
  planLabel: string;
  totalAmount: number;
  paymentId: string;
  validUntil: string;
}) {
  const base = SITE_URL.replace(/\/$/, "");
  const liveUrl = storeUrl(opts.store.slug, opts.store.custom_domain, opts.store.domain_verified);
  const subdomainLabel = displayUrl(opts.store.slug, opts.store.custom_domain, opts.store.domain_verified);
  const validFormatted = formatDate(opts.validUntil);
  const subject = `Payment Receipt: ₹${opts.totalAmount.toLocaleString("en-IN")} received for ${opts.store.name}`;

  const html = wrapEmailHtml({
    badge: "Payment Confirmed",
    title: `Thank you for your payment!`,
    intro: `We have received your payment for ${opts.store.name}. Your subscription is active and your store website is live.`,
    rows: [
      ["Store Name", opts.store.name],
      ["Store Website / Subdomain", subdomainLabel],
      ["Direct Link", liveUrl],
      ["Plan Selected", opts.planLabel],
      ["Amount Paid (incl. GST)", `₹${opts.totalAmount.toLocaleString("en-IN")}`],
      ["Payment ID", opts.paymentId],
      ["Plan Valid Until", validFormatted],
    ],
    ctaLabel: "View Billing & Dashboard",
    ctaUrl: `${base}/dashboard/billing`,
    secondaryNote: "Keep uploading your weekly medicine stock from your dashboard so customers always see fresh prices.",
  });

  const text = `Thank you for your payment of ₹${opts.totalAmount} for ${opts.store.name} (${opts.planLabel}).\nPayment ID: ${opts.paymentId}\nWebsite: ${liveUrl}\nValid until: ${validFormatted}\nBilling: ${base}/dashboard/billing`;

  return sendAndLogEmail({
    storeId: opts.store.id,
    storeName: opts.store.name,
    to: opts.ownerEmail,
    type: "payment_success",
    periodKey: opts.paymentId,
    subject,
    html,
    text,
  });
}

export async function sendStoreVerifiedEmail(store: StoreEmailTarget, ownerEmail: string) {
  const base = SITE_URL.replace(/\/$/, "");
  const liveUrl = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const subject = `Verified Badge Active: ${store.name} is now verified on ${BRAND.name}`;

  const html = wrapEmailHtml({
    badge: "Verified Medical Store",
    title: `Congratulations! ${store.name} is verified`,
    intro:
      "Our team has verified your drug licence and pharmacy details. Your public website now displays the green Verified Medical Store badge.",
    rows: [
      ["Store Name", store.name],
      ["Live Website", liveUrl],
      ["Verification Status", "Verified"],
    ],
    ctaLabel: "View Your Live Website",
    ctaUrl: liveUrl,
    secondaryNote: `You can print your counter QR poster anytime from ${base}/s/${store.slug}/poster.`,
  });

  const text = `Congratulations! ${store.name} is now verified on ${BRAND.name}.\nLive website: ${liveUrl}\nQR poster: ${base}/s/${store.slug}/poster`;

  return sendAndLogEmail({
    storeId: store.id,
    storeName: store.name,
    to: ownerEmail,
    type: "store_verified",
    periodKey: `verified_${new Date().toISOString().slice(0, 10)}`,
    subject,
    html,
    text,
  });
}

export type ReminderSweepResult = {
  checkedStores: number;
  sent: number;
  failed: number;
  skipped: number;
};

/**
 * Checks all non-sample stores and sends due reminders:
 * 1) Incomplete draft setup (after 12+ hours, max every 2 days)
 * 2) 7-day trial expiring within 24–36 hours
 * 3) Paid plan expiring in 7 days or 1 day
 * 4) Weekly stock overdue / due (6+ days since last publish)
 */
export async function runDailyReminderSweep(): Promise<ReminderSweepResult> {
  const db = await getDbAndEnsureSeed();
  const storesCol = db.collection("stores");
  const usersCol = db.collection("users");
  const pubsCol = db.collection("stock_publications");

  const stores = await storesCol.find({ is_sample: { $ne: 1 } }).toArray();
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;
  const base = SITE_URL.replace(/\/$/, "");
  const todayKey = new Date(now).toISOString().slice(0, 10);

  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const s of stores) {
    const storeId = Number(s._id);
    const owner = s.owner_id ? await usersCol.findOne({ _id: s.owner_id }) : null;
    const ownerEmail = owner?.email ? String(owner.email).trim() : "";
    if (!ownerEmail || ownerEmail.endsWith(".test")) {
      skipped++;
      continue;
    }

    const storeName = String(s.name || "Your Medical Store");
    const status = String(s.status || "draft");
    const createdAtMs = s.created_at ? new Date(String(s.created_at)).getTime() : 0;

    // 1. Incomplete setup reminder (draft stores older than 12 hours, 2-day bucket)
    if (status === "draft" && createdAtMs > 0 && now - createdAtMs >= 12 * 60 * 60 * 1000) {
      const twoDayBucket = Math.floor(now / (2 * DAY_MS));
      const periodKey = `draft_${twoDayBucket}`;
      if (!(await hasEmailBeenSent(storeId, "draft_reminder", periodKey))) {
        const ok = await sendAndLogEmail({
          storeId,
          storeName,
          to: ownerEmail,
          type: "draft_reminder",
          periodKey,
          subject: `Complete your setup: ${storeName} is waiting to go live`,
          html: wrapEmailHtml({
            badge: "Setup Reminder",
            title: `Finish setting up ${storeName}`,
            intro:
              "You started creating your medical store website on Pharma Parichay, but your setup is not finished yet. Complete the remaining steps and launch with a 7-day free trial.",
            rows: [
              ["Store Name", storeName],
              ["Current Status", "Setup incomplete (Draft)"],
            ],
            ctaLabel: "Complete Store Setup",
            ctaUrl: `${base}/dashboard/setup`,
          }),
          text: `Finish setting up ${storeName} on ${BRAND.name} and launch with a 7-day free trial: ${base}/dashboard/setup`,
        });
        if (ok) sent++;
        else failed++;
      }
      continue;
    }

    if (status !== "live") {
      skipped++;
      continue;
    }

    const planExpiresMs = s.plan_expires_at ? new Date(String(s.plan_expires_at)).getTime() : 0;
    const trialEndsMs = s.trial_ends_at ? new Date(String(s.trial_ends_at)).getTime() : 0;
    const hasPaid = planExpiresMs > now;

    // 2. Trial expiring in ~1 day (within 0 to 36 hours left, non-paid stores)
    if (!hasPaid && trialEndsMs > now && trialEndsMs - now <= 36 * 60 * 60 * 1000) {
      const periodKey = `trial_1d_${String(s.trial_ends_at).slice(0, 10)}`;
      if (!(await hasEmailBeenSent(storeId, "trial_expiring", periodKey))) {
        const endFormatted = formatDate(String(s.trial_ends_at));
        const ok = await sendAndLogEmail({
          storeId,
          storeName,
          to: ownerEmail,
          type: "trial_expiring",
          periodKey,
          subject: `Action Required: 7-Day Free Trial for ${storeName} ends on ${endFormatted}`,
          html: wrapEmailHtml({
            badge: "Trial Ending Soon",
            title: `Your 7-day free trial ends tomorrow`,
            intro: `Your 7-day free trial for ${storeName} ends on ${endFormatted}. Upgrade now so your public store website and QR code stay online without interruption.`,
            rows: [
              ["Store Name", storeName],
              ["Trial Ends On", endFormatted],
              ["1 Year Subdomain Plan", `₹${BRAND.priceHalfYearly} + 18% GST`],
              ["1 Year Custom Domain Plan", `₹${BRAND.priceYearly} + 18% GST`],
            ],
            ctaLabel: "Upgrade Plan Now",
            ctaUrl: `${base}/dashboard/billing`,
          }),
          text: `Your 7-day free trial for ${storeName} ends on ${endFormatted}. Upgrade now to keep your website live: ${base}/dashboard/billing`,
        });
        if (ok) sent++;
        else failed++;
      }
    }

    // 3. Paid plan expiring in 7 days or 1 day
    if (hasPaid) {
      const msLeft = planExpiresMs - now;
      const daysLeft = Math.ceil(msLeft / DAY_MS);
      const milestone = daysLeft <= 1 ? "1d" : daysLeft <= 7 ? "7d" : null;
      if (milestone) {
        const periodKey = `plan_${milestone}_${String(s.plan_expires_at).slice(0, 10)}`;
        if (!(await hasEmailBeenSent(storeId, "plan_expiring", periodKey))) {
          const expFormatted = formatDate(String(s.plan_expires_at));
          const ok = await sendAndLogEmail({
            storeId,
            storeName,
            to: ownerEmail,
            type: "plan_expiring",
            periodKey,
            subject: `Renewal Reminder: ${storeName} plan expires on ${expFormatted}`,
            html: wrapEmailHtml({
              badge: "Plan Renewal",
              title: `Your ${BRAND.name} plan expires in ${daysLeft} day(s)`,
              intro: `Renew your annual subscription for ${storeName} before ${expFormatted} to keep your medical store website and QR code active.`,
              rows: [
                ["Store Name", storeName],
                ["Plan Expires On", expFormatted],
              ],
              ctaLabel: "Renew Plan Now",
              ctaUrl: `${base}/dashboard/billing`,
            }),
            text: `Your ${BRAND.name} plan for ${storeName} expires on ${expFormatted}. Renew now: ${base}/dashboard/billing`,
          });
          if (ok) sent++;
          else failed++;
        }
      }
    }

    // 4. Weekly stock reminder (active store whose last stock publish is >= 6 days old)
    const activeAccess = hasPaid || trialEndsMs > now;
    if (activeAccess) {
      const pub = await pubsCol.find({ store_id: storeId }).sort({ published_at: -1, _id: -1 }).limit(1).next();
      const lastPubMs = pub?.published_at ? new Date(String(pub.published_at)).getTime() : 0;
      const stockDue = !lastPubMs || now - lastPubMs >= 6 * DAY_MS;
      if (stockDue) {
        // Send at most once per 7-day window
        const weekBucket = Math.floor(now / (7 * DAY_MS));
        const periodKey = `stock_w${weekBucket}_${todayKey.slice(0, 4)}`;
        if (!(await hasEmailBeenSent(storeId, "weekly_stock_due", periodKey))) {
          const lastText = pub?.published_at ? formatDate(String(pub.published_at)) : "Never uploaded";
          const ok = await sendAndLogEmail({
            storeId,
            storeName,
            to: ownerEmail,
            type: "weekly_stock_due",
            periodKey,
            subject: `Weekly Stock Reminder: Update medicine stock for ${storeName}`,
            html: wrapEmailHtml({
              badge: "Weekly Stock Due",
              title: `Time to update your weekly medicine stock`,
              intro: `Please upload this week's closing stock Excel/CSV for ${storeName} before the week ends so patients see accurate medicine availability and prices.`,
              rows: [
                ["Store Name", storeName],
                ["Last Stock Upload", lastText],
              ],
              ctaLabel: "Upload Stock Now",
              ctaUrl: `${base}/dashboard#stock-upload`,
            }),
            text: `Please upload this week's medicine stock for ${storeName} (last upload: ${lastText}): ${base}/dashboard#stock-upload`,
          });
          if (ok) sent++;
          else failed++;
        }
      }
    }
  }

  return { checkedStores: stores.length, sent, failed, skipped };
}

export async function listEmailLogs(opts?: {
  filter?: "all" | "sent" | "failed" | "reminders";
  q?: string;
  limit?: number;
}): Promise<EmailLogRecord[]> {
  const db = await getDbAndEnsureSeed();
  const where: Record<string, unknown> = {};
  if (opts?.filter === "sent") where.status = "sent";
  else if (opts?.filter === "failed") where.status = "failed";
  else if (opts?.filter === "reminders") {
    where.type = { $in: ["draft_reminder", "trial_expiring", "plan_expiring", "weekly_stock_due"] };
  }

  if (opts?.q?.trim()) {
    const q = opts.q.trim();
    where.$or = [
      { to: { $regex: q, $options: "i" } },
      { store_name: { $regex: q, $options: "i" } },
      { subject: { $regex: q, $options: "i" } },
    ];
  }

  const docs = await col(db, "email_logs")
    .find(where)
    .sort({ sent_at: -1, _id: -1 })
    .limit(opts?.limit ?? 200)
    .toArray();

  return docs.map((d) => ({
    id: Number(d._id),
    store_id: d.store_id !== null && d.store_id !== undefined ? Number(d.store_id) : null,
    store_name: d.store_name ? String(d.store_name) : null,
    to: String(d.to ?? ""),
    type: String(d.type ?? "store_live") as EmailLogType,
    period_key: d.period_key ? String(d.period_key) : null,
    subject: String(d.subject ?? ""),
    status: d.status === "failed" ? "failed" : "sent",
    provider: String(d.provider ?? "smtp"),
    error: d.error ? String(d.error) : null,
    sent_at: String(d.sent_at ?? ""),
  }));
}
