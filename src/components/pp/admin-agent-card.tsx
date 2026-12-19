"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, Store, UserCheck, Wallet, XCircle } from "lucide-react";
import { BRAND, formatDate } from "@/lib/brand";
import type { AdminAgentGroup } from "@/lib/referrals";
import {
  adminMarkReferralPaidAction,
  adminMarkReferralPlanAction,
  adminPayWithdrawalAction,
  adminRejectReferralAction,
  adminRejectWithdrawalAction,
} from "@/app/referral-actions";

export function AdminAgentCard({
  group: g,
  filter,
}: {
  group: AdminAgentGroup;
  filter: string;
}) {
  const [open, setOpen] = useState(false);
  const visibleRefs =
    filter === "all" ? g.referrals : g.referrals.filter((r) => r.status === filter);

  return (
    <section className="card-pp overflow-hidden">
      {/* Clickable Agent Header Row */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer flex-col gap-4 bg-mint/45 p-4 text-left transition hover:bg-mint/75 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-base font-extrabold text-ink">
              <UserCheck className="size-4 text-brand" /> {g.agent.name}
            </span>
            <span className="chip chip-green font-mono">{g.agent.code}</span>
            <span className="chip chip-grey">
              <Store className="size-3" /> {g.totalStores} {g.totalStores === 1 ? "store" : "stores"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {g.agent.city} · {g.agent.phone} · UPI:{" "}
            <strong className="font-mono text-ink">{g.agent.upi_id}</strong> · Joined{" "}
            {formatDate(g.agent.created_at)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-white px-3 py-2 text-xs">
              <p className="text-[11px] text-muted-foreground">Total Earned</p>
              <p className="font-extrabold text-ink">₹{g.totalEarned}</p>
            </div>
            <div className="rounded-xl border border-border bg-white px-3 py-2 text-xs">
              <p className="text-[11px] text-muted-foreground">Withdrawn</p>
              <p className="font-extrabold text-[oklch(0.42_0.13_145)]">₹{g.totalWithdrawn}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs">
              <p className="text-[11px] text-amber-800">Pending Request</p>
              <p className="font-extrabold text-amber-900">₹{g.pendingWithdrawal}</p>
            </div>
            <div className="rounded-xl border border-brand/25 bg-brand-soft/45 px-3 py-2 text-xs">
              <p className="text-[11px] text-brand-deep">Remaining</p>
              <p className="font-extrabold text-brand-deep">₹{g.availableBalance}</p>
            </div>
          </div>
          <ChevronDown
            className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
              open ? "rotate-180 text-brand" : ""
            }`}
          />
        </div>
      </button>

      {/* Expandable Details: Withdrawal Requests + Registered Stores */}
      {open && (
        <div className="border-t border-border">
          {g.withdrawals.length > 0 && (
            <div className="border-b border-border bg-amber-50/35 px-4 py-3 sm:px-5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-900 uppercase">
                <Wallet className="size-3.5" /> Withdrawal Requests ({g.withdrawals.length})
              </p>
              <div className="space-y-2">
                {g.withdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-white p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="font-extrabold text-ink">₹{w.amount}</span>{" "}
                      <span className="text-muted-foreground">to</span>{" "}
                      <strong className="font-mono text-ink">{w.upi_id}</strong>{" "}
                      <span className="text-muted-foreground">· Requested {formatDate(w.created_at)}</span>
                      {w.utr && (
                        <span className="ml-2 font-mono text-[11px] text-[oklch(0.42_0.13_145)]">
                          UTR: {w.utr}
                        </span>
                      )}
                    </div>
                    {w.status === "pending" ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <form action={adminPayWithdrawalAction} className="flex items-center gap-1.5">
                          <input type="hidden" name="id" value={w.id} />
                          <input
                            name="utr"
                            required
                            placeholder="UPI UTR no."
                            className="input-pp w-32 px-2.5 py-1 text-xs"
                          />
                          <button className="btn btn-primary px-2.5 py-1 text-xs">
                            <CheckCircle2 className="size-3.5" /> Mark Paid
                          </button>
                        </form>
                        <form action={adminRejectWithdrawalAction}>
                          <input type="hidden" name="id" value={w.id} />
                          <button className="btn btn-ghost px-2 py-1 text-xs text-red-600 hover:bg-red-50">
                            <XCircle className="size-3.5" /> Reject
                          </button>
                        </form>
                      </div>
                    ) : (
                      <span className={`chip ${w.status === "paid" ? "chip-green" : "chip-red"}`}>
                        {w.status} {w.paid_at ? `· ${formatDate(w.paid_at)}` : ""}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="divide-y divide-border">
            {visibleRefs.length === 0 ? (
              <p className="p-4 text-xs text-muted-foreground sm:px-5">
                No stores registered under this agent yet.
              </p>
            ) : (
              visibleRefs.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col gap-3 p-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-[210px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink">{r.store_name}</p>
                      <span className={`chip ${r.licence_verified ? "chip-green" : "chip-amber"}`}>
                        {r.licence_verified ? "Licence verified" : "Licence pending"}
                      </span>
                      <Link
                        href={`/admin/stores?filter=all&q=${encodeURIComponent(r.store_name)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        <Store className="size-3.5" /> View store
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {r.district} · Joined {formatDate(r.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="chip chip-grey uppercase">{r.status.replace("_", " ")}</span>
                    <span>
                      Plan:{" "}
                      <strong>
                        {r.plan_type === "yearly"
                          ? `1 Yr Custom Domain (₹${BRAND.priceYearly})`
                          : r.plan_type === "half_yearly"
                            ? `1 Yr Subdomain (₹${BRAND.priceHalfYearly})`
                            : "Not selected"}
                      </strong>
                    </span>
                    <span>
                      Commission: <strong>₹{r.commission}</strong>
                    </span>
                    {r.utr && (
                      <span className="font-mono text-[11px] text-[oklch(0.42_0.13_145)]">
                        UTR: {r.utr}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(r.status === "joined" || r.status === "licence_verified" || r.status === "plan_paid") && (
                      <>
                        <form action={adminMarkReferralPlanAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="plan_type" value="half_yearly" />
                          <button className="btn btn-outline px-2.5 py-1 text-xs">
                            Subdomain (₹{BRAND.agentCommissionHalfYearly})
                          </button>
                        </form>
                        <form action={adminMarkReferralPlanAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="plan_type" value="yearly" />
                          <button className="btn btn-outline px-2.5 py-1 text-xs">
                            Domain (₹{BRAND.agentCommissionYearly})
                          </button>
                        </form>
                      </>
                    )}
                    {r.status === "plan_paid" && (
                      <form action={adminMarkReferralPaidAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={r.id} />
                        <input
                          name="utr"
                          required
                          placeholder="UPI UTR no."
                          className="input-pp w-28 px-2 py-1 text-xs"
                        />
                        <button className="btn btn-primary px-2.5 py-1 text-xs">
                          <CheckCircle2 className="size-3.5" /> Paid
                        </button>
                      </form>
                    )}
                    {r.status !== "paid" && r.status !== "rejected" && (
                      <form action={adminRejectReferralAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <button className="btn btn-ghost px-2 py-1 text-xs text-red-600 hover:bg-red-50">
                          <XCircle className="size-3.5" /> Reject
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
