import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { CtaBand, SectionHeading } from "@/components/pp/marketing";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/plans");
}

const BASIC_FEATURES = [
  "Your own store website with SSL",
  "Licence, pharmacist, timings and map link",
  "Weekly stock upload (Excel/CSV) with dated records",
  "Listing in public store & medicine search",
  "Print-ready counter QR poster",
  "Complaints & feedback inbox",
  "1 year technical support (WhatsApp only)",
  "Onboarding training & support",
];

export default async function PlansPage() {
  const lang = await getLang();
  const yearlyWithGst = Math.round(BRAND.priceYearly * (1 + BRAND.gstRate));
  const halfYearlyWithGst = Math.round(BRAND.priceHalfYearly * (1 + BRAND.gstRate));
  const subdomainPoint =
    lang === "hi"
      ? `मुफ़्त स्टोर सबडोमेन (yourstore.${BRAND.domain})`
      : `Free store subdomain (yourstore.${BRAND.domain})`;
  const yearlyDomainPoints =
    lang === "hi"
      ? [
          "अपना खुद का कस्टम डोमेन जोड़ें (GoDaddy, Namecheap, Hostinger आदि से आपका खरीदा हुआ डोमेन)",
          "आपके कस्टम डोमेन को वेबसाइट से कनेक्ट और वेरीफ़ाई करने में हमारी टीम की पूरी मदद",
        ]
      : [
          "Connect your own custom domain (purchased separately from Namecheap, GoDaddy, Hostinger, etc.)",
          "Full setup support from our team to connect & verify your domain",
        ];
  return (
    <>
      <section className="bg-mint">
        <div className="container-pp py-16 text-center">
          <SectionHeading as="h1" center eyebrow={t("Plans", lang)} title={t("Simple 6-month & 1-year plans.", lang)} text={lang === "hi" ? "अपने मेडिकल स्टोर को ऑनलाइन लाने के लिए पारदर्शी प्लान चुनें।" : "Transparent plans to take your medical store online."} />
        </div>
      </section>

      <section className="container-pp -mt-6 space-y-6 pb-16">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 6 Months Plan */}
          <div className="card-pp relative overflow-hidden p-8">
            <span className="chip chip-grey absolute top-6 right-6">6 Months</span>
            <p className="text-sm font-bold text-brand">6 MONTHS PLAN</p>
            <h2 className="mt-1 text-2xl font-extrabold">{t("Everything to publish your store", lang)}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-2.5">
              <span className="text-xl font-bold text-muted-foreground line-through">₹{BRAND.priceHalfYearlyMrp.toLocaleString("en-IN")}</span>
              <span className="text-5xl font-extrabold">₹{BRAND.priceHalfYearly.toLocaleString("en-IN")}</span>
              <span className="pb-1 text-sm text-muted-foreground">+ 18% GST / 6 months</span>
            </p>
            <p className="text-sm text-muted-foreground">₹{halfYearlyWithGst.toLocaleString("en-IN")} including GST · 6 months validity</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex gap-2.5"><Check className="size-4 shrink-0 text-brand" /> {subdomainPoint}</li>
              {BASIC_FEATURES.map((x) => <li key={`6m-${x}`} className="flex gap-2.5"><Check className="size-4 shrink-0 text-brand" /> {t(x, lang)}</li>)}
            </ul>
            <Link href="/login" className="btn btn-lg btn-outline mt-8 w-full">{lang === "hi" ? "शुरू करें" : "Get started"} <ArrowRight /></Link>
          </div>

          {/* 1 Year Plan */}
          <div className="card-pp relative overflow-hidden p-8 ring-2 ring-brand">
            <span className="chip chip-saffron absolute top-6 right-6">Best Value · 1 Year</span>
            <p className="text-sm font-bold text-brand">1 YEAR PLAN</p>
            <h2 className="mt-1 text-2xl font-extrabold">{t("Everything to publish your store", lang)}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-2.5">
              <span className="text-xl font-bold text-muted-foreground line-through">₹{BRAND.priceYearlyMrp.toLocaleString("en-IN")}</span>
              <span className="text-5xl font-extrabold">₹{BRAND.priceYearly.toLocaleString("en-IN")}</span>
              <span className="pb-1 text-sm text-muted-foreground">+ 18% GST {lang === "hi" ? "/ साल" : "/ year"}</span>
            </p>
            <p className="text-sm text-muted-foreground">₹{yearlyWithGst.toLocaleString("en-IN")} {lang === "hi" ? "प्रति वर्ष (GST सहित)" : "a year including GST"}</p>
            <ul className="mt-6 space-y-3 text-sm">
              {yearlyDomainPoints.map((pt) => (
                <li key={`1y-dom-${pt}`} className="flex gap-2.5 font-medium text-ink">
                  <Check className="size-4 shrink-0 text-brand" /> {pt}
                </li>
              ))}
              {BASIC_FEATURES.map((x) => <li key={`1y-${x}`} className="flex gap-2.5"><Check className="size-4 shrink-0 text-brand" /> {t(x, lang)}</li>)}
            </ul>
            <Link href="/login" className="btn btn-lg btn-primary mt-8 w-full">{lang === "hi" ? "शुरू करें" : "Get started"} <ArrowRight /></Link>
          </div>
        </div>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
