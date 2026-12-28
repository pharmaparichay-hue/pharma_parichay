"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, FileText, Gift, Menu, Phone, Pill, SquarePen, Store, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { pickLang, t } from "@/lib/i18n";

export function SiteNav({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav className="hidden items-center gap-4 text-sm font-semibold whitespace-nowrap text-ink/85 xl:flex 2xl:gap-6">
        <Link href="/search" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <Pill className="size-4 text-ink/70" /> {t("Medicine prices", lang)}
        </Link>
        <Link href="/for-store-owners" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <Store className="size-4 text-ink/70" /> {t("For store owners", lang)}
        </Link>
        <Link href="/plans" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <FileText className="size-4 text-ink/70" /> {t("Plans", lang)}
        </Link>
        <Link href="/blog" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <BookOpen className="size-4 text-ink/70" /> {pickLang(lang, { en: "Blog", hi: "ब्लॉग", mr: "ब्लॉग" })}
        </Link>
        <Link href="/contact" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <Phone className="size-4 text-ink/70" /> {pickLang(lang, { en: "Contact Us", hi: "संपर्क करें", mr: "संपर्क साधा" })}
        </Link>
        <Link
          href="/agent"
          className="refer-flash-pill relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-[#86efac] bg-linear-to-r from-[#ecfdf5] via-[#dcfce7] to-[#eff6ff] px-2.5 py-1 font-bold text-[#15803d] shadow-[0_2px_12px_-3px_rgba(22,163,74,0.38)] transition hover:-translate-y-px hover:border-[#22c55e] hover:text-[#0f5e2c]"
        >
          <span className="relative flex size-2 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16a34a] opacity-80" />
            <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
          </span>
          <Gift className="size-4 text-[#16a34a]" />
          <span>{pickLang(lang, { en: "Refer & Earn", hi: "रेफ़र व कमाएं", mr: "रेफर करा आणि कमवा" })}</span>
        </Link>
        <span className="h-5 w-px bg-border" aria-hidden="true" />
        <Link
          href="/login"
          className="btn bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-4 py-2 text-sm text-white shadow-sm hover:brightness-105"
        >
          <SquarePen className="size-4" /> {t("Register store", lang)}
        </Link>
      </nav>
      <button className="xl:hidden p-2" onClick={() => setOpen((o) => !o)} aria-label="Menu">
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b border-border bg-white p-4 shadow-lg xl:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/search" onClick={() => setOpen(false)} className="hover:text-ink">{t("Medicine prices", lang)}</Link>
            <Link href="/for-store-owners" onClick={() => setOpen(false)} className="hover:text-ink">{t("For store owners", lang)}</Link>
            <Link href="/plans" onClick={() => setOpen(false)} className="hover:text-ink">{t("Plans", lang)}</Link>
            <Link href="/blog" onClick={() => setOpen(false)} className="hover:text-ink">{pickLang(lang, { en: "Blog", hi: "ब्लॉग", mr: "ब्लॉग" })}</Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="hover:text-ink">{pickLang(lang, { en: "Contact Us", hi: "संपर्क करें", mr: "संपर्क साधा" })}</Link>
            <Link
              href="/agent"
              onClick={() => setOpen(false)}
              className="refer-flash-pill relative inline-flex w-fit items-center gap-2 overflow-hidden rounded-full border border-[#86efac] bg-linear-to-r from-[#ecfdf5] via-[#dcfce7] to-[#eff6ff] px-3 py-1.5 font-bold text-[#15803d]"
            >
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16a34a] opacity-80" />
                <span className="relative inline-flex size-2 rounded-full bg-[#16a34a]" />
              </span>
              <Gift className="size-4 text-[#16a34a]" />
              <span>{pickLang(lang, { en: "Refer & Earn", hi: "रेफ़र व कमाएं", mr: "रेफर करा आणि कमवा" })}</span>
            </Link>
            <Link href="/login" onClick={() => setOpen(false)} className="font-semibold text-brand">{t("Register store", lang)}</Link>
          </nav>
        </div>
      )}
    </>
  );
}
