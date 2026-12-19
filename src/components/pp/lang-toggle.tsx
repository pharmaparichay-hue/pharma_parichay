"use client";

import { useTransition } from "react";
import { Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n";

export function LangToggle({ lang }: { lang: Lang }) {
  const [pending, start] = useTransition();
  const next = lang === "en" ? "hi" : "en";
  const label = lang === "en" ? "हिंदी" : "English";

  return (
    <form
      action={async () => {
        start(async () => {
          await fetch("/api/lang", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lang: next }),
          });
          window.location.reload();
        });
      }}
    >
      <button
        type="submit"
        disabled={pending}
        className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-border hover:scale-110 transition disabled:opacity-60"
        title={label}
        aria-label={`Switch to ${label}`}
      >
        <Globe className="size-5 text-brand" />
        <span className="absolute -bottom-1 -right-1 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
          {lang.toUpperCase()}
        </span>
      </button>
    </form>
  );
}
