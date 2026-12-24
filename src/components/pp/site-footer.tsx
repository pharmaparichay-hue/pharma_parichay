import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { pickLang, t, type Lang } from "@/lib/i18n";
import { Logo } from "./logo";

export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const columns = [
    {
      title: t("For the public", lang),
      links: [
        { href: "/search", label: t("Compare medicine prices", lang) },
        { href: "/about", label: t("How it works", lang) },
      ],
    },
    {
      title: t("For store owners", lang),
      links: [
        { href: "/login", label: t("Register your store", lang) },
        { href: "/up", label: pickLang(lang, { en: "Uttar Pradesh (75 Districts)", hi: "उत्तर प्रदेश (75 ज़िले)", mr: "उत्तर प्रदेश (७५ जिल्हे)" }) },
        { href: "/help/store-setup", label: t("Store setup guide", lang) },
        { href: "/for-store-owners", label: t("What you get", lang) },
        { href: "/plans", label: t("Plans & pricing", lang) },
        { href: "/dashboard", label: t("Owner dashboard", lang) },
      ],
    },
    {
      title: t("Company", lang),
      links: [
        { href: "/about", label: t("About us", lang) },
        { href: "/contact", label: pickLang(lang, { en: "Contact us", hi: "संपर्क करें", mr: "संपर्क साधा" }) },
        { href: "/blog", label: pickLang(lang, { en: "Blog", hi: "ब्लॉग", mr: "ब्लॉग" }) },
        { href: "/terms", label: t("Terms & Conditions", lang) },
        { href: "/privacy", label: t("Privacy Policy", lang) },
        { href: "/refund-policy", label: pickLang(lang, { en: "Refund Policy", hi: "रिफंड नीति", mr: "परतावा धोरण" }) },
      ],
    },
  ];

  return (
    <footer className="no-print mt-auto border-t border-[#15346b] bg-[#071836] bg-linear-to-b from-[#091c47] to-[#06132d] text-white">
      <div className="container-pp grid gap-10 py-14 sm:grid-cols-3 lg:grid-cols-[1.45fr_repeat(3,1fr)]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Logo light showDomain />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 lg:max-w-xs">
            {BRAND.tagline}. {t("Software for medical stores. We do not sell medicines and we are not a government portal.", lang)}
          </p>
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="mt-5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-white/12 bg-white/6 px-3.5 py-2 text-xs text-white/85 transition hover:border-white/25 hover:bg-white/12 hover:text-white"
          >
            <span className="whitespace-nowrap text-white/65">{t("Write to us:", lang)}</span>
            <span className="font-semibold text-white">{BRAND.supportEmail}</span>
          </a>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h3 className="text-xs font-bold tracking-wider text-white/55 uppercase">{c.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-sm font-medium text-white/80 transition hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 bg-black/15 pb-14 sm:pb-12 2xl:pb-0">
        <div className="container-pp flex flex-col gap-2 py-5 pr-14 text-xs text-white/60 sm:flex-row sm:justify-between sm:pr-24 2xl:pr-0">
          <span>© {new Date().getFullYear()} {BRAND.name}. {t("All rights reserved.", lang)}</span>
          <span>{t("No", lang)} {BRAND.name} {t("employee will ever ask for your OTP or for cash.", lang)}</span>
        </div>
        <div className="border-t border-white/10 py-3 text-center text-xs text-white/65">
          <div className="container-pp">
            Pharma Parichay is a cloud system owned by{" "}
            <a
              href="https://sociallyconnect.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white underline underline-offset-2 hover:text-white/90"
            >
              https://sociallyconnect.in/
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
