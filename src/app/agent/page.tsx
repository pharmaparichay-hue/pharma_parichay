import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, BadgeCheck, CheckCircle2, Clock, ExternalLink, Globe, IndianRupee, Mail, ShieldCheck, Store, Users, Wallet,
} from "lucide-react";
import { BRAND, SITE_URL, formatDate } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { MAX_WITHDRAWAL, MIN_WITHDRAWAL, getAgentByUser, getAgentWallet } from "@/lib/referrals";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { Logo } from "@/components/pp/logo";
import { LogoutButton } from "@/components/pp/logout-button";
import { AgentDashboardControls, AgentProfileForm, AgentWithdrawCard } from "@/components/pp/agent-dashboard-client";
import { AgentGlobe3D, AgentStore3D } from "@/components/pp/agent-3d-graphics";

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
            <section className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/95 p-6 shadow-[0_24px_60px_-24px_rgba(13,59,122,0.22)] ring-1 ring-[#d6e4f7]/80 sm:p-8">
              {/* Subtle '+' accents matching reference card */}
              <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute top-10 right-[34%] hidden size-5 text-[#bfdbfe] md:block">
                <path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill="currentColor" />
              </svg>
              <svg aria-hidden="true" viewBox="0 0 40 40" className="pointer-events-none absolute bottom-10 left-5 hidden size-5 text-[#99f6e4] sm:block">
                <path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z" fill="currentColor" />
              </svg>

              {/* Top header */}
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#cde0f8] bg-[#e8f1ff] px-3.5 py-1 text-xs font-extrabold text-[#0d3c91]">
                  <Users className="size-3.5" /> Field Partner Program
                </span>
                <h1 className="mt-3 text-2xl leading-[1.12] font-extrabold tracking-tight text-[#091c47] sm:text-3xl lg:text-[2.1rem]">
                  Refer Medical Stores &amp;{" "}
                  <span className="relative inline-block text-[#1e9e49]">
                    Earn Commission
                    <svg aria-hidden="true" viewBox="0 0 220 12" className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full">
                      <path d="M4,8 Q110,1 216,7" fill="none" stroke="#1e9e49" strokeWidth="3.2" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#465a78]">
                  Anyone can join — Medical Representatives, students, freelancers, or local partners. Help medical stores go online on Pharma Parichay and earn direct UPI payouts on every paid plan.
                </p>
              </div>

              {/* 2 Commission Cards — matching first image's compact max-w-4xl width */}
              <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-2">
                {/* Card 1: 1 Year Subdomain */}
                <div className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#86efac] bg-white p-5 shadow-[0_14px_34px_-16px_rgba(22,163,74,0.2)]">
                  <svg aria-hidden="true" viewBox="0 0 400 180" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
                    <path d="M180,180 C260,165 335,125 400,65 L400,180 Z" fill="#dcfce7" opacity="0.75" />
                  </svg>
                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] bg-linear-to-r from-[#22c55e] to-[#15803d] px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-2xs">
                      <Store className="size-3.5" /> 1 Year · Subdomain Plan (₹{BRAND.priceHalfYearly.toLocaleString("en-IN")})
                    </span>
                  </div>
                  <div className="relative z-10 mt-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-4xl font-extrabold tracking-tight text-[#091c47]">
                        ₹{BRAND.agentCommissionHalfYearly}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#3f5370]">
                        <BadgeCheck className="size-4 shrink-0 text-[#16a34a]" />
                        <span>Agent commission per verified store</span>
                      </p>
                    </div>
                    <div className="-mr-1.5 -mb-2 shrink-0">
                      <AgentStore3D />
                    </div>
                  </div>
                </div>

                {/* Card 2: 1 Year Custom Domain */}
                <div className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#93c5fd] bg-white p-5 shadow-[0_14px_34px_-16px_rgba(23,114,212,0.22)]">
                  <svg aria-hidden="true" viewBox="0 0 400 180" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
                    <path d="M180,180 C260,165 335,125 400,65 L400,180 Z" fill="#dbeafe" opacity="0.8" />
                  </svg>
                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1772d4] bg-linear-to-r from-[#0d3c91] to-[#2563eb] px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-2xs">
                      <Globe className="size-3.5" /> 1 Year · Custom Domain Plan (₹{BRAND.priceYearly.toLocaleString("en-IN")})
                    </span>
                  </div>
                  <div className="relative z-10 mt-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-4xl font-extrabold tracking-tight text-[#091c47]">
                        ₹{BRAND.agentCommissionYearly}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#3f5370]">
                        <BadgeCheck className="size-4 shrink-0 text-[#0d9488]" />
                        <span>Agent commission per verified store</span>
                      </p>
                    </div>
                    <div className="-mr-1.5 -mb-2 shrink-0">
                      <AgentGlobe3D />
                    </div>
                  </div>
                </div>
              </div>

              {/* Centered Bottom CTA */}
              <div className="relative z-10 mt-7 flex items-center justify-center gap-4">
                <span className="hidden h-px w-24 bg-linear-to-r from-transparent to-[#bfd6f6] sm:block" />
                <Link
                  href="/login?next=/agent"
                  className="btn btn-lg rounded-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-8 text-white shadow-[0_14px_30px_-10px_rgba(13,60,145,0.65)] hover:brightness-105"
                >
                  <Mail className="size-4" /> Join with Email OTP <ArrowRight className="size-4" />
                </Link>
                <span className="hidden h-px w-24 bg-linear-to-l from-transparent to-[#bfd6f6] sm:block" />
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
                              {r.plan_type === "yearly" ? "1 Yr Custom Domain" : r.plan_type === "half_yearly" ? "1 Yr Subdomain" : "Pending"}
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
