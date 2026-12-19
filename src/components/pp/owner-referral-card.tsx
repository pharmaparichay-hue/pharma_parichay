"use client";

import { useActionState } from "react";
import { BadgeCheck, Gift } from "lucide-react";
import { ownerLinkReferralAction } from "@/app/referral-actions";
import type { FormState } from "@/app/actions";
import type { ReferralRow } from "@/lib/referrals";
import { FormMessage } from "./form-message";

export function OwnerReferralCard({
  referral,
  defaultCode = "",
}: {
  referral: ReferralRow | null;
  defaultCode?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(ownerLinkReferralAction, {});

  if (referral) {
    return (
      <section className="card-pp flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-saffron-soft text-[oklch(0.42_0.13_145)]">
            <BadgeCheck className="size-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Referred by Partner Code: <span className="font-mono">{referral.agent_code}</span></p>
            <p className="text-xs text-muted-foreground">Status: {referral.status.replace("_", " ")}</p>
          </div>
        </div>
        <span className="chip chip-green">Linked</span>
      </section>
    );
  }

  return (
    <section className="card-pp p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-ink">
            <Gift className="size-4 text-brand" /> Did a partner tell you about Pharma Parichay?
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Enter their Agent Referral Code (e.g. AG-RAVI24) to link your store.
          </p>
        </div>
        <form action={action} className="flex w-full gap-2 sm:w-auto">
          <input
            name="code"
            required
            defaultValue={defaultCode}
            placeholder="e.g. AG-RAVI24"
            className="input-pp min-w-0 flex-1 py-2 font-mono text-sm uppercase sm:w-44"
          />
          <button type="submit" disabled={pending} className="btn btn-primary px-4 py-2 text-xs">
            {pending ? "Linking…" : "Apply code"}
          </button>
        </form>
      </div>
      <div className="mt-2">
        <FormMessage ok={state.ok} error={state.error} />
      </div>
    </section>
  );
}
