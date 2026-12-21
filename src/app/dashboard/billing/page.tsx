import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, Check, CreditCard, Receipt, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/brand";
import { getStoreByOwner, hasActiveTrial, hasPaidPlan, isTrialExpired } from "@/lib/stores";
import { getStoreReferral } from "@/lib/referrals";
import { calculatePlanQuote, getStorePayments, isRazorpayConfigured, isReferralDiscountEligible } from "@/lib/payments";
import { PayPlanButton } from "@/components/pp/razorpay-checkout";

export const metadata: Metadata = { title: "Billing & Plans" };
export const dynamic = "force-dynamic";

const FEATURES = [
  "Your own store website with SSL",
  "Licence, pharmacist, timings and map link",
  "Weekly stock upload & Quick Mobile Edit Grid",
  "Print-ready A4 & A5 counter QR poster",
  "1 year technical support (WhatsApp only)",
  "Onboarding training & support",
];

export default async function DashboardBillingPage() {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) redirect("/dashboard/setup");

  const [referral, payments, hasReferral] = await Promise.all([
    getStoreReferral(store.id),
    getStorePayments(store.id),
    isReferralDiscountEligible(store.id),
  ]);

  const hasPaid = hasPaidPlan(store);
  const trialActive = !hasPaid && hasActiveTrial(store);
  const trialExpired = isTrialExpired(store);
  const halfQuote = calculatePlanQuote("half_yearly", hasReferral);
  const yearQuote = calculatePlanQuote("yearly", hasReferral);
  const razorpayReady = isRazorpayConfigured();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
            <ArrowLeft className="size-3.5" /> Back to dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Billing &amp; Subscription</h1>
          <p className="text-sm text-muted-foreground">
            {store.name} ·{" "}
            {hasPaid && store.plan_expires_at ? (
              <>Plan active until <strong className="text-ink">{formatDate(store.plan_expires_at)}</strong></>
            ) : trialActive && store.trial_ends_at ? (
              <>7-Day Free Trial active until <strong className="text-emerald-700">{formatDate(store.trial_ends_at)}</strong></>
            ) : trialExpired && store.trial_ends_at ? (
              <strong className="text-red-600">7-day trial ended on {formatDate(store.trial_ends_at)} — choose a plan below</strong>
            ) : (
              <strong className="text-amber-700">No active plan — choose a plan below</strong>
            )}
          </p>
        </div>
        <span className={`chip ${razorpayReady ? "chip-green" : "chip-amber"}`}>
          <ShieldCheck /> {razorpayReady ? "Razorpay Live/Test Ready" : "Local Test Checkout Mode"}
        </span>
      </div>

      {hasReferral && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-xs font-semibold text-green-900">
          <BadgeCheck className="size-4 text-green-700" />
          Referral code <strong>{referral?.agent_code}</strong> applied — you get ₹{halfQuote.discountAmount} off on Subdomain Plan (1 Year) or ₹{yearQuote.discountAmount} off on Custom Domain Plan (1 Year)!
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1 Year Subdomain Plan */}
        <section className="card-pp relative flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-brand">1 YEAR · SUBDOMAIN PLAN</p>
              <span className="chip chip-grey">365 Days · 7-Day Trial</span>
            </div>
            <p className="mt-4 flex flex-wrap items-baseline gap-2.5">
              <span className="text-lg font-bold text-muted-foreground line-through">
                ₹{halfQuote.mrpAmount.toLocaleString("en-IN")}
              </span>
              <span className="text-4xl font-extrabold text-ink">
                ₹{halfQuote.taxableAmount.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-muted-foreground">+ 18% GST</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total payable: <strong className="text-ink">₹{halfQuote.totalAmount.toLocaleString("en-IN")}</strong> (incl. ₹{halfQuote.gstAmount} GST)
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {FEATURES.map((f) => (
                <li key={`6m-${f}`} className="flex gap-2">
                  <Check className="size-4 shrink-0 text-brand" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6">
            <PayPlanButton
              planType="half_yearly"
              variant="outline"
              label={`Pay ₹${halfQuote.totalAmount.toLocaleString("en-IN")} (1 Yr Subdomain)`}
            />
          </div>
        </section>

        {/* 1 Year Custom Domain Plan */}
        <section className="card-pp relative flex flex-col justify-between p-6 ring-2 ring-brand sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-brand">1 YEAR · CUSTOM DOMAIN PLAN</p>
              <span className="chip chip-saffron">365 Days · Custom Domain</span>
            </div>
            <p className="mt-4 flex flex-wrap items-baseline gap-2.5">
              <span className="text-lg font-bold text-muted-foreground line-through">
                ₹{yearQuote.mrpAmount.toLocaleString("en-IN")}
              </span>
              <span className="text-4xl font-extrabold text-ink">
                ₹{yearQuote.taxableAmount.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-muted-foreground">+ 18% GST</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total payable: <strong className="text-ink">₹{yearQuote.totalAmount.toLocaleString("en-IN")}</strong> (incl. ₹{yearQuote.gstAmount} GST)
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {FEATURES.map((f) => (
                <li key={`1y-${f}`} className="flex gap-2">
                  <Check className="size-4 shrink-0 text-brand" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6">
            <PayPlanButton
              planType="yearly"
              variant="primary"
              label={`Pay ₹${yearQuote.totalAmount.toLocaleString("en-IN")} (1 Yr Custom Domain)`}
            />
          </div>
        </section>
      </div>

      {/* Payment History */}
      <section className="card-pp overflow-hidden">
        <header className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Receipt className="size-5 text-brand" /> Payment History
          </h2>
        </header>
        {payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            <CreditCard className="mx-auto mb-2 size-7 opacity-50" />
            {trialActive && store.trial_ends_at
              ? `No payments yet. Your store is currently on 7-day free trial until ${formatDate(store.trial_ends_at)}.`
              : trialExpired && store.trial_ends_at
                ? `No payments yet. Your 7-day free trial ended on ${formatDate(store.trial_ends_at)}. Choose a 1-year plan above to reactivate.`
                : "No payments yet. Choose a 1-year plan above to activate your store subscription."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-3 py-3">Plan</th>
                  <th className="px-3 py-3">Order / Payment ID</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-mint/50">
                    <td className="px-5 py-3 text-xs text-muted-foreground">{formatDate(p.paid_at ?? p.created_at)}</td>
                    <td className="px-3 py-3 font-semibold">
                      {p.plan_type === "yearly" ? "1 Year (Custom Domain)" : "1 Year (Subdomain)"}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                      {p.razorpay_payment_id ?? p.razorpay_order_id}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`chip ${p.status === "paid" ? "chip-green" : "chip-amber"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-bold tabular-nums">
                      ₹{p.total_amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
