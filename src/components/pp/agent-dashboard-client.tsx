"use client";

import { useActionState, useState } from "react";
import { ArrowDownToLine, Check, Clock, Copy, Pencil, Share2, Wallet, X } from "lucide-react";
import { requestWithdrawalAction, saveAgentProfileAction } from "@/app/referral-actions";
import type { FormState } from "@/app/actions";
import type { AgentProfile } from "@/lib/referrals";
import { FormMessage } from "./form-message";

export function AgentProfileForm({ initial }: { initial?: AgentProfile | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAgentProfileAction, {});

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label-pp" htmlFor="agent-name">Full name *</label>
        <input
          id="agent-name"
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          placeholder="e.g. Ravi Kumar"
          className="input-pp mt-1"
        />
      </div>
      <div>
        <label className="label-pp" htmlFor="agent-phone">Mobile number *</label>
        <input
          id="agent-phone"
          name="phone"
          required
          defaultValue={initial?.phone ?? ""}
          placeholder="e.g. 9876543210"
          className="input-pp mt-1"
        />
      </div>
      <div>
        <label className="label-pp" htmlFor="agent-city">City / District *</label>
        <input
          id="agent-city"
          name="city"
          required
          defaultValue={initial?.city ?? ""}
          placeholder="e.g. Lucknow"
          className="input-pp mt-1"
        />
      </div>
      <div>
        <label className="label-pp" htmlFor="agent-upi">UPI ID (for payouts) *</label>
        <input
          id="agent-upi"
          name="upi_id"
          required
          defaultValue={initial?.upi_id ?? ""}
          placeholder="e.g. ravi@okicici"
          className="input-pp mt-1"
        />
      </div>
      <div className="sm:col-span-2">
        <FormMessage ok={state.ok} error={state.error} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
          {pending ? "Saving…" : initial ? "Update partner details" : "Activate my Agent Code"}
        </button>
      </div>
    </form>
  );
}

export function AgentDashboardControls({
  agent,
  inviteUrl,
}: {
  agent: AgentProfile;
  inviteUrl: string;
}) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showUpiEdit, setShowUpiEdit] = useState(false);

  const whatsappText = encodeURIComponent(
    `Apne medical store ki website 10 minute me banayein Pharma Parichay par (90 din free trial). Mera referral code use karein: ${agent.code} — ${inviteUrl}`,
  );

  function copy(text: string, which: "code" | "link") {
    navigator.clipboard.writeText(text);
    if (which === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-xl border border-brand/25 bg-brand-soft/60 px-3.5 py-2">
          <span className="font-mono text-base font-extrabold tracking-wider text-brand-deep">{agent.code}</span>
          <button
            type="button"
            onClick={() => copy(agent.code, "code")}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-bold text-ink shadow-2xs hover:bg-mint"
          >
            {copiedCode ? <Check className="size-3.5 text-green-600" /> : <Copy className="size-3.5" />}
            {copiedCode ? "Copied" : "Copy code"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => copy(inviteUrl, "link")}
          className="btn btn-outline text-xs sm:text-sm"
        >
          {copiedLink ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />}
          {copiedLink ? "Link copied" : "Copy invite link"}
        </button>

        <a
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn bg-[#1e9e49] text-xs text-white hover:brightness-105 sm:text-sm"
        >
          <Share2 className="size-4" /> Share on WhatsApp
        </a>

        <button
          type="button"
          onClick={() => setShowUpiEdit((v) => !v)}
          className="btn btn-ghost text-xs"
        >
          <Pencil className="size-3.5" /> Edit UPI ({agent.upi_id})
        </button>
      </div>

      {showUpiEdit && (
        <div className="rounded-2xl border border-border bg-mint/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Wallet className="size-4 text-brand" /> Update Partner &amp; UPI Details
            </p>
            <button type="button" onClick={() => setShowUpiEdit(false)} className="text-muted-foreground hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
          <AgentProfileForm initial={agent} />
        </div>
      )}
    </div>
  );
}

export function AgentWithdrawCard({
  availableBalance,
  upiId,
  minWithdrawal = 500,
  maxWithdrawal = 2000,
}: {
  availableBalance: number;
  upiId: string;
  minWithdrawal?: number;
  maxWithdrawal?: number;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestWithdrawalAction, {});
  const eligible = availableBalance >= minWithdrawal;
  const needed = Math.max(0, minWithdrawal - availableBalance);
  const maxAllowed = Math.min(maxWithdrawal, availableBalance);

  return (
    <section className="card-pp p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <ArrowDownToLine className="size-5 text-brand" /> Withdraw Earnings to UPI
            </h2>
            <span className="chip chip-grey">
              <Clock className="size-3.5" /> 24-hour payout
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Minimum withdrawal is <strong>₹{minWithdrawal}</strong> and maximum is{" "}
            <strong>₹{maxWithdrawal.toLocaleString("en-IN")}</strong> per request. Money is sent to{" "}
            <strong className="font-mono text-ink">{upiId}</strong> within <strong>24 hours</strong>.
          </p>
        </div>

        <form action={action} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-muted-foreground">
              ₹
            </span>
            <input
              type="number"
              name="amount"
              min={minWithdrawal}
              max={Math.max(minWithdrawal, maxAllowed)}
              defaultValue={eligible ? maxAllowed : minWithdrawal}
              disabled={!eligible || pending}
              required
              className="input-pp w-36 py-2 pl-7 text-sm font-bold disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={!eligible || pending}
            className="btn btn-primary px-4 py-2 text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Submitting…" : "Request Withdrawal"}
          </button>
        </form>
      </div>

      {!eligible && (
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900">
          Minimum withdrawal is ₹{minWithdrawal}. Earn ₹{needed} more to unlock withdrawal.
        </p>
      )}

      <div className="mt-3">
        <FormMessage ok={state.ok} error={state.error} />
      </div>
    </section>
  );
}
