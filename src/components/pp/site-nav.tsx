"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, FileText, Gift, Menu, Phone, Pill, SquarePen, Store, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export function SiteNav({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav className="hidden items-center gap-5 text-sm font-semibold whitespace-nowrap text-ink/85 lg:gap-6 md:flex">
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
          <BookOpen className="size-4 text-ink/70" /> {lang === "hi" ? "ब्लॉग" : "Blog"}
        </Link>
        <Link href="/contact" className="inline-flex items-center gap-1.5 transition hover:text-brand">
          <Phone className="size-4 text-ink/70" /> {lang === "hi" ? "संपर्क करें" : "Contact Us"}
        </Link>
        <Link href="/agent" className="inline-flex items-center gap-1.5 transition hover:text-[#1e9e49]">
          <Gift className="size-4 text-[#1e9e49]" /> {lang === "hi" ? "रेफ़र व कमाएं" : "Refer & Earn"}
        </Link>
        <span className="h-5 w-px bg-border" aria-hidden="true" />
        <Link
          href="/login"
          className="btn bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-4 py-2 text-sm text-white shadow-sm hover:brightness-105"
        >
          <SquarePen className="size-4" /> {t("Register store", lang)}
        </Link>
      </nav>
      <button className="md:hidden p-2" onClick={() => setOpen((o) => !o)} aria-label="Menu">
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b border-border bg-white p-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/search" onClick={() => setOpen(false)} className="hover:text-ink">{t("Medicine prices", lang)}</Link>
            <Link href="/for-store-owners" onClick={() => setOpen(false)} className="hover:text-ink">{t("For store owners", lang)}</Link>
            <Link href="/plans" onClick={() => setOpen(false)} className="hover:text-ink">{t("Plans", lang)}</Link>
            <Link href="/blog" onClick={() => setOpen(false)} className="hover:text-ink">{lang === "hi" ? "ब्लॉग" : "Blog"}</Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="hover:text-ink">{lang === "hi" ? "संपर्क करें" : "Contact Us"}</Link>
            <Link href="/agent" onClick={() => setOpen(false)} className="font-semibold text-[#1e9e49]">{lang === "hi" ? "रेफ़र व कमाएं" : "Refer & Earn"}</Link>
            <Link href="/login" onClick={() => setOpen(false)} className="font-semibold text-brand">{t("Register store", lang)}</Link>
          </nav>
        </div>
      )}
    </>
  );
}
