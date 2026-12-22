"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LANG_OPTIONS: Array<{ code: Lang; label: string; short: string }> = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिंदी", short: "HI" },
  { code: "mr", label: "मराठी", short: "MR" },
];

export function LangToggle({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  function selectLang(next: Lang) {
    setOpen(false);
    if (next === lang) return;
    start(async () => {
      await fetch("/api/lang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: next }),
      });
      window.location.reload();
    });
  }

  return (
    <div ref={wrapRef} className="no-print fixed right-6 bottom-6 z-50 flex flex-col items-end gap-2">
      {open && (
        <div
          role="menu"
          aria-label="Select language"
          className="w-40 overflow-hidden rounded-2xl border border-border bg-white p-1.5 shadow-xl ring-1 ring-black/5"
        >
          {LANG_OPTIONS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                disabled={pending}
                onClick={() => selectLang(opt.code)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition",
                  active
                    ? "bg-brand-soft text-brand-deep"
                    : "text-ink hover:bg-mint",
                )}
              >
                <span>{opt.label}</span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                  {opt.short}
                  {active && <Check className="size-3.5 text-brand" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-14 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-border transition hover:scale-110 disabled:opacity-60"
        title="Change language (English / हिंदी / मराठी)"
        aria-label="Change language"
        aria-expanded={open}
      >
        <Globe className="size-5 text-brand" />
        <span className="absolute -right-1 -bottom-1 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
          {lang.toUpperCase()}
        </span>
      </button>
    </div>
  );
}
