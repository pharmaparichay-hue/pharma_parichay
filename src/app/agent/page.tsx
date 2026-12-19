import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, BadgeCheck, CheckCircle2, Clock, ExternalLink, IndianRupee, ShieldCheck, Store, UserPlus, Wallet,
} from "lucide-react";
import { BRAND, SITE_URL, formatDate } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { MAX_WITHDRAWAL, MIN_WITHDRAWAL, getAgentByUser, getAgentWallet } from "@/lib/referrals";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { Logo } from "@/components/pp/logo";
import { LogoutButton } from "@/components/pp/logout-button";
import { AgentDashboardControls, AgentProfileForm, AgentWithdrawCard } from "@/components/pp/agent-dashboard-client";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/agent");
}

const STATUS_META = {
  joined: { label: "Joined · Pending licence", cls: "chip-amber" },
  licence_verified: { label: "Licence verified · Waiting plan", cls: "chip-grey" },
  plan_paid: { label: "Plan active · Payout pending", cls: "chip-saffron" },
  paid: { label: "Paid", cls: "chip-green" },
  rejected: { label: "Rejected", cls: "chip-red" },
} as const;

export default async function AgentPage() {
  const user = await getUser();
  const agent = user ? await getAgentByUser(user.id) : null;
  const wallet = agent ? await getAgentWallet(agent.id) : null;
  const referrals = wallet?.referrals ?? [];
  const withdrawals = wallet?.withdrawals ?? [];
  const totalEarned = wallet?.totalEarned ?? 0;
  const pendingWithdrawal = wallet?.pendingWithdrawal ?? 0;
  const availableBalance = wallet?.availableBalance ?? 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f7ff]">
      <header className="border-b border-border bg-white">
        <div className="container-pp flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="chip chip-green hidden sm:inline-flex">Partner Program</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn btn-ghost px-3 text-xs sm:text-sm">Public site</Link>
            {user ? (
              <>
                <Link href="/dashboard" className="btn btn-outline px-3 text-xs sm:text-sm">Store Dashboard</Link>
                <LogoutButton email={user.email} />
              </>
            ) : (
              <Link href="/login?next=/agent" className="btn btn-primary px-4 py-2 text-xs sm:text-sm">
                Log in / Join <ArrowRight />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container-pp flex-1 space-y-6 py-8">
        {!user ? (
          <div className="mx-auto max-w-4xl space-y-6">
            <section className="card-pp p-6 sm:p-8">
              <span className="chip chip-green"><UserPlus /> Field Partner Program</span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Refer Medical Stores &amp; Earn Commission
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Anyone can join — Medical Representatives, students, freelancers, or local partners. Help medical stores go online on Pharma Parichay and earn direct UPI payouts on every paid plan.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-mint/60 p-5">
                  <p className="text-xs font-bold text-brand uppercase">1 Year · Subdomain Plan (₹{BRAND.priceHalfYearly.toLocaleString("en-IN")})</p>
                  <p className="mt-1 text-3xl font-extrabold text-ink">₹{BRAND.agentCommissionHalfYearly}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Agent commission per verified store</p>
                </div>
                <div className="rounded-2xl border border-brand/30 bg-brand-soft/45 p-5">
                  <p className="text-xs font-bold text-brand-deep uppercase">1 Year · Custom Domain Plan (₹{BRAND.priceYearly.toLocaleString("en-IN")})</p>
                  <p className="mt-1 text-3xl font-extrabold text-brand-deep">₹{BRAND.agentCommissionYearly}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Agent commission per verified store</p>
                </div>
              </div>
              <div className="mt-6">
                <Link href="/login?next=/agent" className="btn btn-lg btn-primary">
                  Join with Email OTP <ArrowRight />
                </Link>
              </div>
            </section>
          </div>
        ) : !agent ? (
          <div className="mx-auto max-w-2xl space-y-5">
            <section className="card-pp p-6 sm:p-8">
              <span className="chip chip-green"><ShieldCheck /> Step 1 of 1</span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Activate your Agent Partner Code
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Logged in as <strong>{user.email}</strong>. Enter your name, mobile, city and UPI ID to get your unique referral code.
              </p>
              <div className="mt-6">
                <AgentProfileForm />
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hero Partner Card */}
            <section className="card-pp border-brand/25 p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip chip-green"><BadgeCheck /> Field Partner Active</span>
                    <span className="text-xs font-semibold text-muted-foreground">{agent.name} · {agent.city}</span>
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    Agent Refer &amp; Earn Dashboard
                  </h1>
                  <AgentDashboardControls
                    agent={agent}
                    inviteUrl={`${SITE_URL}/login?ref=${encodeURIComponent(agent.code)}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-[440px] lg:shrink-0">
                  <div className="rounded-2xl border border-border bg-mint/60 p-3.5">
                    <p className="text-[11px] font-semibold text-muted-foreground">Available balance</p>
                    <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-[oklch(0.42_0.13_145)]">
                      <IndianRupee className="size-4" />{availableBalance}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-amber-50/70 p-3.5">
                    <p className="text-[11px] font-semibold text-amber-800">Pending (24h UPI)</p>
                    <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-amber-900">
                      <Clock className="size-4" />₹{pendingWithdrawal}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-2xl border border-border bg-brand-soft/45 p-3.5 sm:col-span-1">
                    <p className="text-[11px] font-semibold text-brand-deep">Total earned</p>
                    <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-ink">
                      ₹{totalEarned}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Withdraw to UPI (Min ₹500 · Max ₹2,000 · 24h SLA) */}
            <AgentWithdrawCard
              availableBalance={availableBalance}
              upiId={agent.upi_id}
              minWithdrawal={MIN_WITHDRAWAL}
              maxWithdrawal={MAX_WITHDRAWAL}
            />

            {/* Commission Rates Strip */}
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="card-pp flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase">1 Year · Subdomain (₹{BRAND.priceHalfYearly.toLocaleString("en-IN")})</p>
                  <p className="mt-1 text-lg font-extrabold text-ink">₹{BRAND.agentCommissionHalfYearly} Agent Commission</p>
                </div>
                <span className="chip chip-grey">Per store</span>
              </div>
              <div className="card-pp flex items-center justify-between gap-4 border-brand/30 bg-brand-soft/30 p-5">
                <div>
                  <p className="text-xs font-bold text-brand uppercase">1 Year · Custom Domain (₹{BRAND.priceYearly.toLocaleString("en-IN")})</p>
                  <p className="mt-1 text-lg font-extrabold text-brand-deep">₹{BRAND.agentCommissionYearly} Agent Commission</p>
                </div>
                <span className="chip chip-green">Best commission</span>
              </div>
            </section>

            {/* Referred Stores Table */}
            <section className="card-pp overflow-hidden">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-5">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Store className="size-5 text-brand" /> Stores You Registered ({referrals.length})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Status updates automatically when the store&apos;s drug licence is verified and their plan is activated.
                  </p>
                </div>
              </header>

              {referrals.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No stores referred yet. Share your code <strong>{agent.code}</strong> or invite link above with medical store owners.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
                      <tr>
                        <th className="px-5 py-3">Medical Store</th>
                        <th className="px-3 py-3">Plan</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3 text-right">Commission</th>
                        <th className="px-5 py-3 text-right">Date / UTR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {referrals.map((r) => {
                        const meta = STATUS_META[r.status] ?? STATUS_META.joined;
                        return (
                          <tr key={r.id} className="hover:bg-mint/60">
                            <td className="px-5 py-3.5">
                              <p className="font-bold text-ink">{r.store_name}</p>
                              <p className="text-xs text-muted-foreground">{r.district || "—"}</p>
                            </td>
                            <td className="px-3 py-3.5 text-xs font-semibold">
                              {r.plan_type === "yearly" ? "1 Yr Custom Domain" : r.plan_type === "half_yearly" ? "1 Yr Subdomain" : "Trial / Pending"}
                            </td>
                            <td className="px-3 py-3.5">
                              <span className={`chip ${meta.cls}`}>
                                {r.status === "paid" && <CheckCircle2 />}
                                {meta.label}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-right font-extrabold tabular-nums">
                              {r.commission > 0 ? `₹${r.commission}` : "—"}
                            </td>
                            <td className="px-5 py-3.5 text-right text-xs text-muted-foreground">
                              {r.utr ? (
                                <span className="font-mono font-semibold text-ink">UTR: {r.utr}</span>
                              ) : (
                                formatDate(r.created_at)
                              )}
                              {r.store_slug && (
                                <Link href={`/s/${r.store_slug}`} target="_blank" className="ml-2 inline-flex text-brand hover:underline">
                                  <ExternalLink className="size-3.5" />
                                </Link>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Withdrawal History */}
            {withdrawals.length > 0 && (
              <section className="card-pp overflow-hidden">
                <header className="border-b border-border p-5">
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Wallet className="size-5 text-brand" /> Withdrawal Requests ({withdrawals.length})
                  </h2>
                </header>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
                      <tr>
                        <th className="px-5 py-3">Requested</th>
                        <th className="px-3 py-3">UPI ID</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3 text-right">Amount</th>
                        <th className="px-5 py-3 text-right">UTR / Info</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {withdrawals.map((w) => (
                        <tr key={w.id} className="hover:bg-mint/60">
                          <td className="px-5 py-3 text-xs text-muted-foreground">{formatDate(w.created_at)}</td>
                          <td className="px-3 py-3 font-mono text-xs">{w.upi_id}</td>
                          <td className="px-3 py-3">
                            <span
                              className={`chip ${
                                w.status === "paid"
                                  ? "chip-green"
                                  : w.status === "rejected"
                                    ? "chip-red"
                                    : "chip-amber"
                              }`}
                            >
                              {w.status === "pending"
                                ? "Pending (within 24h)"
                                : w.status === "paid"
                                  ? "Paid"
                                  : "Rejected"}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right font-extrabold tabular-nums">₹{w.amount}</td>
                          <td className="px-5 py-3 text-right text-xs text-muted-foreground">
                            {w.utr ? <span className="font-mono font-semibold text-ink">UTR: {w.utr}</span> : "Processing within 24h"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
