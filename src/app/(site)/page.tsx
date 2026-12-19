import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, BadgeCheck, Building2, Check, CheckCircle2, ClipboardCheck, Clock, Globe, MapPin,
  MessageSquareWarning, QrCode, Search, ShieldCheck, Smartphone, Store,
} from "lucide-react";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { listStores, platformStats } from "@/lib/stores";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { CtaBand, DISCLOSURES, SectionHeading, StepsStrip, TrustRow } from "@/components/pp/marketing";
import { HeroReelPhone } from "@/components/pp/hero-reel-phone";
import { MedicineSearchBar } from "@/components/pp/medicine-search-bar";
import { StoreCard } from "@/components/pp/store-card";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/");
}

const QUICK_MEDICINES = ["Paracetamol", "Azithromycin", "Pantoprazole", "Metformin"];

export default async function HomePage() {
  const [lang, stats, featured] = await Promise.all([
    getLang(),
    platformStats(),
    listStores({ page: 1 }),
  ]);
  const hi = lang === "hi";
  const livePreview = featured.stores.slice(0, 3);
  const yearlyIncGst = Math.round(BRAND.priceYearly * (1 + BRAND.gstRate));
  const disclosures = hi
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

        <div className="container-pp relative grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.1fr_1fr] lg:pt-14 lg:pb-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#0b2351] shadow-xs backdrop-blur">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#1e9e49] text-white">
                <Check className="size-2.5 stroke-[3]" />
              </span>
              {hi
                ? "भारतीय मेडिकल स्टोर्स के लिए निर्मित · FSDA-अनुरूप जानकारी"
                : "Built for Indian Medical Stores · FSDA-ready disclosures"}
            </span>

            <h1 className="mt-6 text-4xl leading-[1.06] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-5xl lg:text-[3.4rem]">
              {hi ? (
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

            <p className="mt-5 text-lg font-bold text-[#0f295c]">{BRAND.taglineHi}</p>
            <p className="mt-2.5 max-w-xl text-base leading-relaxed text-[#465a78] sm:text-[17px]">
              {hi
                ? "ड्रग लाइसेंस, पंजीकृत फार्मासिस्ट, साप्ताहिक दवाई स्टॉक व कीमतें, और काउंटर QR पोस्टर — सब कुछ आपकी दुकान के अपने भरोसेमंद वेबपेज पर।"
                : "Drug licence, registered pharmacist, weekly medicine stock & prices, and a counter QR poster — all on your store's own trusted webpage."}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-10px_rgba(13,60,145,0.65)] hover:brightness-105"
              >
                <Store /> {hi ? "मेरी दुकान की वेबसाइट बनाएं" : "Make my store website"} <ArrowRight />
              </Link>
              <Link href="/stores" className="btn btn-lg border border-slate-200/90 bg-white/95 text-[#0b2351] shadow-xs hover:border-brand hover:bg-white">
                {hi ? "मेडिकल स्टोर खोजें" : "Find a medical store"} <ArrowRight />
              </Link>
            </div>

            <div className="mt-8"><TrustRow lang={lang} /></div>
          </div>

          <div className="relative">
            <HeroReelPhone />
            <p
              aria-hidden="true"
              className="pointer-events-none mt-2 hidden text-right font-serif text-base font-bold italic tracking-tight text-[#0d3b7a]/85 lg:block"
            >
              Smart Pharmacy.
              <br />
              Healthier India.
            </p>
          </div>
        </div>

        {/* Elevated Medicine Search Dock */}
        <div className="container-pp relative pb-12">
          <div className="rounded-3xl border border-[#d7e6fb] bg-white/95 p-5 shadow-[0_24px_60px_-24px_rgba(13,59,122,0.26)] ring-4 ring-white/55 backdrop-blur-md sm:p-7">
            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex items-start gap-3.5">
                <span className="hidden size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e6f7ec] text-[#1e9e49] sm:flex">
                  <Search className="size-5" />
                </span>
                <div>
                  <p className="text-base font-extrabold tracking-tight text-[#091c47] sm:text-lg">
                    {hi ? "कोई दवाई खोज रहे हैं?" : "Looking for a medicine?"}
                  </p>
                  <p className="mt-0.5 text-sm text-[#465a78]">
                    {hi
                      ? "अपने नज़दीकी लाइसेंस प्राप्त मेडिकल स्टोर्स पर इस सप्ताह की कीमतें तुलना करें।"
                      : "Compare this week's declared prices at licensed medical stores near you."}
                  </p>
                </div>
              </div>
              <MedicineSearchBar lang={lang} />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#e5eef9] pt-4 text-xs">
              <span className="font-bold text-[#465a78]">{hi ? "लोकप्रिय खोजें:" : "Popular searches:"}</span>
              {QUICK_MEDICINES.map((med) => (
                <Link
                  key={med}
                  href={`/search?q=${encodeURIComponent(med)}`}
                  className="rounded-full border border-[#d6e4f7] bg-[#f4f8ff] px-3.5 py-1.5 font-semibold text-[#0d3b7a] transition hover:border-[#1772d4]/40 hover:bg-[#e6f1fe]"
                >
                  {med}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Metrics Strip */}
      <section className="border-b border-[#e2ecf8] bg-[#f8fbff] py-8">
        <div className="container-pp grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat Icon={Store} value={stats.stores.toLocaleString("en-IN")} label={hi ? "पंजीकृत दुकानें" : "Stores listed"} tone="blue" />
          <Stat Icon={MapPin} value={stats.districts.toLocaleString("en-IN")} label={hi ? "कवर किए गए ज़िले" : "Districts covered"} tone="green" />
          <Stat Icon={Clock} value={stats.fresh.toLocaleString("en-IN")} label={hi ? "इस सप्ताह अपडेटेड" : "Updated this week"} tone="green" />
          <Stat Icon={Globe} value={hi ? "10 मिनट" : "10 min"} label={hi ? "औसत सेटअप समय" : "Average setup time"} tone="blue" />
        </div>
      </section>

      {/* Live Featured Stores */}
      {livePreview.length > 0 && (
        <section className="container-pp py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow={hi ? "लाइव स्टोरफ्रंट" : "Live storefronts"}
              title={hi ? "असली मेडिकल स्टोर वेबसाइटें देखें" : "See real medical store websites"}
              text={hi ? "हर दुकान को सत्यापित प्रोफ़ाइल, खोजने योग्य दवा कीमतें और डाउनलोड करने योग्य काउंटर QR मिलता है।" : "Every store gets a verified profile, searchable medicine prices, and a downloadable counter QR."}
            />
            <Link href="/stores" className="btn border border-[#d6e4f7] bg-white text-[#0b2351] shadow-xs hover:border-brand hover:bg-[#f4f8ff] shrink-0">
              {hi ? `सभी ${stats.stores} दुकानें देखें` : `Browse all ${stats.stores} stores`} <ArrowRight />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {livePreview.map((s) => (
              <StoreCard key={s.id} store={s} lang={lang} />
            ))}
          </div>
        </section>
      )}

      {/* Steps */}
      <section className="relative overflow-hidden border-y border-[#e2ecf8] bg-linear-to-b from-[#f3f8ff] via-[#f8fbff] to-white py-20">
        <div className="pointer-events-none absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(23,114,212,0.08),transparent)]" />
        <div className="container-pp relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white px-3.5 py-1 text-xs font-bold tracking-[0.12em] text-[#0d3c91] uppercase shadow-xs">
              <span className="size-1.5 rounded-full bg-[#1e9e49]" />
              {hi ? "4 आसान स्टेप" : "4 simple steps"}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl">
              {hi ? (
                <>
                  लॉगिन से लाइव वेबसाइट तक,{" "}
                  <span className="text-[#1772d4]">लगभग 10 </span>
                  <span className="text-[#1e9e49]">मिनट में</span>
                </>
              ) : (
                <>
                  From login to live website,{" "}
                  <span className="text-[#1772d4]">in about 10 </span>
                  <span className="text-[#1e9e49]">minutes</span>
                </>
              )}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465a78] sm:text-lg">
              {hi
                ? "व्यस्त दुकान मालिकों के लिए बनाया गया। अगर आप WhatsApp चला सकते हैं, तो अपनी दुकान भी पब्लिश कर सकते हैं।"
                : "Built for busy store owners. If you can use WhatsApp, you can publish your store."}
            </p>
          </div>
          <div className="mt-12"><StepsStrip lang={lang} /></div>
          <div className="mt-12 text-center">
            <Link href="/login" className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_14px_32px_-12px_rgba(13,60,145,0.65)] hover:brightness-105">
              {hi ? "अभी शुरू करें, यह मुफ़्त है" : "Start now, it's free"} <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Disclosure checklist */}
      <section className="relative overflow-hidden py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-0 h-96 w-96 -translate-y-1/2 rounded-full bg-[#e8f1ff]/70 blur-3xl"
        />
        <div className="container-pp relative grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-[#f4f8ff] px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0d3c91] uppercase">
              <span className="size-1.5 rounded-full bg-[#1e9e49]" />
              {hi ? "आपकी वेबसाइट क्या दिखाती है" : "What your website shows"}
            </span>
            <h2 className="mt-4 text-3xl leading-[1.14] font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-4xl">
              {hi ? (
                <>
                  मरीज़ और इंस्पेक्टर जो भी देखते हैं,{" "}
                  <span className="text-[#1772d4]">साफ़ और व्यवस्थित</span>
                </>
              ) : (
                <>
                  Everything patients &amp; inspectors look for,{" "}
                  <span className="text-[#1772d4]">clearly structured</span>
                </>
              )}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#465a78] sm:text-[17px]">
              {hi
                ? "अपना लाइसेंस और फार्मासिस्ट विवरण एक बार दर्ज करें। हर साप्ताहिक स्टॉक अपलोड अपनी सटीक तारीख़ के साथ सेव होता है।"
                : "Enter your licence and pharmacist details once. Every weekly stock upload is saved with its exact date so you always have a clean public record."}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/for-store-owners"
                className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.6)] hover:brightness-105"
              >
                {hi ? "सब कुछ देखें जो आपको मिलता है" : "See everything you get"} <ArrowRight />
              </Link>
              <Link
                href="/help/store-setup"
                className="btn btn-lg border border-[#dce8f7] bg-white text-[#091c47] shadow-xs hover:border-[#1772d4] hover:text-[#0d3c91]"
              >
                {hi ? "सेटअप गाइड पढ़ें" : "Read setup guide"}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-[#dce8f7] bg-white shadow-[0_24px_60px_-28px_rgba(13,59,122,0.2)]">
              <div className="h-1 w-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
              <div className="flex items-center justify-between border-b border-[#eaf1fa] bg-[#f8fbff] px-6 py-4">
                <span className="flex items-center gap-2.5 text-sm font-extrabold text-[#091c47]">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#e6f7ec] text-[#1e9e49]">
                    <ShieldCheck className="size-4" />
                  </span>
                  {hi ? "स्टोर पारदर्शिता चेकलिस्ट" : "Store Transparency Checklist"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e6f7ec] px-3 py-1 text-xs font-bold text-[#1e8842]">
                  <span className="size-1.5 rounded-full bg-[#1e9e49]" />
                  {hi ? "6/6 शामिल" : "6/6 Included"}
                </span>
              </div>
              <ul className="divide-y divide-[#edf3fb]">
                {disclosures.map((d, i) => (
                  <li
                    key={d}
                    className="group flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-[#f7faff]"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-xs font-extrabold text-[#0d3c91] ring-1 ring-[#dce8f7] transition group-hover:bg-[#0d3c91] group-hover:text-white group-hover:ring-[#0d3c91]">
                        {i + 1}
                      </span>
                      <span className="pt-0.5 text-sm font-semibold text-[#091c47] sm:text-[15px]">{d}</span>
                    </div>
                    <CheckCircle2 className="size-4 shrink-0 text-[#1e9e49]/75 transition group-hover:text-[#1e9e49]" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* For the public */}
      <section className="relative overflow-hidden border-y border-[#e2ecf8] bg-[#f7faff] bg-linear-to-b from-[#f5f9ff] via-[#f8fbff] to-white py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-[#e3efff]/70 blur-3xl"
        />
        <div className="container-pp relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0d3c91] uppercase shadow-2xs">
              <span className="size-1.5 rounded-full bg-[#1e9e49]" />
              {hi ? "मरीज़ों व परिवारों के लिए" : "For patients & families"}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-4xl">
              {hi ? (
                <>खरीदने से पहले <span className="text-[#1772d4]">जाँचें</span></>
              ) : (
                <>Check before you <span className="text-[#1772d4]">buy</span></>
              )}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465a78] sm:text-lg">
              {hi ? "कोई लॉगिन नहीं, कोई ऐप नहीं, कोई शुल्क नहीं।" : "No login, no app, no charge."}
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Feature Icon={Search} title={hi ? "लाइसेंस प्राप्त स्टोर खोजें" : "Find a licensed store"} text={hi ? "ज़िले, पिन कोड, प्रकार या 24 घंटे खुले स्टोर्स से फ़िल्टर करें।" : "Filter by district, PIN code, type, or stores open 24 hours."} href="/stores" />
            <Feature Icon={BadgeCheck} title={hi ? "लाइसेंस देखें" : "See the licence"} text={hi ? "ड्रग लाइसेंस नंबर, वैधता और ड्यूटी पर मौजूद फार्मासिस्ट देखें।" : "Drug licence number, validity and the pharmacist on duty."} href="/stores" />
            <Feature Icon={QrCode} title={hi ? "काउंटर पर स्कैन करें" : "Scan at the counter"} text={hi ? "QR कोड स्कैन करते ही इस सप्ताह की कीमतों वाला स्टोर पेज खुलता है।" : "The QR code opens the store's page with this week's prices."} />
            <Feature Icon={MessageSquareWarning} title={hi ? "शिकायत दर्ज करें" : "Raise a complaint"} text={hi ? "सीधे स्टोर के पेज से अपनी प्रतिक्रिया या शिकायत भेजें।" : "Send feedback to the store directly from its page."} />
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <Audience Icon={Store} title={hi ? "रिटेल मेडिकल स्टोर" : "Retail medical stores"} text={hi ? "बिना किसी को रखे तैयार वेबसाइट, अपना सबडोमेन और काउंटर QR।" : "A ready website, own subdomain and counter QR, without hiring anyone."} />
            <Audience Icon={Building2} title={hi ? "हॉस्पिटल फ़ार्मेसी" : "Hospital pharmacies"} text={hi ? "निर्माता, ब्रांड, जेनेरिक नाम और कीमतें एक साफ़ तालिका में।" : "Manufacturer, brand, generic name and pricing in one clean table."} />
            <Audience Icon={ClipboardCheck} title={hi ? "चेन व होलसेलर" : "Chains & wholesalers"} text={hi ? "हर आउटलेट अपने पेज पर, Excel/CSV से आसानी से अपडेट।" : "Every outlet on its own page, updated effortlessly from Excel/CSV."} />
          </div>
        </div>
      </section>

      {/* Luxury Pricing Teaser */}
      <section className="relative overflow-hidden py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8f2ff]/65 blur-3xl"
        />
        <div className="container-pp relative">
          <div className="overflow-hidden rounded-3xl border border-[#dce8f7] bg-white shadow-[0_24px_64px_-30px_rgba(13,59,122,0.2)]">
            <div className="h-1 w-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
            <div className="grid lg:grid-cols-[1.25fr_1fr]">
              <div className="p-8 sm:p-11">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-[#f4f8ff] px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0d3c91] uppercase">
                  <span className="size-1.5 rounded-full bg-[#1e9e49]" />
                  {hi ? "सरल, ईमानदार कीमतें" : "Simple, honest pricing"}
                </span>
                <h2 className="mt-4 text-3xl leading-[1.14] font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-4xl">
                  {hi ? (
                    <>पूरी स्टोर वेबसाइट लगभग <span className="text-[#1772d4]">₹{Math.round(BRAND.priceYearly / 12)} प्रति माह</span> में</>
                  ) : (
                    <>About <span className="text-[#1772d4]">₹{Math.round(BRAND.priceYearly / 12)} a month</span> for a complete store website</>
                  )}
                </h2>
                <p className="mt-3.5 max-w-lg text-base leading-relaxed text-[#465a78]">
                  {hi
                    ? `${BRAND.trialDays} दिनों तक मुफ़्त शुरू करें — किसी कार्ड की ज़रूरत नहीं। ट्रायल के बाद केवल ₹${BRAND.priceYearly} + GST प्रति वर्ष में सब कुछ जारी रखें।`
                    : `Start free for ${BRAND.trialDays} days — no card required. After the trial, keep everything running for just ₹${BRAND.priceYearly} + GST per year.`}
                </p>
                <ul className="mt-6 grid gap-2.5 text-sm font-semibold text-[#091c47] sm:grid-cols-2">
                  {(hi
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
                  ).map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl border border-[#eaf1fa] bg-[#f9fbff] px-3.5 py-2.5"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e6f7ec] text-[#1e9e49]">
                        <CheckCircle2 className="size-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/login"
                    className="btn btn-lg bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.6)] hover:brightness-105"
                  >
                    {hi ? "आज ही शुरू करें" : "Get started today"}
                  </Link>
                  <Link
                    href="/plans"
                    className="btn btn-lg border border-[#dce8f7] bg-white text-[#091c47] shadow-xs hover:border-[#1772d4] hover:text-[#0d3c91]"
                  >
                    {hi ? "पूरे प्लान देखें" : "See full plans"} <ArrowRight />
                  </Link>
                </div>
              </div>

              <div className="relative flex flex-col justify-center overflow-hidden border-t border-[#e5eef9] bg-[#f4f8ff] bg-linear-to-br from-[#f6faff] via-[#eef5ff] to-[#ebf8f0] p-8 sm:p-10 lg:border-t-0 lg:border-l">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-[#dbeafe]/75 blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -left-12 size-44 rounded-full bg-[#dcfce7]/75 blur-2xl"
                />
                <div className="relative rounded-2xl border border-[#dce8f7] bg-white p-7 text-center shadow-[0_18px_44px_-24px_rgba(13,59,122,0.18)]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e6f7ec] px-3.5 py-1 text-xs font-bold tracking-wider text-[#1e8842] uppercase">
                    <span className="size-1.5 animate-pulse rounded-full bg-[#1e9e49]" />
                    {hi ? "तुरंत सेटअप और कॉल सपोर्ट" : "Instant setup & call support"}
                  </span>
                  <p className="mt-4 text-5xl font-extrabold tracking-tight text-[#091c47] tabular-nums">
                    ₹0
                  </p>
                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#e6eef8]" />
                    <span className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">
                      {hi ? "उसके बाद, वार्षिक प्लान" : "Then, annual plan"}
                    </span>
                    <div className="h-px flex-1 bg-[#e6eef8]" />
                  </div>
                  <p className="text-4xl font-extrabold tracking-tight text-[#0d3c91] tabular-nums">
                    ₹{yearlyIncGst}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#4b607e]">
                    {hi ? `₹${BRAND.priceYearly} + 18% GST · वार्षिक बिलिंग` : `₹${BRAND.priceYearly} + 18% GST · billed yearly`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-pp">
        <div className="flex flex-col items-start gap-3.5 rounded-2xl border border-[#dce8f7] bg-[#f7faff] px-5 py-4 shadow-[0_8px_24px_-20px_rgba(13,59,122,0.12)] sm:flex-row sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0d3c91] ring-1 ring-[#dce8f7]">
            <Smartphone className="size-5" />
          </span>
          <p className="text-sm leading-relaxed text-[#465a78]">
            {hi ? (
              <>
                <strong className="font-bold text-[#091c47]">{BRAND.nameHi} मेडिकल स्टोर्स के लिए सॉफ्टवेयर है।</strong> हम ऑनलाइन दवाइयाँ नहीं बेचते हैं और न ही हम कोई सरकारी विभाग हैं।
              </>
            ) : (
              <>
                <strong className="font-bold text-[#091c47]">{BRAND.name} is software for medical stores.</strong> We do not sell medicines online and we are not a government department.
              </>
            )}
          </p>
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

function Stat({ Icon, value, label, tone = "blue" }: { Icon: typeof Store; value: string; label: string; tone?: "blue" | "green" }) {
  const iconCls = tone === "green"
    ? "bg-[#e6f7ec] text-[#1e9e49]"
    : "bg-[#eaf2ff] text-[#0d3c91]";
  return (
    <div className="card-pp flex items-center gap-3.5 border-[#dce8f7] px-4 py-4.5 sm:px-5">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${iconCls}`}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-extrabold tracking-tight text-[#091c47] tabular-nums sm:text-3xl">{value}</p>
        <p className="truncate text-xs font-semibold text-[#465a78] sm:text-sm">{label}</p>
      </div>
    </div>
  );
}

function Feature({ Icon, title, text, href }: { Icon: typeof Search; title: string; text: string; href?: string }) {
  const cardCls =
    "group relative flex flex-col overflow-hidden rounded-2xl border border-[#dce8f7] bg-white p-6 shadow-[0_12px_32px_-22px_rgba(13,59,122,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-[#b9d4f5] hover:shadow-[0_20px_44px_-22px_rgba(13,59,122,0.22)]";
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#0d3c91] ring-1 ring-[#dce8f7] transition group-hover:bg-[#0d3c91] group-hover:text-white group-hover:ring-[#0d3c91]">
          <Icon className="size-5" />
        </span>
        {href && (
          <ArrowRight className="size-4 text-[#1772d4] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
        )}
      </div>
      <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#091c47]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#465a78]">{text}</p>
    </>
  );
  return href ? (
    <Link href={href} className={cardCls}>{body}</Link>
  ) : (
    <div className={cardCls}>{body}</div>
  );
}

function Audience({ Icon, title, text }: { Icon: typeof Search; title: string; text: string }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-[#dce8f7] bg-white p-6 shadow-[0_10px_28px_-20px_rgba(13,59,122,0.14)] transition hover:border-[#ccebd6]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e6f7ec] text-[#1e9e49] ring-1 ring-[#ccebd6]">
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="text-[15px] font-extrabold tracking-tight text-[#091c47]">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-[#465a78]">{text}</p>
      </div>
    </div>
  );
}
