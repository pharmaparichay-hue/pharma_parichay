import type { Metadata } from "next";
import { Eye, HeartPulse, Landmark } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";
import { CtaBand, DISCLOSURES, SectionHeading } from "@/components/pp/marketing";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const lang = await getLang();
  return (
    <>
      <section className="bg-mint">
        <div className="container-pp max-w-3xl py-16">
          <SectionHeading eyebrow={t("About us", lang)} title={t("Making every medical store easy to find and easy to trust", lang)} />
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              {t("Drug departments are asking medical stores, chain pharmacies and hospital pharmacies to publish their licence, their registered pharmacist and their weekly stock and prices on a website of their own.", lang)}
            </p>
            <p>
              {t("Most stores do not have a website, a developer or the time to keep one updated.", lang)} {BRAND.name} {t("gives each store a ready page in minutes, and brings all of them together so that a patient can find a medicine and compare its price before reaching the counter.", lang)}
            </p>
            <p className="font-semibold text-ink">{t("It is a disclosure and information platform. Medicines are not sold online here.", lang)}</p>
            <SociallyOwnedNotice className="pt-2 text-sm" />
          </div>
        </div>
      </section>
      <section className="container-pp grid gap-5 py-16 md:grid-cols-3">
        {[
          { Icon: Eye, title: t("Transparency for patients", lang), text: t("Price and availability are public before the patient reaches the counter.", lang) },
          { Icon: HeartPulse, title: t("Easy compliance for stores", lang), text: t("Everything in one place, without hiring a web developer.", lang) },
          { Icon: Landmark, title: t("A clear picture for regulators", lang), text: t("District-wise view of who has published this week (coming soon).", lang) },
        ].map((c) => (
          <div key={c.title} className="card-pp p-6">
            <c.Icon className="size-8 text-brand" />
            <h2 className="mt-4 text-lg font-bold">{c.title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{c.text}</p>
          </div>
        ))}
      </section>
      <section className="container-pp pb-8">
        <div className="card-pp p-8">
          <h2 className="text-xl font-bold">{t("What every store page shows", lang)}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {DISCLOSURES.map((d, i) => <li key={i} className="flex gap-2 text-sm"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />{t(d, lang)}</li>)}
          </ul>
        </div>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
