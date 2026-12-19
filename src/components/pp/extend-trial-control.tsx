"use client";

import { useState, useTransition } from "react";
import { CalendarPlus, Check, X } from "lucide-react";
import { adminExtendTrialAction } from "@/app/superadmin-actions";

const PRESETS = [7, 15, 30, 90, 180, 365];

/**
 * Interactive trial extension control for Super Admin:
 * clicking opens an inline panel to choose preset or custom days before applying.
 */
export function ExtendTrialControl({ storeId }: { storeId: number }) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState("30");
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const num = Math.min(3650, Math.max(1, Number(days) || 30));
    const fd = new FormData();
    fd.set("id", String(storeId));
    fd.set("days", String(num));
    startTransition(async () => {
      await adminExtendTrialAction(fd);
      setOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  }

  return (
    <div className="relative flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn btn-outline w-full px-2.5 text-xs"
        title="Choose how many days to extend the free trial"
      >
        {saved ? <Check className="text-[oklch(0.42_0.13_145)]" /> : <CalendarPlus />}
        {saved ? "Extended!" : "Extend trial"}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-2 rounded-xl border border-border bg-mint/90 p-2.5 text-xs shadow-sm"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-bold text-ink">Extend trial (days)</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-md p-0.5 text-muted-foreground hover:bg-white hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="mb-2 flex flex-wrap gap-1">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDays(String(p))}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  Number(days) === p
                    ? "bg-brand text-white"
                    : "border border-border bg-white text-ink hover:bg-brand-soft"
                }`}
              >
                +{p}d
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={3650}
              required
              value={days}
              onChange={(e) => setDays(e.target.value)}
              placeholder="Days"
              className="input-pp min-w-0 flex-1 px-2 py-1 text-xs"
            />
            <button
              type="submit"
              disabled={pending}
              className="btn btn-primary px-2.5 py-1 text-xs"
            >
              {pending ? "Saving…" : "Apply"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
