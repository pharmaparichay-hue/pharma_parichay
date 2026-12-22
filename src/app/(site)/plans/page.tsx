import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { pickLang, t } from "@/lib/i18n";
import { platformStats } from "@/lib/stores";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { LaunchOfferBanner } from "@/components/pp/launch-offer";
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
  const [lang, stats] = await Promise.all([getLang(), platformStats()]);
  const yearlyWithGst = Math.round(BRAND.priceYearly * (1 + BRAND.gstRate));
  const halfYearlyWithGst = Math.round(BRAND.priceHalfYearly * (1 + BRAND.gstRate));
  const subdomainPoints =
    lang === "mr"
      ? [
          `मोफत स्टोअर सबडोमेन (yourstore.${BRAND.domain})`,
          `${BRAND.trialDays} दिवसांचा मोफत ट्रायल (कार्डशिवाय सुरू करा)`,
        ]
      : lang === "hi"
        ? [
            `मुफ़्त स्टोर सबडोमेन (yourstore.${BRAND.domain})`,
            `${BRAND.trialDays} दिनों का मुफ़्त ट्रायल (बिना कार्ड के शुरू करें)`,
          ]
        : [
            `Free store subdomain (yourstore.${BRAND.domain})`,
            `${BRAND.trialDays}-day free trial included before billing`,
          ];
  const yearlyDomainPoints =
    lang === "mr"
      ? [
          "तुमचे स्वतःचे कस्टम डोमेन जोडा (GoDaddy, Namecheap, Hostinger इ. मधून खरेदी केलेले)",
          "तुमचे कस्टम डोमेन वेबसाइटशी जोडण्यासाठी आणि पडताळण्यासाठी आमच्या टीमची पूर्ण मदत",
          "थेट पेड अ‍ॅक्टिव्हेशन (कस्टम डोमेनवर ७-दिवसांचा मोफत ट्रायल लागू नाही)",
        ]
      : lang === "hi"
        ? [
            "अपना खुद का कस्टम डोमेन जोड़ें (GoDaddy, Namecheap, Hostinger आदि से आपका खरीदा हुआ डोमेन)",
            "आपके कस्टम डोमेन को वेबसाइट से कनेक्ट और वेरीफ़ाई करने में हमारी टीम की पूरी मदद",
            "सीधे पेड एक्टिवेशन (कस्टम डोमेन पर 7-दिन मुफ़्त ट्रायल लागू नहीं)",
          ]
        : [
            "Connect your own custom domain (purchased separately from Namecheap, GoDaddy, Hostinger, etc.)",
            "Full setup support from our team to connect & verify your domain",
            "Direct paid activation (no 7-day free trial on Custom Domain plan)",
          ];
  return (
    <>
      <section className="bg-mint">
        <div className="container-pp py-16 text-center">
          <SectionHeading
            as="h1"
            center
            eyebrow={t("Plans", lang)}
            title={pickLang(lang, {
              en: "Simple 1-year Subdomain & Custom Domain plans.",
              hi: "सरल 1-साल के सबडोमेन और कस्टम डोमेन प्लान।",
              mr: "सोपे १-वर्षाचे सबडोमेन आणि कस्टम डोमेन प्लॅन.",
            })}
            text={pickLang(lang, {
              en: "Transparent plans to take your medical store online.",
              hi: "अपने मेडिकल स्टोर को ऑनलाइन लाने के लिए पारदर्शी प्लान चुनें।",
              mr: "तुमचे मेडिकल स्टोअर ऑनलाइन आणण्यासाठी पारदर्शक प्लॅन निवडा.",
            })}
          />
        </div>
      </section>

      <section className="container-pp -mt-6 space-y-6 pb-16">
        <LaunchOfferBanner liveStores={stats.stores} lang={lang} showCta={false} />
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1 Year Subdomain Plan */}
          <div className="card-pp relative overflow-hidden p-8">
            <span className="chip chip-amber absolute top-6 right-6">First 100 · {BRAND.trialDays}-Day Trial</span>
            <p className="text-sm font-bold text-brand">1 YEAR · SUBDOMAIN PLAN</p>
            <h2 className="mt-1 text-2xl font-extrabold">{t("Everything to publish your store", lang)}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-2.5">
              <span className="text-xl font-bold text-muted-foreground line-through">₹{BRAND.priceHalfYearlyMrp.toLocaleString("en-IN")}</span>
              <span className="text-5xl font-extrabold">₹{BRAND.priceHalfYearly.toLocaleString("en-IN")}</span>
              <span className="pb-1 text-sm text-muted-foreground">+ 18% GST {pickLang(lang, { en: "/ year", hi: "/ साल", mr: "/ वर्ष" })}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              ₹{halfYearlyWithGst.toLocaleString("en-IN")} {pickLang(lang, {
                en: `including GST · 1 year validity · ${BRAND.trialDays}-day free trial included`,
                hi: `GST सहित · 1 साल वैधता · ${BRAND.trialDays}-दिन मुफ़्त ट्रायल`,
                mr: `GST सह · १ वर्ष वैधता · ${BRAND.trialDays}-दिवस मोफत ट्रायल`,
              })}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {subdomainPoints.map((pt) => (
                <li key={`sub-${pt}`} className="flex gap-2.5 font-medium text-ink">
                  <Check className="size-4 shrink-0 text-brand" /> {pt}
                </li>
              ))}
              {BASIC_FEATURES.map((x) => <li key={`6m-${x}`} className="flex gap-2.5"><Check className="size-4 shrink-0 text-brand" /> {t(x, lang)}</li>)}
            </ul>
            <Link href="/login" className="btn btn-lg btn-outline mt-8 w-full">{pickLang(lang, { en: "Get started", hi: "शुरू करें", mr: "सुरू करा" })} <ArrowRight /></Link>
          </div>

          {/* 1 Year Custom Domain Plan */}
          <div className="card-pp relative overflow-hidden p-8 ring-2 ring-brand">
            <span className="chip chip-saffron absolute top-6 right-6">First 100 Launch · 1 Year</span>
            <p className="text-sm font-bold text-brand">1 YEAR · CUSTOM DOMAIN PLAN</p>
            <h2 className="mt-1 text-2xl font-extrabold">{t("Everything to publish your store", lang)}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-2.5">
              <span className="text-xl font-bold text-muted-foreground line-through">₹{BRAND.priceYearlyMrp.toLocaleString("en-IN")}</span>
              <span className="text-5xl font-extrabold">₹{BRAND.priceYearly.toLocaleString("en-IN")}</span>
              <span className="pb-1 text-sm text-muted-foreground">+ 18% GST {pickLang(lang, { en: "/ year", hi: "/ साल", mr: "/ वर्ष" })}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              ₹{yearlyWithGst.toLocaleString("en-IN")} {pickLang(lang, {
                en: "a year including GST · 1 year validity · no 7-day free trial",
                hi: "प्रति वर्ष (GST सहित) · 1 साल वैधता · बिना 7-दिन ट्रायल",
                mr: "प्रति वर्ष (GST सह) · १ वर्ष वैधता · ७-दिवसांच्या ट्रायलशिवाय",
              })}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {yearlyDomainPoints.map((pt) => (
                <li key={`1y-dom-${pt}`} className="flex gap-2.5 font-medium text-ink">
                  <Check className="size-4 shrink-0 text-brand" /> {pt}
                </li>
              ))}
              {BASIC_FEATURES.map((x) => <li key={`1y-${x}`} className="flex gap-2.5"><Check className="size-4 shrink-0 text-brand" /> {t(x, lang)}</li>)}
            </ul>
            <Link href="/login" className="btn btn-lg btn-primary mt-8 w-full">{pickLang(lang, { en: "Get started", hi: "शुरू करें", mr: "सुरू करा" })} <ArrowRight /></Link>
          </div>
        </div>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
