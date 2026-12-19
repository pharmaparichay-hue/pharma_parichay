"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export function SetupStepsNav({ steps, done, canOpen, lang }: { steps: Array<{ key: string; title: string; short: string }>; done: string[]; canOpen: boolean; lang: Lang }) {
  const path = usePathname();
  const activeRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [path]);

  return (
    <ol className="flex gap-2 overflow-x-auto px-1 py-1.5 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-0">
      {steps.map((s, i) => {
        const active = path.endsWith(`/${s.key}`);
        const complete = done.includes(s.key);
        const enabled = canOpen || i === 0;
        const body = (
          <>
            <span className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold sm:size-8 sm:text-sm",
              complete ? "border-saffron bg-saffron text-white" : active ? "border-brand bg-white text-brand" : "border-border bg-white text-muted-foreground",
            )}>
              {complete ? <Check className="size-3.5 sm:size-4" /> : i + 1}
            </span>
            <span className="whitespace-nowrap">
              <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase lg:hidden">{t("Step", lang)} {i + 1}</span>
              <span className="hidden lg:inline">{t(s.title, lang)}</span>
              <span className="text-xs lg:hidden">{t(s.short, lang)}</span>
            </span>
          </>
        );
        const cls = cn(
          "flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-semibold transition sm:gap-3 sm:px-3 sm:py-2",
          active ? "bg-white shadow-sm ring-1 ring-brand/30" : "hover:bg-white/70",
          !enabled && "pointer-events-none opacity-50",
        );
        return (
          <li key={s.key} ref={active ? activeRef : undefined} className="shrink-0">
            {enabled ? <Link href={`/dashboard/setup/${s.key}`} className={cls}>{body}</Link> : <span className={cls}>{body}</span>}
          </li>
        );
      })}
    </ol>
  );
}
