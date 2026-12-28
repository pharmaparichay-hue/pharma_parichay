import type { ReactNode } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, Building2, Check, CheckCircle2, ClipboardCheck, Clock, MapPin,
  Package, Play, QrCode, ShieldCheck, Store, UserRound, Zap,
} from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { pickLang } from "@/lib/i18n";
import { platformStats } from "@/lib/stores";
import { getStaticSampleStores } from "@/lib/sample-stores";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { CtaBand, DISCLOSURES, StepsStrip, TrustRow } from "@/components/pp/marketing";
import { HeroReelPhone } from "@/components/pp/hero-reel-phone";
import { LaunchOfferBanner } from "@/components/pp/launch-offer";
import { StoreCard } from "@/components/pp/store-card";
import { PartnerPopupModal } from "@/components/pp/partner-popup-modal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/");
}

export default async function HomePage() {
  const [lang, stats] = await Promise.all([
    getLang(),
    platformStats(),
  ]);
  const hi = lang === "hi";
  const mr = lang === "mr";
  const livePreview = getStaticSampleStores();
  const disclosures = mr
    ? [
        "दुकानाचे नाव, औषध परवाना क्रमांक आणि परवानाधारक",
        "परवानाधारक जागेचा पूर्ण पत्ता",
        "नोंदणीकृत फार्मासिस्ट: नाव, पात्रता, नोंदणी क्रमांक",
        "दर आठवड्याला अपडेटेड औषध स्टॉक (MRP आणि विक्री दरासह)",
        "दुकान उघडण्याची वेळ आणि संपर्क क्रमांक",
        "काउंटरवर प्रदर्शित वेबसाइट लिंक आणि QR कोड",
      ]
    : hi
      ? [
          "दुकान का नाम, ड्रग लाइसेंस नंबर और लाइसेंस धारक",
          "लाइसेंस प्राप्त परिसर का पूरा पता",
          "पंजीकृत फार्मासिस्ट: नाम, योग्यता, पंजीकरण संख्या",
          "हर सप्ताह अपडेटेड दवाई स्टॉक (MRP और बिक्री मूल्य के साथ)",
          "दुकान खुलने का समय और संपर्क नंबर",
          "काउंटर पर प्रदर्शित वेबसाइट लिंक और QR कोड",
        ]
      : DISCLOSURES;

  const base = SITE_URL.replace(/\/$/, "");
  const homeSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: BRAND.name,
      url: base,
      logo: `${base}/icon.png`,
      email: BRAND.supportEmail,
      description: BRAND.tagline,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: BRAND.name,
      url: base,
      potentialAction: {
        "@type": "SearchAction",
        target: `${base}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  return (
    <>
      <PartnerPopupModal />
      <JsonLd data={homeSchemas} />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70 bg-[#f6faff] bg-linear-to-br from-[#f8fbff] via-[#eef6ff] to-[#dceeff]">
        {/* Flowing soft blue wave backdrop matching reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[85%] w-full"
        >
          <path
            d="M0,430 C280,500 540,390 820,250 C1080,120 1280,70 1440,30 L1440,520 L0,520 Z"
            fill="#d3e7fd"
            opacity="0.7"
          />
          <path
            d="M0,480 C340,515 620,440 940,320 C1180,230 1330,195 1440,175 L1440,520 L0,520 Z"
            fill="#c3defd"
            opacity="0.55"
          />
        </svg>

        {/* Subtle out-of-focus blue/white capsule in bottom-left */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 80"
          className="pointer-events-none absolute top-[58%] -left-6 hidden w-36 -rotate-[22deg] blur-[2px] opacity-85 lg:block"
        >
          <rect x="10" y="18" width="116" height="44" rx="22" fill="#ffffff" stroke="#b9d6f8" strokeWidth="2" />
          <path d="M32 18h36v44H32a22 22 0 0 1 0-44z" fill="#2b84ea" />
          <ellipse cx="44" cy="30" rx="14" ry="4" fill="#ffffff" opacity="0.45" />
        </svg>

        <div className="container-pp relative grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-8 lg:pb-10 xl:gap-10 xl:pt-14 xl:pb-14">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#0b2351] shadow-xs backdrop-blur">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#1e9e49] text-white">
                <Check className="size-2.5 stroke-[3]" />
              </span>
              {pickLang(lang, {
                en: "Built for Indian Medical Stores · FSDA-ready disclosures",
                hi: "भारतीय मेडिकल स्टोर्स के लिए निर्मित · FSDA-अनुरूप जानकारी",
                mr: "भारतीय मेडिकल स्टोअर्ससाठी निर्मित · FSDA-अनुरूप माहिती",
              })}
            </span>

            <h1 className="mt-6 text-4xl leading-[1.06] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-5xl lg:mt-4 lg:text-[2.75rem] xl:mt-6 xl:text-[3.4rem]">
              {mr ? (
                <>
                  तुमच्या मेडिकल स्टोअरची
                  <br className="hidden sm:inline" /> स्वतःची वेबसाइट,
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">फक्त १० मिनिटांत </span>
                    <span className="text-[#1e9e49]">लाइव्ह</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              ) : hi ? (
                <>
                  आपके मेडिकल स्टोर की
                  <br className="hidden sm:inline" /> अपनी वेबसाइट,
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">सिर्फ़ 10 मिनट में </span>
                    <span className="text-[#1e9e49]">लाइव</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  Your medical store&apos;s
                  <br className="hidden sm:inline" /> own website,
                  <br />
                  <span className="relative inline-block">
                    <span className="text-[#1772d4]">live in 10 </span>
                    <span className="text-[#1e9e49]">minutes</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 18"
                      className="pointer-events-none absolute -bottom-2.5 right-0 h-3.5 w-[72%]"
                    >
                      <path
                        d="M4,12 C85,3 195,2 276,8 C195,7 90,10 12,16 Z"
                        fill="#1e9e49"
                      />
                    </svg>
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 text-lg font-bold text-[#0f295c] lg:mt-3 xl:mt-5">{mr ? BRAND.taglineMr : BRAND.taglineHi}</p>
            <p className="mt-2.5 max-w-xl text-base leading-relaxed text-[#465a78] sm:text-[17px] lg:mt-2 lg:text-base xl:mt-2.5 xl:text-[17px]">
              {pickLang(lang, {
                en: "Drug licence, registered pharmacist, weekly medicine stock & prices, and a counter QR poster — all on your store's own trusted webpage.",
                hi: "ड्रग लाइसेंस, पंजीकृत फार्मासिस्ट, साप्ताहिक दवाई स्टॉक व कीमतें, और काउंटर QR पोस्टर — सब कुछ आपकी दुकान के अपने भरोसेमंद वेबपेज पर।",
                mr: "औषध परवाना, नोंदणीकृत फार्मासिस्ट, साप्ताहिक औषध स्टॉक व किमती आणि काउंटर QR पोस्टर — सर्व काही तुमच्या दुकानाच्या स्वतःच्या विश्वासार्ह वेबपेजवर.",
              })}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 lg:mt-5 lg:gap-2.5 xl:mt-7 xl:gap-3">
              <Link
                href="/login"
                className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-10px_rgba(13,60,145,0.65)] hover:brightness-105 lg:px-4 lg:py-2.5 lg:text-sm xl:px-6 xl:py-3.5 xl:text-base"
              >
                <Store /> {pickLang(lang, { en: "Make my store website", hi: "मेरी दुकान की वेबसाइट बनाएं", mr: "माझ्या दुकानाची वेबसाइट बनवा" })} <ArrowRight />
              </Link>
              <Link
                href="/search"
                className="btn btn-lg border border-slate-200/90 bg-white/95 text-[#0b2351] shadow-xs hover:border-brand hover:bg-white lg:px-4 lg:py-2.5 lg:text-sm xl:px-6 xl:py-3.5 xl:text-base"
              >
                {pickLang(lang, { en: "Search medicine prices", hi: "दवाइयों की कीमतें खोजें", mr: "औषधांच्या किमती शोधा" })} <ArrowRight />
              </Link>
            </div>

            <div className="mt-8 lg:mt-5 xl:mt-8"><TrustRow lang={lang} /></div>
          </div>

          <div className="relative">
            <HeroReelPhone />
            <p
              aria-hidden="true"
              className="pointer-events-none mt-2 hidden pr-20 text-right font-serif text-base font-bold italic tracking-tight text-[#0d3b7a]/85 lg:block xl:pr-14"
            >
              Smart Pharmacy.
              <br />
              Healthier India.
            </p>
          </div>
        </div>
      </section>

      {/* Luxury Pricing Teaser */}
      <section className="relative overflow-hidden border-b border-[#dbe9fb] bg-[#f1f7ff] py-20 lg:py-24">
        <PricingSectionBackdrop />

        <div className="container-pp relative">
          {/* Header matching 4 Simple Steps hierarchy */}
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-4 py-1.5 text-[11px] font-bold tracking-wider text-[#15803d] uppercase shadow-2xs">
              <Zap className="size-3.5 fill-[#16a34a] text-[#16a34a]" />
              {pickLang(lang, { en: "Simple, honest pricing", hi: "सरल, ईमानदार कीमतें", mr: "सोप्या, पारदर्शक किमती" })}
            </span>
            <h2 className="mt-4 text-3xl leading-[1.14] font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-[2.5rem]">
              {mr ? (
                <>
                  संपूर्ण स्टोअर वेबसाइट फक्त{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    ₹{Math.round(BRAND.priceHalfYearly / 12)} प्रति महिना
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q110,1 216,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>{" "}
                  पासून सुरू
                </>
              ) : hi ? (
                <>
                  पूरी स्टोर वेबसाइट सिर्फ{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    ₹{Math.round(BRAND.priceHalfYearly / 12)} प्रति माह
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q110,1 216,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>{" "}
                  से शुरू
                </>
              ) : (
                <>
                  Starting at{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    ₹{Math.round(BRAND.priceHalfYearly / 12)} a month
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q110,1 216,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>{" "}
                  for a complete store website
                </>
              )}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#465a78] sm:text-lg">
              {pickLang(lang, {
                en: `Start free for ${BRAND.trialDays} days on Subdomain — no card required. Continue at ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")} + GST/year, or Custom Domain at ₹${BRAND.priceYearly.toLocaleString("en-IN")} + GST/year (no 7-day trial).`,
                hi: `सबडोमेन पर ${BRAND.trialDays} दिनों का मुफ़्त ट्रायल — कोई कार्ड नहीं। बाद में केवल ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")} + GST/साल (सबडोमेन) या ₹${BRAND.priceYearly.toLocaleString("en-IN")} + GST/साल (कस्टम डोमेन · बिना ट्रायल)।`,
                mr: `सबडोमेनवर ${BRAND.trialDays} दिवसांचा मोफत ट्रायल — कार्डची गरज नाही. पुढे फक्त ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")} + GST/वर्ष (सबडोमेन) किंवा ₹${BRAND.priceYearly.toLocaleString("en-IN")} + GST/वर्ष (कस्टम डोमेन · ट्रायलशिवाय).`,
              })}
            </p>
          </div>

          {/* First 100 Launch Offer Banner with emerald shield crest divider matching reference */}
          <div className="mt-8">
            <div aria-hidden="true" className="-mb-3.5 relative z-10 flex items-center justify-center gap-3">
              <span className="h-px w-24 bg-linear-to-r from-transparent to-[#c4d8f2]" />
              <span className="flex size-8 items-center justify-center rounded-full border border-[#bbf7d0] bg-white shadow-[0_6px_16px_-4px_rgba(22,163,74,0.28)]">
                <ShieldCheck className="size-4.5 fill-[#16a34a] text-white" />
              </span>
              <span className="h-px w-24 bg-linear-to-l from-transparent to-[#c4d8f2]" />
            </div>
            <LaunchOfferBanner liveStores={stats.stores} lang={lang} />
          </div>

          {/* Floating 3D Cards matching 4 Simple Steps */}
          <div className="mt-12 grid gap-7 pt-5 lg:grid-cols-[1.28fr_auto_1fr] lg:items-stretch lg:gap-4">
            {/* Left Card 01: Complete Store Package */}
            <div className="relative flex min-w-0 flex-col rounded-3xl border border-white/95 bg-white/95 shadow-[0_24px_60px_-24px_rgba(13,59,122,0.22)] backdrop-blur-md">
              <span className="absolute -top-5 left-1/2 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full bg-[#0d3c91] bg-linear-to-b from-[#1d75db] to-[#0b3888] text-sm font-extrabold text-white ring-4 ring-white shadow-[0_8px_18px_-4px_rgba(13,60,145,0.45)]">
                01
              </span>

              <div className="flex flex-1 flex-col justify-between p-6 pt-9 sm:p-8 sm:pt-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#0d3c91] bg-linear-to-br from-[#1d75db] to-[#0b3888] text-white shadow-sm">
                      <Store className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#091c47]">
                        {pickLang(lang, { en: "Complete Store Website Pack", hi: "कम्प्लीट स्टोर वेबसाइट पैक", mr: "संपूर्ण स्टोअर वेबसाइट पॅक" })}
                      </p>
                      <p className="text-xs font-medium text-[#5b708f]">
                        {pickLang(lang, { en: "Everything included in one plan", hi: "सब कुछ एक पारदर्शी प्लान में", mr: "सर्वकाही एकाच पारदर्शक प्लॅनमध्ये" })}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-3 py-1 text-[11px] font-bold text-[#15803d]">
                    {pickLang(lang, { en: "4 Core Features", hi: "4 मुख्य सुविधाएँ", mr: "४ मुख्य वैशिष्ट्ये" })}
                  </span>
                </div>

                <ul className="mt-6 grid gap-3 text-sm font-semibold text-[#091c47] sm:grid-cols-2">
                  {(mr
                    ? [
                        "मोफत स्टोअर सबडोमेन",
                        "साप्ताहिक Excel/CSV स्टॉक अपलोड",
                        "प्रिंट-रेडी A4 आणि A5 QR पोस्टर्स",
                        "कस्टम डोमेन सपोर्ट (ऐच्छिक)",
                      ]
                    : hi
                      ? [
                          "मुफ़्त स्टोर सबडोमेन",
                          "साप्ताहिक Excel/CSV स्टॉक अपलोड",
                          "प्रिंट-रेडी A4 और A5 QR पोस्टर",
                          "कस्टम डोमेन सपोर्ट (वैकल्पिक)",
                        ]
                      : [
                          "Free store subdomain",
                          "Weekly Excel/CSV stock upload",
                          "Print-ready A4 & A5 QR posters",
                          "Custom domain support (optional)",
                        ]
                  ).map((item, idx) => {
                    const green = idx % 2 === 1;
                    return (
                      <li
                        key={item}
                        className="flex items-center gap-3 rounded-2xl border border-[#e3eeff] bg-[#f6faff] px-4 py-3.5 shadow-[0_6px_18px_-14px_rgba(13,59,122,0.2)] transition hover:-translate-y-0.5 hover:border-[#bfd8fb]"
                      >
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                            green
                              ? "bg-[#16a34a] bg-linear-to-br from-[#22c55e] to-[#15803d]"
                              : "bg-[#0d3c91] bg-linear-to-br from-[#1d75db] to-[#0b3888]"
                          }`}
                        >
                          <CheckCircle2 className="size-4" />
                        </span>
                        <span className="leading-snug">{item}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex items-center justify-center gap-1.5 rounded-b-3xl border-t border-[#dceaff] bg-[#eef5ff] px-4 py-2.5 text-xs font-bold text-[#0d47a1]">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>{pickLang(lang, { en: "All features unlocked from day one", hi: "लॉगिन से लाइव वेबसाइट तक ~10 मिनट में", mr: "पहिल्या दिवसापासून सर्व वैशिष्ट्ये सुरू" })}</span>
              </div>
            </div>

            {/* Connector Arrow on Desktop */}
            <div className="hidden items-center justify-center lg:flex" aria-hidden="true">
              <span className="flex size-10 items-center justify-center rounded-full border border-[#dce8f7] bg-white text-[#1772d4] shadow-[0_6px_16px_-4px_rgba(13,59,122,0.16)]">
                <ArrowRight className="size-4" />
              </span>
            </div>

            {/* Right Card 02: Trial & Annual Pricing */}
            <div className="relative flex min-w-0 flex-col rounded-3xl border border-white/95 bg-white/95 text-center shadow-[0_24px_60px_-24px_rgba(13,59,122,0.22)] backdrop-blur-md">
              <span className="absolute -top-5 left-1/2 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full bg-[#16a34a] bg-linear-to-b from-[#22c55e] to-[#15803d] text-sm font-extrabold text-white ring-4 ring-white shadow-[0_8px_18px_-4px_rgba(22,163,74,0.45)]">
                02
              </span>

              <div className="flex flex-1 flex-col items-center justify-center p-6 pt-9 sm:p-8 sm:pt-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-3.5 py-1 text-xs font-bold tracking-wider text-[#15803d] uppercase">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#1e9e49]" />
                  {pickLang(lang, { en: "Instant setup & WhatsApp support", hi: "तुरंत सेटअप और WhatsApp सपोर्ट", mr: "झटपट सेटअप आणि WhatsApp मदत" })}
                </span>

                <div className="mt-4 flex items-baseline justify-center gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-[#091c47] tabular-nums">
                    ₹0
                  </span>
                  <span className="text-xs font-bold text-[#4b607e]">
                    {pickLang(lang, {
                      en: `for ${BRAND.trialDays} days trial (Subdomain)`,
                      hi: `${BRAND.trialDays} दिन मुफ़्त ट्रायल (सबडोमेन)`,
                      mr: `${BRAND.trialDays} दिवस मोफत ट्रायल (सबडोमेन)`,
                    })}
                  </span>
                </div>

                <div className="my-4 flex w-full items-center gap-3">
                  <div className="h-px flex-1 bg-[#e3ecf7]" />
                  <span className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">
                    {pickLang(lang, { en: "Choose a 1-year plan", hi: "1 साल के प्लान चुनें", mr: "१-वर्षाचा प्लॅन निवडा" })}
                  </span>
                  <div className="h-px flex-1 bg-[#e3ecf7]" />
                </div>

                <div className="grid w-full grid-cols-2 gap-3">
                  <div className="flex flex-col items-center justify-between rounded-2xl border border-[#dce8f7] bg-[#f8fbff] px-3 py-3.5">
                    <p className="text-[10.5px] font-bold tracking-wider text-[#4b607e] uppercase">
                      {pickLang(lang, { en: "1 Year · Subdomain", hi: "1 साल · सबडोमेन", mr: "१ वर्ष · सबडोमेन" })}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#091c47] tabular-nums">
                      ₹{BRAND.priceHalfYearly.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 text-[10.5px] font-semibold text-[#5b708f]">
                      + 18% GST · ₹{Math.round(BRAND.priceHalfYearly * (1 + BRAND.gstRate)).toLocaleString("en-IN")} {pickLang(lang, { en: "incl. GST", hi: "कुल", mr: "एकूण" })}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-2.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                      <CheckCircle2 className="size-3 shrink-0" />
                      {pickLang(lang, { en: `${BRAND.trialDays}-day free trial`, hi: `${BRAND.trialDays}-दिन मुफ़्त ट्रायल`, mr: `${BRAND.trialDays}-दिवस मोफत ट्रायल` })}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-between rounded-2xl border border-[#b9d4f5] bg-[#eef5ff] px-3 py-3.5 ring-1 ring-[#1772d4]/20">
                    <p className="text-[10.5px] font-bold tracking-wider text-[#0d3c91] uppercase">
                      {pickLang(lang, { en: "1 Year · Custom Domain", hi: "1 साल · कस्टम डोमेन", mr: "१ वर्ष · कस्टम डोमेन" })}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#0d3c91] tabular-nums">
                      ₹{BRAND.priceYearly.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 text-[10.5px] font-semibold text-[#35558a]">
                      + 18% GST · ₹{Math.round(BRAND.priceYearly * (1 + BRAND.gstRate)).toLocaleString("en-IN")} {pickLang(lang, { en: "incl. GST", hi: "कुल", mr: "एकूण" })}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#d5e3f6] bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-[#4b607e]">
                      {pickLang(lang, { en: "No 7-day trial", hi: "बिना 7-दिन ट्रायल", mr: "७-दिवस ट्रायलशिवाय" })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 rounded-b-3xl border-t border-[#d2f4de] bg-[#ecfbf1] px-4 py-2.5 text-xs font-bold text-[#15803d]">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  {pickLang(lang, {
                    en: `${BRAND.trialDays} days free on Subdomain · No trial on Custom Domain`,
                    hi: `सबडोमेन पर ${BRAND.trialDays} दिन मुफ़्त · कस्टम डोमेन पर ट्रायल नहीं`,
                    mr: `सबडोमेनवर ${BRAND.trialDays} दिवस मोफत · कस्टम डोमेनवर ट्रायल नाही`,
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Centered CTA Bar matching 4 Simple Steps bottom CTA */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <span aria-hidden="true" className="hidden h-px w-20 bg-linear-to-r from-transparent to-[#c4d8f2] sm:block" />
            <Link
              href="/login"
              className="btn rounded-full bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] px-7 py-3.5 text-sm font-bold text-white shadow-[0_14px_34px_-10px_rgba(13,60,145,0.58)] hover:brightness-105 sm:text-base"
            >
              {pickLang(lang, { en: "Get started today", hi: "आज ही शुरू करें", mr: "आजच सुरू करा" })}
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0d3c91]">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
            <Link
              href="/plans"
              className="btn rounded-full border border-[#cde0f8] bg-white/95 px-6 py-3.5 text-sm font-bold text-[#091c47] shadow-xs hover:border-[#1772d4] hover:text-[#0d3c91] sm:text-base"
            >
              {pickLang(lang, { en: "See full plans", hi: "पूरे प्लान देखें", mr: "सर्व प्लॅन पहा" })} <ArrowRight className="size-4" />
            </Link>
            <span aria-hidden="true" className="hidden h-px w-20 bg-linear-to-l from-transparent to-[#c4d8f2] sm:block" />
          </div>
        </div>
      </section>

      {/* Live Featured Stores */}
      {livePreview.length > 0 && (
        <section className="relative overflow-hidden bg-[#eef5ff] bg-linear-to-b from-[#f3f8ff] via-[#f7faff] to-[#ebf3ff] py-16 lg:py-20">
          {/* Soft atmospheric waves & medical accents matching reference */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <path
              d="M0,0 C180,35 220,160 80,260 C25,300 0,340 0,380 L0,0 Z"
              fill="#dfecfe"
              opacity="0.7"
            />
            <path
              d="M0,380 C340,340 680,415 1060,370 C1240,348 1360,310 1440,290 L1440,420 L0,420 Z"
              fill="#e2eeff"
              opacity="0.85"
            />
          </svg>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 right-0 size-56 rounded-full bg-[#e3eefe]/75 blur-[1px]"
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 160 100"
            className="pointer-events-none absolute top-36 left-2 hidden w-36 opacity-80 blur-[1.2px] xl:block"
          >
            <g transform="translate(22 18) rotate(-25)">
              <rect x="0" y="0" width="96" height="36" rx="18" fill="#ffffff" stroke="#c3dbfa" strokeWidth="2" />
              <path d="M18 0h30v36H18a18 18 0 0 1 0-36z" fill="#3a92f3" />
              <ellipse cx="28" cy="10" rx="12" ry="3.5" fill="#ffffff" opacity="0.45" />
            </g>
            <circle cx="20" cy="64" r="14" fill="#ffffff" stroke="#dceaff" strokeWidth="2" />
          </svg>

          <div className="container-pp relative">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow">
                  <span className="inline-block size-1.5 rounded-full bg-[#1e9e49]" />
                  {pickLang(lang, { en: "Sample storefronts", hi: "सैंपल स्टोर डेमो", mr: "नमुना स्टोअर डेमो" })}
                </p>
                <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl">
                  {mr ? (
                    <>नमुना <span className="text-[#0d3c91]">स्टोअर वेबसाइट्स</span> पहा</>
                  ) : hi ? (
                    <>सैंपल <span className="text-[#0d3c91]">स्टोर वेबसाइटें</span> देखें</>
                  ) : (
                    <>Explore <span className="text-[#0d3c91]">sample store websites</span></>
                  )}
                </h2>
                <p className="mt-2.5 text-base leading-relaxed text-[#465a78] sm:text-lg">
                  {pickLang(lang, {
                    en: "Every store gets a verified profile, searchable medicine prices, and a downloadable counter QR.",
                    hi: "हर दुकान को सत्यापित प्रोफ़ाइल, खोजने योग्य दवा कीमतें और डाउनलोड करने योग्य काउंटर QR मिलता है।",
                    mr: "प्रत्येक स्टोअरला प्रमाणित प्रोफाइल, शोधण्यायोग्य औषध किमती आणि डाउनलोड करण्यायोग्य काउंटर QR मिळतो.",
                  })}
                </p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 pt-2 md:grid-cols-3">
              {livePreview.map((s, i) => (
                <StoreCard key={s.id} store={s} lang={lang} featured={i === 1} fallbackIndex={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Steps */}
      <section className="relative overflow-hidden border-y border-[#e2ecf8] bg-[#f4f9ff] py-16 lg:py-22">
        {/* Full-bleed pharmacy + laptop atmospheric background */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/steps-bg.jpg"
          alt=""
          loading="lazy"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(255,255,255,0.78),rgba(244,249,255,0.22))]"
        />

        <div className="container-pp relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-4 py-1 text-xs font-bold text-[#15803d] shadow-xs">
              <Zap className="size-3.5 fill-[#16a34a] text-[#16a34a]" />
              {pickLang(lang, { en: "4 Simple Steps", hi: "4 आसान स्टेप", mr: "४ सोपे टप्पे" })}
            </span>
            <h2 className="mt-4 text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl lg:text-[2.65rem]">
              {mr ? (
                <>
                  लॉगिनपासून लाइव्ह वेबसाइटपर्यंत,{" "}
                  <br />
                  <span className="relative inline-block text-[#16a34a]">
                    सुमारे १० मिनिटांत
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,10 C65,3 145,2 216,8 C145,6 70,8 10,12 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              ) : hi ? (
                <>
                  लॉगिन से लाइव वेबसाइट तक,{" "}
                  <br />
                  <span className="relative inline-block text-[#16a34a]">
                    लगभग 10 मिनट में
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,10 C65,3 145,2 216,8 C145,6 70,8 10,12 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  From login to live website, in about 10
                  <br />
                  <span className="relative inline-block text-[#16a34a]">
                    minutes
                    <svg aria-hidden="true" viewBox="0 0 220 14" className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,10 C65,3 145,2 216,8 C145,6 70,8 10,12 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              )}
            </h2>
            <p className="mt-4 text-base leading-relaxed font-medium text-[#3b4f6e] sm:text-lg">
              {pickLang(lang, {
                en: "Built for busy store owners. If you can use WhatsApp, you can publish your store.",
                hi: "व्यस्त दुकान मालिकों के लिए बनाया गया। अगर आप WhatsApp चला सकते हैं, तो अपनी दुकान भी पब्लिश कर सकते हैं।",
                mr: "व्यस्त स्टोअर मालकांसाठी बनवलेले. जर तुम्ही WhatsApp वापरू शकता, तर तुमचे स्टोअरही प्रकाशित करू शकता.",
              })}
            </p>
            <div className="mx-auto mt-4 flex max-w-xs items-center justify-center gap-3">
              <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#c5daf6]" />
              <span className="flex size-5 items-center justify-center rounded-full bg-[#e6f7ec] text-[#16a34a]">
                <ShieldCheck className="size-3.5 fill-[#16a34a] text-white" />
              </span>
              <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#c5daf6]" />
            </div>
          </div>

          <div className="mt-10"><StepsStrip lang={lang} /></div>

          <div className="mt-10 flex items-center justify-center gap-6">
            <span className="hidden h-px max-w-44 flex-1 bg-linear-to-r from-transparent to-[#bfd6f6] sm:block" />
            <Link
              href="/login"
              className="btn rounded-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-7 py-3.5 text-base font-bold text-white shadow-[0_16px_36px_-12px_rgba(13,60,145,0.65)] hover:brightness-105"
            >
              <span>{pickLang(lang, { en: "Start 7-day free trial", hi: "7-दिन का फ्री ट्रायल शुरू करें", mr: "७-दिवसांचा मोफत ट्रायल सुरू करा" })}</span>
              <span className="flex size-6 items-center justify-center rounded-full bg-white text-[#0d3c91]">
                <ArrowRight className="size-3.5 stroke-[2.5]" />
              </span>
            </Link>
            <span className="hidden h-px max-w-44 flex-1 bg-linear-to-l from-transparent to-[#bfd6f6] sm:block" />
          </div>
        </div>
      </section>

      {/* Disclosure checklist */}
      <section className="relative overflow-hidden bg-[#f4f8ff] py-20 lg:py-24">
        {/* Full-bleed pharmacy shelves, shield & capsules backdrop matching reference */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/disclosure-bg.jpg"
          alt=""
          loading="lazy"
          className="pointer-events-none absolute inset-0 size-full object-cover object-center select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(255,255,255,0.68),transparent)]"
        />

        <div className="container-pp relative grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-[#eef5ff] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-[#0d3c91] uppercase shadow-2xs">
              <span className="size-2 rounded-full bg-[#16a34a]" />
              {pickLang(lang, { en: "What your website shows", hi: "आपकी वेबसाइट क्या दिखाती है", mr: "तुमची वेबसाइट काय दाखवते" })}
            </span>
            <h2 className="mt-4 text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl lg:text-[2.65rem]">
              {mr ? (
                <>
                  रुग्ण आणि निरीक्षक जे पाहतात ते,{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    स्पष्ट आणि सुव्यवस्थित
                    <svg aria-hidden="true" viewBox="0 0 220 12" className="pointer-events-none absolute -bottom-1.5 right-0 h-2.5 w-full">
                      <path d="M4,9 C65,3 145,2 216,7 C145,6 70,7 10,11 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              ) : hi ? (
                <>
                  मरीज़ और इंस्पेक्टर जो भी देखते हैं,{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    साफ़ और व्यवस्थित
                    <svg aria-hidden="true" viewBox="0 0 220 12" className="pointer-events-none absolute -bottom-1.5 right-0 h-2.5 w-full">
                      <path d="M4,9 C65,3 145,2 216,7 C145,6 70,7 10,11 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  Everything patients
                  <br className="hidden sm:inline" /> &amp; inspectors look for,
                  <br />
                  <span className="relative inline-block text-[#16a34a]">
                    clearly structured
                    <svg aria-hidden="true" viewBox="0 0 220 12" className="pointer-events-none absolute -bottom-1.5 right-0 h-2.5 w-[56%]">
                      <path d="M4,9 C65,3 145,2 216,7 C145,6 70,7 10,11 Z" fill="#22c55e" />
                    </svg>
                  </span>
                </>
              )}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed font-medium text-[#3b4f6e] sm:text-[17px]">
              {pickLang(lang, {
                en: "Enter your licence and pharmacist details once. Every weekly stock upload is saved with its exact date so you always have a clean public record.",
                hi: "अपना लाइसेंस और फार्मासिस्ट विवरण एक बार दर्ज करें। हर साप्ताहिक स्टॉक अपलोड अपनी सटीक तारीख़ के साथ सेव होता है।",
                mr: "तुमचा परवाना आणि फार्मासिस्ट तपशील एकदा भरा. प्रत्येक साप्ताहिक स्टॉक अपलोड अचूक तारखेसह सेव्ह होतो जेणेकरून तुमच्याकडे स्वच्छ सार्वजनिक नोंद राहते.",
              })}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/for-store-owners"
                className="btn rounded-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(13,60,145,0.6)] hover:brightness-105 sm:text-base"
              >
                {pickLang(lang, { en: "See everything you get", hi: "सब कुछ देखें जो आपको मिलता है", mr: "तुम्हाला मिळणारे सर्व पहा" })} <ArrowRight />
              </Link>
              <Link
                href="/help/store-setup"
                className="btn rounded-full border border-[#cbdcf4] bg-white/95 px-6 py-3 text-sm font-bold text-[#091c47] shadow-xs hover:border-[#1772d4] hover:text-[#0d3c91] sm:text-base"
              >
                <Play className="size-3.5 fill-[#1772d4] text-[#1772d4]" />
                {pickLang(lang, { en: "Read setup guide", hi: "सेटअप गाइड पढ़ें", mr: "सेटअप मार्गदर्शक वाचा" })}
              </Link>
            </div>
            <div aria-hidden="true" className="mt-8 ml-16 hidden w-fit grid-cols-3 gap-2 opacity-70 sm:grid">
              {[0, 1, 2, 3, 4, 5].map((dot) => (
                <span key={dot} className="size-1.5 rounded-full bg-[#b9d4f8]" />
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-white/95 bg-white/90 p-2.5 shadow-[0_26px_65px_-22px_rgba(13,59,122,0.28)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#0d3c91] bg-linear-to-r from-[#092b73] via-[#0f48ab] to-[#1868d8] px-5 py-3.5 text-white shadow-sm">
                <span className="flex items-center gap-2.5 text-sm font-bold sm:text-base">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#22c55e] text-white shadow-xs">
                    <Check className="size-4 stroke-[3]" />
                  </span>
                  {pickLang(lang, { en: "Store Transparency Checklist", hi: "स्टोर पारदर्शिता चेकलिस्ट", mr: "स्टोअर पारदर्शकता चेकलिस्ट" })}
                </span>
                <span className="inline-flex shrink-0 items-center rounded-full bg-[#16a34a] bg-linear-to-r from-[#22c55e] to-[#16a34a] px-3 py-1 text-xs font-bold text-white shadow-xs">
                  {pickLang(lang, { en: "6 / 6 Included", hi: "6 / 6 शामिल", mr: "६ / ६ समाविष्ट" })}
                </span>
              </div>

              <ul className="mt-2.5 space-y-2">
                {disclosures.map((d, i) => {
                  const RowIcon = [Store, MapPin, UserRound, Package, Clock, QrCode][i] ?? ShieldCheck;
                  return (
                    <li
                      key={d}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e6effa] bg-white px-4 py-3 shadow-[0_4px_14px_-10px_rgba(13,59,122,0.12)] transition hover:border-[#bfd6f6] hover:bg-[#fafdff]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#eaf1ff] text-xs font-extrabold text-[#0d3c91]">
                          {i + 1}
                        </span>
                        <RowIcon className="size-4.5 shrink-0 text-[#1772d4]" />
                        <span className="text-xs leading-snug font-semibold text-[#091c47] sm:text-[13.5px]">
                          {d}
                        </span>
                      </div>
                      <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-2xs">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* For the public */}
      <section className="relative overflow-hidden border-y border-[#dbe9fb] bg-[#eff6ff] py-20 lg:py-24">
        <PatientsSectionBackdrop />

        <div className="container-pp relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-4 py-1.5 text-[11px] font-bold tracking-wider text-[#15803d] uppercase shadow-2xs">
              <Zap className="size-3.5 fill-[#16a34a] text-[#16a34a]" />
              {pickLang(lang, { en: "For patients & families", hi: "मरीज़ों व परिवारों के लिए", mr: "रुग्ण आणि कुटुंबांसाठी" })}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-[2.5rem] sm:leading-[1.12]">
              {mr ? (
                <>
                  खरेदी करण्यापूर्वी{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    तपासा
                    <svg aria-hidden="true" viewBox="0 0 180 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q90,1 176,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              ) : hi ? (
                <>
                  खरीदने से पहले{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    जाँचें
                    <svg aria-hidden="true" viewBox="0 0 180 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q90,1 176,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  Check before you{" "}
                  <span className="relative inline-block text-[#16a34a]">
                    buy
                    <svg aria-hidden="true" viewBox="0 0 120 14" className="absolute -bottom-1.5 left-0 h-3 w-full">
                      <path d="M4,9 Q60,1 116,8" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              )}
            </h2>
            <p className="mt-3.5 text-base leading-relaxed text-[#465a78] sm:text-lg">
              {pickLang(lang, {
                en: "No login, no app, no charge.",
                hi: "कोई लॉगिन नहीं, कोई ऐप नहीं, कोई शुल्क नहीं।",
                mr: "लॉगिन नाही, अ‍ॅप नाही, कोणतेही शुल्क नाही.",
              })}
            </p>
            <div aria-hidden="true" className="mt-4 flex items-center justify-center gap-3">
              <span className="h-px w-16 bg-linear-to-r from-transparent to-[#c4d8f2]" />
              <span className="flex size-7 items-center justify-center rounded-full border border-[#bbf7d0] bg-white shadow-xs">
                <ShieldCheck className="size-4 fill-[#16a34a] text-white" />
              </span>
              <span className="h-px w-16 bg-linear-to-l from-transparent to-[#c4d8f2]" />
            </div>
          </div>

          <div className="relative mt-11 grid gap-6 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <Feature
              num="01"
              graphic={<SearchPin3D />}
              title={pickLang(lang, { en: "Search medicine prices", hi: "दवाइयों की कीमतें खोजें", mr: "औषधांच्या किमती शोधा" })}
              text={pickLang(lang, {
                en: "Check this week's stock, MRP, and sale prices online.",
                hi: "इस सप्ताह का स्टॉक, MRP और बिक्री मूल्य ऑनलाइन जाँचें।",
                mr: "या आठवड्याचा स्टॉक, MRP आणि विक्री दर ऑनलाइन तपासा.",
              })}
              pill={pickLang(lang, { en: "Search Medicines", hi: "दवाइयाँ खोजें", mr: "औषधे शोधा" })}
              tone="blue"
              href="/search"
            />
            <Feature
              num="02"
              graphic={
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/images/patient-02.jpg"
                  alt=""
                  className="h-24 w-auto object-contain mix-blend-multiply"
                />
              }
              title={pickLang(lang, { en: "See the licence", hi: "लाइसेंस देखें", mr: "परवाना पहा" })}
              text={pickLang(lang, {
                en: "Drug licence number, validity and the pharmacist on duty.",
                hi: "ड्रग लाइसेंस नंबर, वैधता और ड्यूटी पर मौजूद फार्मासिस्ट देखें।",
                mr: "औषध परवाना क्रमांक, वैधता आणि ड्युटीवर असलेले फार्मासिस्ट पहा.",
              })}
              pill={pickLang(lang, { en: "Verified Details", hi: "सत्यापित विवरण", mr: "प्रमाणित तपशील" })}
              tone="green"
            />
            <Feature
              num="03"
              graphic={
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/images/patient-03.jpg"
                  alt=""
                  className="h-24 w-auto object-contain mix-blend-multiply"
                />
              }
              title={pickLang(lang, { en: "Scan at the counter", hi: "काउंटर पर स्कैन करें", mr: "काउंटरवर स्कैन करा" })}
              text={pickLang(lang, {
                en: "The QR code opens the store's page with this week's prices.",
                hi: "QR कोड स्कैन करते ही इस सप्ताह की कीमतों वाला स्टोर पेज खुलता है।",
                mr: "QR कोड स्कॅन करताच या आठवड्याच्या किमती असलेले स्टोअर पेज उघडते.",
              })}
              pill={pickLang(lang, { en: "Weekly Prices", hi: "साप्ताहिक कीमतें", mr: "साप्ताहिक किमती" })}
              tone="blue"
            />
            <Feature
              num="04"
              graphic={
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/images/patient-04.jpg"
                  alt=""
                  className="h-24 w-auto object-contain mix-blend-multiply"
                />
              }
              title={pickLang(lang, { en: "Raise a complaint", hi: "शिकायत दर्ज करें", mr: "तक्रार नोंदवा" })}
              text={pickLang(lang, {
                en: "Send feedback to the store directly from its page.",
                hi: "सीधे स्टोर के पेज से अपनी प्रतिक्रिया या शिकायत भेजें।",
                mr: "थेट स्टोअरच्या पेजवरून तुमचा अभिप्राय किंवा तक्रार पाठवा.",
              })}
              pill={pickLang(lang, { en: "Direct to Store", hi: "सीधे स्टोर तक", mr: "थेट स्टोअरकडे" })}
              tone="green"
              isLast
            />
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Audience
              Icon={Store}
              tone="green"
              title={pickLang(lang, { en: "Retail medical stores", hi: "रिटेल मेडिकल स्टोर", mr: "रिटेल मेडिकल स्टोअर्स" })}
              text={pickLang(lang, {
                en: "A ready website, own subdomain and counter QR, without hiring anyone.",
                hi: "बिना किसी को रखे तैयार वेबसाइट, अपना सबडोमेन और काउंटर QR।",
                mr: "कोणालाही कामावर न ठेवता तयार वेबसाइट, स्वतःचे सबडोमेन आणि काउंटर QR.",
              })}
            />
            <Audience
              Icon={Building2}
              tone="blue"
              title={pickLang(lang, { en: "Hospital pharmacies", hi: "हॉस्पिटल फ़ार्मेसी", mr: "हॉस्पिटल फार्मसी" })}
              text={pickLang(lang, {
                en: "Manufacturer, brand, generic name and pricing in one clean table.",
                hi: "निर्माता, ब्रांड, जेनेरिक नाम और कीमतें एक साफ़ तालिका में।",
                mr: "उत्पादक, ब्रँड, जेनेरिक नाव आणि किमती एका स्वच्छ तक्त्यात.",
              })}
            />
            <Audience
              Icon={ClipboardCheck}
              tone="green"
              title={pickLang(lang, { en: "Chains & wholesalers", hi: "चेन व होलसेलर", mr: "चेन आणि होलसेलर्स" })}
              text={pickLang(lang, {
                en: "Every outlet on its own page, updated effortlessly from Excel/CSV.",
                hi: "हर आउटलेट अपने पेज पर, Excel/CSV से आसानी से अपडेट।",
                mr: "प्रत्येक आउटलेट स्वतःच्या पेजवर, Excel/CSV मधून सहज अपडेट.",
              })}
            />
          </div>
        </div>
      </section>

      <CtaBand lang={lang} />

      <section className="container-pp py-8">
        <div className="rounded-3xl border border-[#d5e5fa] bg-linear-to-r from-[#f5f9ff] via-white to-[#f3fbf6] p-6 shadow-[0_14px_34px_-24px_rgba(13,59,122,0.18)] sm:p-7">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eef5ff] text-[#0d3c91] ring-1 ring-[#d6e4f7]">
              <ShieldCheck className="size-5.5" />
            </span>
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4f7] bg-white px-3 py-0.5 text-[10.5px] font-extrabold tracking-wider text-[#0d3c91] uppercase">
                <span className="size-1.5 rounded-full bg-[#16a34a]" />
                {pickLang(lang, { en: "Important Disclaimer", hi: "अस्वीकरण (Disclaimer)", mr: "महत्त्वाची सूचना (Disclaimer)" })}
              </span>
              <p className="text-sm leading-relaxed text-[#384d6b] sm:text-[15px]">
                {mr ? (
                  <>
                    <strong className="font-bold text-[#091c47]">
                      {BRAND.nameMr} मेडिकल स्टोअर्सना UP FSDA च्या वैद्यकीय मार्गदर्शक तत्त्वांनुसार पारदर्शकता पूर्ण करण्यात मदत करते आणि त्याचा UP FSDA शी कोणताही थेट संबंध नाही.
                    </strong>{" "}
                    हे एक स्वतंत्र सॉफ्टवेअर प्लॅटफॉर्म (SaaS) आहे — आम्ही सरकारी किंवा UP FSDA पोर्टल नाही आणि ऑनलाइन औषधे विकत नाही किंवा पोहोचवत नाही. स्टोअर परवाने, फार्मासिस्ट नोंदी आणि साप्ताहिक स्टॉक किमती संबंधित मेडिकल स्टोअरद्वारे स्वतः अपलोड केल्या जातात.
                  </>
                ) : hi ? (
                  <>
                    <strong className="font-bold text-[#091c47]">
                      {BRAND.nameHi} मेडिकल स्टोर्स को UP FSDA की मेडिकल गाइडलाइंस के अनुसार पारदर्शिता की आवश्यकताएँ पूरी करने में मदद करता है, लेकिन इसका UP FSDA से कोई आधिकारिक संबंध नहीं है।
                    </strong>{" "}
                    यह एक स्वतंत्र सॉफ्टवेयर प्लेटफ़ॉर्म (SaaS) है — हम न तो कोई सरकारी या UP FSDA पोर्टल हैं और न ही ऑनलाइन दवाइयाँ बेचते हैं। सभी लाइसेंस, फार्मासिस्ट और कीमतों की जानकारी संबंधित मेडिकल स्टोर द्वारा स्वयं अपलोड की जाती है।
                  </>
                ) : (
                  <>
                    <strong className="font-bold text-[#091c47]">
                      {BRAND.name} helps medical stores fulfill UP FSDA medical disclosure guidelines, and has no direct affiliation or connection with UP FSDA.
                    </strong>{" "}
                    We are an independent software-as-a-service (SaaS) platform — not a government or UP FSDA portal — and we do not sell or deliver medicines online. Store licences, pharmacist records, and weekly stock prices are self-declared by individual pharmacies.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PatientsSectionBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Crisp multi-layer sky-blue & mint flowing ribbon waves */}
      <svg viewBox="0 0 1440 820" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="ptSkyTopRight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8eaff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#b5d7ff" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="ptMintTopRight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d7f8e5" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#a7ebca" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="ptBlueBotLeft" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#b5d7ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#e2efff" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="ptMintBotLeft" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#aaeac8" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#e6f9ef" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="ptSkyBotRight" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#c1ddff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#edf5ff" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <rect width="1440" height="820" fill="#f3f8ff" />

        {/* Top-right sweeping blue & emerald-mint ribbons */}
        <path
          d="M930,0 C1020,125 1170,155 1310,235 C1375,272 1415,310 1440,340 L1440,0 Z"
          fill="url(#ptSkyTopRight)"
        />
        <path
          d="M1115,0 C1185,115 1300,145 1440,210 L1440,0 Z"
          fill="url(#ptMintTopRight)"
        />

        {/* Subtle top-left mint & ice arc */}
        <path
          d="M0,0 L340,0 C255,95 160,135 0,215 Z"
          fill="#d6e8ff"
          fillOpacity="0.65"
        />
        <path
          d="M0,120 C110,165 135,270 0,365 Z"
          fill="#c4f1d9"
          fillOpacity="0.58"
        />

        {/* Bottom-left layered blue + mint waves */}
        <path
          d="M0,565 C150,625 250,705 460,765 C555,792 645,808 720,820 L0,820 Z"
          fill="url(#ptBlueBotLeft)"
        />
        <path
          d="M0,665 C180,685 320,760 545,820 L0,820 Z"
          fill="url(#ptMintBotLeft)"
        />

        {/* Bottom-right ice-blue wave */}
        <path
          d="M960,820 C1120,765 1275,675 1440,590 L1440,820 Z"
          fill="url(#ptSkyBotRight)"
        />
      </svg>

      {/* Subtle geometric dot grids on opposite corners */}
      <svg width="72" height="48" viewBox="0 0 84 56" className="absolute top-12 left-10 hidden h-12 w-[72px] text-[#9ec4f6]/65 lg:block">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <circle key={`${row}-${col}`} cx={8 + col * 14} cy={8 + row * 14} r="2.2" fill="currentColor" />
          )),
        )}
      </svg>
      <svg width="72" height="48" viewBox="0 0 84 56" className="absolute right-12 bottom-10 hidden h-12 w-[72px] text-[#7dd7a5]/70 lg:block">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <circle key={`${row}-${col}`} cx={8 + col * 14} cy={8 + row * 14} r="2.2" fill="currentColor" />
          )),
        )}
      </svg>

      {/* Left-edge soft frosted pharmacy rack + 3D Emerald Verification Cross */}
      <svg
        width="192"
        height="256"
        viewBox="0 0 210 280"
        className="absolute top-1/2 -left-6 hidden h-64 w-48 -translate-y-1/2 opacity-85 lg:block"
      >
        <defs>
          <linearGradient id="ptCrossGreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="ptRackGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d7e8ff" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <rect x="8" y="28" width="118" height="214" rx="18" fill="url(#ptRackGlass)" stroke="#cde2fc" strokeWidth="1.5" />
        <rect x="22" y="54" width="38" height="44" rx="8" fill="#dbeafe" opacity="0.75" />
        <rect x="68" y="64" width="34" height="34" rx="8" fill="#dcfce7" opacity="0.85" />
        <rect x="22" y="122" width="44" height="40" rx="8" fill="#e0f2fe" opacity="0.8" />
        <rect x="74" y="114" width="28" height="48" rx="8" fill="#dbeafe" opacity="0.75" />
        <rect x="22" y="184" width="80" height="36" rx="8" fill="#eff6ff" opacity="0.85" />
        {/* 3D floating frosted white + green pharmacy cross disc */}
        <circle cx="136" cy="140" r="40" fill="#ffffff" fillOpacity="0.94" stroke="#cfe3fc" strokeWidth="2" />
        <circle cx="136" cy="140" r="31" fill="url(#ptCrossGreen)" />
        <path d="M136 125 V155 M121 140 H151" stroke="#ffffff" strokeWidth="7.5" strokeLinecap="round" />
      </svg>

      {/* Right-edge 3D frosted QR verification card & glossy mint/blue pills */}
      <svg
        width="203"
        height="240"
        viewBox="0 0 220 260"
        className="absolute right-0 bottom-8 hidden h-60 w-[203px] opacity-90 lg:block"
      >
        <defs>
          <linearGradient id="ptPillBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="ptPillGreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>
        {/* Soft glass blister card */}
        <g transform="rotate(-14 140 135)">
          <rect x="78" y="42" width="118" height="148" rx="22" fill="#ffffff" fillOpacity="0.85" stroke="#c7dffa" strokeWidth="1.8" />
          <circle cx="114" cy="84" r="14" fill="url(#ptPillBlue)" fillOpacity="0.85" />
          <circle cx="160" cy="84" r="14" fill="url(#ptPillGreen)" fillOpacity="0.85" />
          <circle cx="114" cy="124" r="14" fill="url(#ptPillGreen)" fillOpacity="0.85" />
          <circle cx="160" cy="124" r="14" fill="url(#ptPillBlue)" fillOpacity="0.85" />
          <rect x="98" y="154" width="78" height="14" rx="7" fill="#dcecff" />
        </g>
        {/* Glossy 3D round verification check orb */}
        <circle cx="96" cy="198" r="24" fill="#ffffff" stroke="#bbf7d0" strokeWidth="2.5" />
        <circle cx="96" cy="198" r="17" fill="url(#ptPillGreen)" />
        <path d="M89.5 198.5 L94 203 L103 193.5" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Center soft white spotlight so heading & 3D cards pop with crisp readability */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_72%_at_50%_50%,rgba(255,255,255,0.88)_0%,rgba(255,255,255,0.45)_62%,transparent_100%)]" />
    </div>
  );
}

function PricingSectionBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Rich sky-blue medical gradient canvas + layered sweeping royal-blue bottom waves matching reference */}
      <svg viewBox="0 0 1440 820" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="prBgBase" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#eff6ff" />
            <stop offset="50%" stopColor="#f7fbff" />
            <stop offset="100%" stopColor="#e6f1ff" />
          </linearGradient>
          <linearGradient id="prTopLeftSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c5dfff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#eff6ff" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="prTopRightSky" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cce4ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#eff6ff" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="prRoyalWave1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1d75db" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#93c5fd" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0b3888" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="prRoyalWave2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#dbeafe" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#1d75db" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        <rect width="1440" height="820" fill="url(#prBgBase)" />

        {/* Soft upper sky swooshes */}
        <path d="M0,0 L520,0 C360,145 195,180 0,310 Z" fill="url(#prTopLeftSky)" />
        <path d="M980,0 L1440,0 L1440,320 C1270,190 1120,125 980,0 Z" fill="url(#prTopRightSky)" />

        {/* Layered sweeping royal-blue bottom ribbons matching reference */}
        <path
          d="M0,590 C220,695 450,750 740,730 C1020,710 1230,610 1440,545 L1440,820 L0,820 Z"
          fill="url(#prRoyalWave2)"
        />
        <path
          d="M0,665 C280,745 550,775 840,745 C1100,718 1290,655 1440,595 L1440,820 L0,820 Z"
          fill="url(#prRoyalWave1)"
        />
        <path
          d="M0,745 C360,790 760,700 1130,755 C1285,778 1380,752 1440,732 L1440,820 L0,820 Z"
          fill="#ffffff"
          fillOpacity="0.82"
        />
      </svg>

      {/* Subtle molecular hex lattice top-left & bottom-right */}
      <svg width="180" height="140" viewBox="0 0 180 140" className="absolute top-6 left-4 hidden text-[#8dbcf5]/30 lg:block" fill="none" stroke="currentColor" strokeWidth="1.2">
        <polygon points="40,12 62,24 62,48 40,60 18,48 18,24" />
        <polygon points="84,12 106,24 106,48 84,60 62,48 62,24" />
        <polygon points="62,48 84,60 84,84 62,96 40,84 40,60" />
        <polygon points="106,48 128,60 128,84 106,96 84,84 84,60" />
      </svg>
      <svg width="180" height="140" viewBox="0 0 180 140" className="absolute right-4 bottom-24 hidden text-[#8dbcf5]/35 lg:block" fill="none" stroke="currentColor" strokeWidth="1.2">
        <polygon points="40,12 62,24 62,48 40,60 18,48 18,24" />
        <polygon points="84,12 106,24 106,48 84,60 62,48 62,24" />
        <polygon points="62,48 84,60 84,84 62,96 40,84 40,60" />
        <polygon points="106,48 128,60 128,84 106,96 84,84 84,60" />
      </svg>

      {/* Architectural dot grids */}
      <svg width="84" height="56" viewBox="0 0 84 56" className="absolute top-12 right-12 hidden h-12 w-[78px] text-[#8dbcf5]/55 lg:block">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <circle key={`tr-${row}-${col}`} cx={8 + col * 14} cy={8 + row * 14} r="2.2" fill="currentColor" />
          )),
        )}
      </svg>
      <svg width="84" height="56" viewBox="0 0 84 56" className="absolute top-[52%] left-12 hidden h-12 w-[78px] text-[#9ec4f6]/55 lg:block">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <circle key={`ml-${row}-${col}`} cx={8 + col * 14} cy={8 + row * 14} r="2.2" fill="currentColor" />
          )),
        )}
      </svg>

      {/* Left-edge 3D glossy blue & white capsules */}
      <svg
        width="130"
        height="90"
        viewBox="0 0 140 90"
        className="absolute top-[28%] left-3 hidden w-28 -rotate-[32deg] drop-shadow-[0_14px_22px_rgba(13,60,145,0.24)] lg:block"
      >
        <defs>
          <linearGradient id="prCapBlue1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="55%" stopColor="#1d75db" />
            <stop offset="100%" stopColor="#0b3888" />
          </linearGradient>
          <linearGradient id="prCapWhite1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dbeafe" />
          </linearGradient>
        </defs>
        <rect x="14" y="22" width="112" height="44" rx="22" fill="url(#prCapWhite1)" stroke="#bfd8fb" strokeWidth="1.5" />
        <path d="M36 22h34v44H36a22 22 0 0 1 0-44z" fill="url(#prCapBlue1)" />
        <ellipse cx="48" cy="33" rx="18" ry="4.5" fill="#ffffff" opacity="0.45" />
        <ellipse cx="92" cy="33" rx="16" ry="3.5" fill="#ffffff" opacity="0.85" />
      </svg>
      <svg
        width="96"
        height="64"
        viewBox="0 0 140 90"
        className="absolute top-[39%] -left-3 hidden w-24 rotate-[24deg] opacity-90 drop-shadow-[0_10px_18px_rgba(13,60,145,0.18)] lg:block"
      >
        <rect x="14" y="22" width="112" height="44" rx="22" fill="url(#prCapWhite1)" stroke="#bfd8fb" strokeWidth="1.5" />
        <path d="M70 22h34a22 22 0 0 1 0 44H70z" fill="url(#prCapBlue1)" />
        <ellipse cx="92" cy="33" rx="16" ry="4" fill="#ffffff" opacity="0.4" />
      </svg>

      {/* Right-edge 3D glossy Medical Shield + white cross & mini capsule */}
      <svg
        width="160"
        height="175"
        viewBox="0 0 160 175"
        className="absolute top-[29%] right-2 hidden w-36 drop-shadow-[0_18px_28px_rgba(13,60,145,0.24)] xl:block"
      >
        <defs>
          <linearGradient id="prShieldRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#bfdbfe" />
          </linearGradient>
          <linearGradient id="prShieldFace" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="52%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0d3c91" />
          </linearGradient>
        </defs>
        <path
          d="M80 12 L134 32 V78 C134 114 110 140 80 154 C50 140 26 114 26 78 V32 Z"
          fill="url(#prShieldRim)"
        />
        <path
          d="M80 20 L126 37 V77 C126 109 105 132 80 144 C55 132 34 109 34 77 V37 Z"
          fill="url(#prShieldFace)"
        />
        {/* Crisp white medical cross */}
        <rect x="71" y="52" width="18" height="48" rx="4" fill="#ffffff" />
        <rect x="56" y="67" width="48" height="18" rx="4" fill="#ffffff" />
        {/* Glossy capsule tucked beside bottom-right */}
        <g transform="translate(82 118) rotate(-25)">
          <rect x="0" y="0" width="56" height="24" rx="12" fill="#ffffff" stroke="#bfd8fb" strokeWidth="1.2" />
          <path d="M12 0h16v24H12a12 12 0 0 1 0-24z" fill="url(#prShieldFace)" />
          <ellipse cx="18" cy="6" rx="8" ry="2.2" fill="#ffffff" opacity="0.45" />
        </g>
      </svg>

      {/* Center soft white spotlight so Offer banner & 01/02 cards pop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_74%_70%_at_50%_46%,rgba(255,255,255,0.88)_0%,rgba(255,255,255,0.42)_64%,transparent_100%)]" />
    </div>
  );
}

function SearchPin3D() {
  return (
    <svg width="120" height="96" viewBox="0 0 120 96" className="h-24 w-[120px] drop-shadow-[0_10px_18px_rgba(13,71,161,0.16)]" aria-hidden="true">
      <defs>
        <linearGradient id="ppMapBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dceaff" />
        </linearGradient>
        <linearGradient id="ppBlueGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#0d47a1" />
        </linearGradient>
        <linearGradient id="ppGreenPin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      {/* Frosted glass map card */}
      <rect x="14" y="16" width="84" height="62" rx="14" fill="url(#ppMapBg)" stroke="#bfd8fb" strokeWidth="1.5" />
      <path d="M22 38 H88 M44 22 V70 M68 22 V70" stroke="#c9defa" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="24" y="25" width="14" height="8" rx="3" fill="#e8f1ff" />
      <rect x="50" y="45" width="12" height="16" rx="3" fill="#e2f7ea" />
      {/* 3D Green Verified Pin */}
      <path
        d="M54 14 C44.6 14 37 21.4 37 30.8 C37 42.5 54 57 54 57 C54 57 71 42.5 71 30.8 C71 21.4 63.4 14 54 14 Z"
        fill="url(#ppGreenPin)"
      />
      <circle cx="54" cy="30" r="7.5" fill="#ffffff" />
      <path d="M50.5 30.2 L53 32.7 L58 27.6" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* 3D Cobalt Magnifier */}
      <circle cx="77" cy="54" r="14" fill="#ffffff" fillOpacity="0.92" stroke="url(#ppBlueGlass)" strokeWidth="4.5" />
      <path d="M71 49 A7 7 0 0 1 80 46" fill="none" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
      <path d="M87 64 L98 75" stroke="url(#ppBlueGlass)" strokeWidth="6" strokeLinecap="round" />
      <path d="M87 64 L98 75" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
    </svg>
  );
}

function Feature({
  num,
  graphic,
  title,
  text,
  pill,
  tone,
  href,
  isLast,
}: {
  num: string;
  graphic: ReactNode;
  title: string;
  text: string;
  pill: string;
  tone: "blue" | "green";
  href?: string;
  isLast?: boolean;
}) {
  const isGreen = tone === "green";
  const badgeCls = isLast
    ? "bg-[#16a34a] bg-linear-to-b from-[#22c55e] to-[#15803d] shadow-[0_8px_18px_-4px_rgba(22,163,74,0.45)]"
    : "bg-[#0d3c91] bg-linear-to-b from-[#1d75db] to-[#0b3888] shadow-[0_8px_18px_-4px_rgba(13,60,145,0.45)]";
  const footerCls = isGreen
    ? "border-[#d2f4de] bg-[#ecfbf1] text-[#15803d]"
    : "border-[#dceaff] bg-[#eef5ff] text-[#0d47a1]";

  const cardCls =
    "group relative flex h-full flex-col rounded-3xl border border-white/95 bg-white/95 text-center shadow-[0_20px_50px_-24px_rgba(13,59,122,0.22)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:shadow-[0_28px_60px_-24px_rgba(13,59,122,0.28)]";

  const body = (
    <>
      <span
        className={`absolute -top-5 left-1/2 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full text-sm font-extrabold text-white ring-4 ring-white ${badgeCls}`}
      >
        {num}
      </span>
      <div className="flex h-28 items-center justify-center px-4 pt-8">
        {graphic}
      </div>
      <div className="flex-1 px-5 pt-3 pb-5">
        <h3 className="text-[17px] font-extrabold tracking-tight text-[#091c47] transition group-hover:text-[#0d47a1]">
          {title}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#465a78]">{text}</p>
      </div>
      <div className={`flex items-center justify-center gap-1.5 rounded-b-3xl border-t px-4 py-2.5 text-xs font-bold ${footerCls}`}>
        <CheckCircle2 className="size-3.5 shrink-0" />
        <span>{pill}</span>
        {href && <ArrowRight className="size-3.5 shrink-0 transition group-hover:translate-x-0.5" />}
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={cardCls}>{body}</Link>
  ) : (
    <div className={cardCls}>{body}</div>
  );
}

function Audience({
  Icon,
  tone,
  title,
  text,
}: {
  Icon: typeof Store;
  tone: "blue" | "green";
  title: string;
  text: string;
}) {
  const iconWrapCls =
    tone === "green"
      ? "bg-[#16a34a] bg-linear-to-br from-[#22c55e] to-[#15803d] text-white shadow-[0_10px_20px_-8px_rgba(22,163,74,0.65)] ring-4 ring-[#e6f7ec]"
      : "bg-[#0d3c91] bg-linear-to-br from-[#1d75db] to-[#0b3888] text-white shadow-[0_10px_20px_-8px_rgba(13,60,145,0.65)] ring-4 ring-[#eef5ff]";
  return (
    <div className="relative flex gap-4 overflow-hidden rounded-3xl border border-white/95 bg-white/92 p-6 shadow-[0_18px_42px_-24px_rgba(13,59,122,0.18)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#ccebd6] hover:shadow-[0_24px_52px_-24px_rgba(13,59,122,0.24)]">
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${iconWrapCls}`}>
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="text-[15.5px] font-extrabold tracking-tight text-[#091c47]">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#465a78]">{text}</p>
      </div>
    </div>
  );
}
