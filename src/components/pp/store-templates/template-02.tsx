import Link from "next/link";
import {
  ArrowRight, BadgeCheck, CalendarClock, Clock, Eye, FileBadge, MapPin, MessageCircle, Navigation, Phone, Pill, Printer, ShieldCheck, Stethoscope, TriangleAlert, UserRound,
} from "lucide-react";
import { BRAND, displayUrl, formatDate, formatTime, SITE_URL } from "@/lib/brand";
import { pickLang } from "@/lib/i18n";
import { DAYS } from "@/lib/setup";
import { LogoMark } from "@/components/pp/logo";
import { ComplaintForm } from "@/components/pp/complaint-form";
import { Template02Catalog } from "./template-02-catalog";
import type { StoreTemplateProps } from "./types";

/**
 * Template 02 – Premium Modern Pharmacy Storefront.
 * International minimalist healthcare e-commerce layout strictly styled with
 * Primary (#087E83) & Secondary (#123B46), generous whitespace, crisp typography,
 * interactive Cards/Table Medicine Catalogue, and full statutory compliance disclosures.
 */
const DAY_LABELS = [
  { en: "Monday", hi: "सोमवार", mr: "सोमवार" },
  { en: "Tuesday", hi: "मंगलवार", mr: "मंगळवार" },
  { en: "Wednesday", hi: "बुधवार", mr: "बुधवार" },
  { en: "Thursday", hi: "गुरुवार", mr: "गुरुवार" },
  { en: "Friday", hi: "शुक्रवार", mr: "शुक्रवार" },
  { en: "Saturday", hi: "शनिवार", mr: "शनिवार" },
  { en: "Sunday", hi: "रविवार", mr: "रविवार" },
];

export function Template02View({
  store, preview, lang, visibleCols, colOrder, licences, hours, logo, photo, showcasePhoto, heroBg, status, stock, fresh, qr, mapUrl, batches, medicines,
}: StoreTemplateProps) {
  const words = store.name.trim().split(/\s+/).filter(Boolean);
  const lead = words.length > 1 ? words.slice(0, -1).join(" ") : store.name;
  const tail = words.length > 1 ? words[words.length - 1] : null;
  const fullAddress = `${store.address}, ${store.district}, ${store.state} ${store.pincode}`;
  const statusText = status.open
    ? store.open_24h === 1
      ? pickLang(lang, { en: "Open 24 hours", hi: "24 घंटे खुला", mr: "24 तास सुरू" })
      : pickLang(lang, { en: "Open now", hi: "अभी खुला है", mr: "सध्या सुरू" })
    : pickLang(lang, { en: "Closed now", hi: "अभी बंद है", mr: "सध्या बंद" });

  return (
    <div className="flex min-h-screen flex-col bg-[#F6FAFA] text-[#123B46]">
      {preview && (
        <div className="flex items-center justify-center gap-2 bg-[#087E83] py-2 text-center text-xs font-semibold text-white">
          <Eye className="size-4" />{" "}
          {pickLang(lang, {
            en: "Preview: only you can see this page until you publish it.",
            hi: "पूर्वावलोकन: जब तक आप इसे प्रकाशित नहीं करते, केवल आप ही इस पेज को देख सकते हैं।",
            mr: "पूर्वावलोकन: आपण प्रकाशित करेपर्यंत फक्त आपणच हे पान पाहू शकता.",
          })}
        </div>
      )}
      {store.is_sample === 1 && (
        <div className="bg-amber-50 py-2 text-center text-xs font-semibold text-amber-800">
          {pickLang(lang, {
            en: "Sample store for demonstration. Details and licence numbers are not real.",
            hi: "प्रदर्शन के लिए नमूना स्टोर। विवरण और लाइसेंस नंबर वास्तविक नहीं हैं।",
            mr: "प्रात्यक्षिकासाठी नमुना स्टोअर. तपशील आणि परवाना क्रमांक खरे नाहीत.",
          })}
        </div>
      )}

      {/* Top Clinical Trust Bar (#123B46 Secondary) */}
      <div className="bg-[#123B46] text-white">
        <div className="container-pp flex flex-wrap items-center justify-between gap-2 py-2 text-[11px] font-medium">
          <div className="flex items-center gap-2">
            <span className="inline-block size-1.5 rounded-full bg-[#38D4D8]" />
            <span>{pickLang(lang, { en: "Licensed Healthcare Storefront", hi: "लाइसेंस प्राप्त हेल्थकेयर स्टोर", mr: "परवानाधारक हेल्थकेअर स्टोअर" })} · {store.type}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-white/80 sm:inline">{pickLang(lang, { en: "Licence No.", hi: "लाइसेंस नं.", mr: "परवाना क्र." })} {store.licence_20}</span>
            <span className="rounded-full bg-white/12 px-2.5 py-0.5 font-semibold text-[#9BE6E8]">
              {statusText}
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Minimal Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCECED] bg-white/95 backdrop-blur-md">
        <div className="container-pp flex items-center justify-between gap-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DCECED] bg-[#F4FAFA] p-1 sm:size-11">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt={`${store.name} logo`} className="size-full object-contain" />
              ) : (
                <span className="text-base font-extrabold text-[#087E83]">{store.name.charAt(0)}</span>
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-[#123B46] sm:text-base">
                {store.name}
              </p>
              <p className="truncate text-[11px] font-medium text-[#4E6E76]">
                {store.district}, {store.state}
              </p>
            </div>
          </div>

          <nav aria-label="Store sections" className="hidden items-center gap-6 text-xs font-bold text-[#4E6E76] lg:flex">
            <a href="#stock" className="transition hover:text-[#087E83]">{pickLang(lang, { en: "Catalogue", hi: "कैटलॉग", mr: "कॅटलॉग" })}</a>
            <a href="#licence" className="transition hover:text-[#087E83]">{pickLang(lang, { en: "Licences", hi: "लाइसेंस", mr: "परवाने" })}</a>
            <a href="#pharmacist" className="transition hover:text-[#087E83]">{pickLang(lang, { en: "Pharmacist", hi: "फार्मासिस्ट", mr: "फार्मासिस्ट" })}</a>
            <a href="#timing" className="transition hover:text-[#087E83]">{pickLang(lang, { en: "Hours", hi: "समय", mr: "वेळ" })}</a>
            <a href="#complaint" className="transition hover:text-[#087E83]">{pickLang(lang, { en: "Support", hi: "सहायता", mr: "मदत" })}</a>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <a
              href={`tel:${store.phone}`}
              className="btn rounded-full bg-[#087E83] px-4 py-2 text-xs font-bold text-white shadow-[0_10px_24px_-10px_rgba(8,126,131,0.6)] transition hover:-translate-y-0.5 hover:bg-[#06696D]"
            >
              <Phone className="size-3.5" /> {pickLang(lang, { en: "Call store", hi: "कॉल करें", mr: "कॉल करा" })}
            </a>
            {store.whatsapp && (
              <a
                href={`https://wa.me/91${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn rounded-full border border-[#BFE2E4] bg-[#F2FAFA] px-4 py-2 text-xs font-bold text-[#087E83] transition hover:bg-[#E6F4F4]"
              >
                <MessageCircle className="size-3.5" /> WhatsApp
              </a>
            )}
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn rounded-full border border-[#DCECED] bg-white px-4 py-2 text-xs font-bold text-[#123B46] transition hover:border-[#087E83]"
            >
              <Navigation className="size-3.5 text-[#087E83]" /> {pickLang(lang, { en: "Map", hi: "मैप", mr: "नकाशा" })}
            </a>
          </div>

          <a
            href={`tel:${store.phone}`}
            className="btn shrink-0 rounded-full bg-[#087E83] px-3.5 py-2 text-xs font-bold text-white sm:hidden"
          >
            <Phone className="size-3.5" /> {pickLang(lang, { en: "Call", hi: "कॉल", mr: "कॉल" })}
          </a>
        </div>
      </header>

      {/* Clean Minimalist Light-Luxury Hero */}
      <section className="relative overflow-hidden border-b border-[#DCECED] bg-linear-to-b from-white via-[#F6FAFA] to-[#EFF7F7]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroBg || "/images/store-hero-bg.jpg"}
          alt=""
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-22"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#F6FAFA]/90 via-[#F6FAFA]/78 to-[#EFF7F7]/65" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-[30rem] rounded-full bg-[#087E83]/[0.06] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 size-80 rounded-full bg-[#123B46]/[0.05] blur-3xl"
        />

        <div className="container-pp relative py-8 sm:py-12 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.95fr] lg:gap-12">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE2E4] bg-[#E8F6F6] px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#087E83] uppercase">
                  <ShieldCheck className="size-3.5" /> {store.type}
                </span>
                {store.licence_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#123B46] px-3 py-1 text-[11px] font-bold text-white">
                    <BadgeCheck className="size-3.5 text-[#5EEAD4]" /> {pickLang(lang, { en: "Licence Verified", hi: "लाइसेंस सत्यापित", mr: "परवाना सत्यापित" })}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#DCECED] bg-white px-3 py-1 text-[11px] font-bold text-[#4E6E76]">
                    <BadgeCheck className="size-3.5 text-[#087E83]" /> {pickLang(lang, { en: "Check Pending", hi: "जांच लंबित", mr: "तपासणी प्रलंबित" })}
                  </span>
                )}
                {!fresh && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-700 ring-1 ring-red-200">
                    <TriangleAlert className="size-3.5" /> {pickLang(lang, { en: "Stock Overdue", hi: "स्टॉक अपडेट बाकी", mr: "स्टॉक अपडेट बाकी" })}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] text-[#123B46] sm:text-5xl lg:text-[3.35rem]">
                {lead}
                {tail && (
                  <>
                    {" "}
                    <span className="text-[#087E83]">{tail}</span>
                  </>
                )}
              </h1>

              <p className="mt-4 inline-flex w-full items-start gap-2.5 rounded-2xl border border-[#DCECED] bg-white px-4 py-3 text-xs leading-relaxed font-medium text-[#355A64] shadow-[0_8px_24px_-18px_rgba(18,59,70,0.22)] sm:w-auto sm:text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#087E83]" />
                <span>{fullAddress}</span>
              </p>

              <div className="mt-5 hidden flex-wrap items-center gap-3 sm:flex">
                <a
                  href="#stock"
                  className="btn rounded-full bg-[#087E83] px-6 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(8,126,131,0.65)] transition hover:-translate-y-0.5 hover:bg-[#06696D]"
                >
                  {pickLang(lang, { en: "Browse Medicine Catalogue", hi: "दवा सूची देखें", mr: "औषध यादी पहा" })} <ArrowRight className="size-4" />
                </a>
                <a
                  href="#complaint"
                  className="btn rounded-full border border-[#C5DFE1] bg-white px-6 py-3 text-sm font-bold text-[#123B46] transition hover:border-[#087E83] hover:text-[#087E83]"
                >
                  {pickLang(lang, { en: "Medicine Enquiry", hi: "दवा पूछताछ", mr: "औषध चौकशी" })}
                </a>
              </div>

              {/* Mobile 3-Button Action Grid */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:hidden">
                <a
                  href={`tel:${store.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#087E83] py-2.5 text-xs font-extrabold text-white shadow-sm"
                >
                  <Phone className="size-3.5" /> {pickLang(lang, { en: "Call", hi: "कॉल", mr: "कॉल" })}
                </a>
                {store.whatsapp ? (
                  <a
                    href={`https://wa.me/91${store.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#BFE2E4] bg-[#E8F6F6] py-2.5 text-xs font-bold text-[#087E83]"
                  >
                    <MessageCircle className="size-3.5" /> WhatsApp
                  </a>
                ) : (
                  <a
                    href="#stock"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCECED] bg-white py-2.5 text-xs font-bold text-[#123B46]"
                  >
                    <Pill className="size-3.5 text-[#087E83]" /> {pickLang(lang, { en: "Stock", hi: "स्टॉक", mr: "स्टॉक" })}
                  </a>
                )}
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCECED] bg-white py-2.5 text-xs font-bold text-[#123B46]"
                >
                  <Navigation className="size-3.5 text-[#087E83]" /> {pickLang(lang, { en: "Map", hi: "मैप", mr: "नकाशा" })}
                </a>
              </div>

              {/* 3 Clean Minimalist Trust Cards */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <a
                  href="#licence"
                  className="rounded-2xl border border-[#DCECED] bg-white p-3.5 shadow-[0_8px_24px_-18px_rgba(18,59,70,0.14)] transition hover:-translate-y-0.5 hover:border-[#087E83]"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">{pickLang(lang, { en: "Drug Licence", hi: "ड्रग लाइसेंस", mr: "औषध परवाना" })}</p>
                  <p className="mt-1 truncate font-mono text-xs font-extrabold text-[#123B46] sm:text-sm">{store.licence_20}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#087E83]">{pickLang(lang, { en: "Valid", hi: "वैध", mr: "वैध" })} {formatDate(store.licence_valid_until)}</p>
                </a>
                <a
                  href="#pharmacist"
                  className="rounded-2xl border border-[#DCECED] bg-white p-3.5 shadow-[0_8px_24px_-18px_rgba(18,59,70,0.14)] transition hover:-translate-y-0.5 hover:border-[#087E83]"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">{pickLang(lang, { en: "Pharmacist", hi: "फार्मासिस्ट", mr: "फार्मासिस्ट" })}</p>
                  <p className="mt-1 truncate text-xs font-extrabold text-[#123B46] sm:text-sm">{store.pharmacist_name}</p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-[#4E6E76]">{pickLang(lang, { en: "Reg.", hi: "पंजी.", mr: "नोंदणी" })} {store.pharmacist_reg_no}</p>
                </a>
                <a
                  href="#stock"
                  className="col-span-2 rounded-2xl border border-[#DCECED] bg-white p-3.5 shadow-[0_8px_24px_-18px_rgba(18,59,70,0.14)] transition hover:-translate-y-0.5 hover:border-[#087E83] sm:col-span-1"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">{pickLang(lang, { en: "Catalogue", hi: "कैटलॉग", mr: "कॅटलॉग" })}</p>
                  <p className="mt-1 text-xs font-extrabold text-[#123B46] sm:text-sm">{medicines} {pickLang(lang, { en: "Medicines", hi: "दवाइयां", mr: "औषधे" })}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#087E83]">
                    {store.last_published ? `${pickLang(lang, { en: "Updated", hi: "अपडेटेड", mr: "अपडेटेड" })} ${formatDate(store.last_published)}` : pickLang(lang, { en: "Not published yet", hi: "अभी प्रकाशित नहीं", mr: "अद्याप प्रकाशित नाही" })}
                  </p>
                </a>
              </div>
            </div>

            {/* Right Framed Healthcare Showcase Card */}
            <div className="relative">
              <div className="rounded-[2rem] border border-[#DCECED] bg-white p-2.5 shadow-[0_28px_70px_-28px_rgba(18,59,70,0.22)]">
                <div className="relative aspect-[16/11] overflow-hidden rounded-[1.45rem] bg-[#123B46] sm:aspect-[4/3]">
                  {showcasePhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={showcasePhoto} alt={`${store.name} storefront`} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-3 text-white">
                      <span className="flex size-16 items-center justify-center rounded-2xl bg-[#087E83]">
                        <ShieldCheck className="size-8" />
                      </span>
                      <span className="text-sm font-bold">{pickLang(lang, { en: "Licensed Modern Pharmacy", hi: "लाइसेंस प्राप्त आधुनिक फ़ार्मेसी", mr: "परवानाधारक आधुनिक फार्मसी" })}</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-[#123B46]/80 via-[#123B46]/25 to-transparent" />

                  <div className="absolute right-3 bottom-3 left-3 flex items-center gap-3 rounded-2xl border border-white/85 bg-white/95 px-3.5 py-2.5 text-[#123B46] shadow-lg backdrop-blur sm:right-auto">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="size-9 shrink-0 rounded-full object-cover ring-2 ring-[#BFE2E4]" />
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E6F4F4] text-xs font-extrabold text-[#087E83]">
                        {store.pharmacist_name.charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-[9.5px] font-extrabold tracking-wider text-[#087E83] uppercase">
                        {pickLang(lang, { en: "Registered Pharmacist", hi: "पंजीकृत फार्मासिस्ट", mr: "नोंदणीकृत फार्मासिस्ट" })}
                      </p>
                      <p className="truncate text-xs font-extrabold text-[#123B46] sm:text-sm">
                        {[store.pharmacist_name, store.pharmacist_qualification].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main id="main" className="container-pp flex-1 space-y-8 py-8 sm:space-y-10 sm:py-12">
        {/* Section 1: Interactive E-Commerce Medicine Catalogue */}
        <section
          id="stock"
          className="rounded-3xl border border-[#DCECED] bg-white p-4 shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)] sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#EBF4F5] pb-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
                <Pill className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[#123B46] sm:text-2xl">
                  {pickLang(lang, { en: "Medicine Catalogue & Weekly Prices", hi: "दवा कैटलॉग और साप्ताहिक कीमतें", mr: "औषध कॅटलॉग व साप्ताहिक दर" })}
                </h2>
                <p className="text-xs font-medium text-[#4E6E76] sm:text-sm">
                  {medicines} {pickLang(lang, { en: "verified medicines", hi: "सत्यापित दवाइयां", mr: "सत्यापित औषधे" })} · {batches} {pickLang(lang, { en: "active batches", hi: "सक्रिय बैच", mr: "सक्रिय बॅच" })}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE2E4] bg-[#F2FAFA] px-3.5 py-1 text-xs font-bold text-[#087E83]">
              <CalendarClock className="size-3.5" />
              {store.last_published ? `${pickLang(lang, { en: "Updated", hi: "अपडेटेड", mr: "अपडेटेड" })} ${formatDate(store.last_published)}` : pickLang(lang, { en: "Not published yet", hi: "अभी प्रकाशित नहीं", mr: "अद्याप प्रकाशित नाही" })}
            </span>
          </div>

          <Template02Catalog
            rows={stock}
            showPrice={store.show_selling_price === 1}
            showPtr={store.type === "Hospital / In-patient Pharmacy"}
            visibleCols={visibleCols}
            colOrder={colOrder}
            storeName={store.name}
          />

          <p className="mt-5 border-t border-[#EBF4F5] pt-3.5 text-xs font-medium text-[#4E6E76]">
            {pickLang(lang, {
              en: "Prices as declared by the store for this week. Please confirm availability before visiting.",
              hi: "इस सप्ताह के लिए स्टोर द्वारा घोषित कीमतें। आने से पहले कृपया उपलब्धता की पुष्टि करें।",
              mr: "या आठवड्यासाठी स्टोअरने जाहीर केलेल्या किमती. भेट देण्यापूर्वी कृपया उपलब्धतेची खात्री करा.",
            })}
          </p>
        </section>

        {/* Section 2: Licences & Pharmacist / Hours Grid */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section
            id="licence"
            className="rounded-3xl border border-[#DCECED] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBF4F5] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
                  <FileBadge className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#123B46] sm:text-xl">{pickLang(lang, { en: "Drug Licence & Disclosures", hi: "ड्रग लाइसेंस और विवरण", mr: "औषध परवाना व तपशील" })}</h2>
                  <p className="text-xs font-medium text-[#4E6E76] sm:text-sm">{pickLang(lang, { en: "Statutory pharmacy registration", hi: "वैधानिक फ़ार्मेसी पंजीकरण", mr: "वैधानिक फार्मसी नोंदणी" })}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#123B46] px-3 py-1 text-xs font-bold text-white">
                {store.type}
              </span>
            </div>

            <dl className="mt-4 divide-y divide-[#EBF4F5] overflow-hidden rounded-2xl border border-[#DCECED] bg-[#F7FBFB] text-sm sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
              <div className="px-4 py-3 sm:rounded-2xl sm:border sm:border-[#DCECED] sm:bg-[#F7FBFB]">
                <dt className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">{pickLang(lang, { en: "Firm name", hi: "फर्म का नाम", mr: "फर्मचे नाव" })}</dt>
                <dd className="mt-0.5 text-xs font-bold text-[#123B46] sm:text-sm">{store.firm_name || store.name}</dd>
              </div>
              {store.gstin && (
                <div className="px-4 py-3 sm:rounded-2xl sm:border sm:border-[#DCECED] sm:bg-[#F7FBFB]">
                  <dt className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">GSTIN</dt>
                  <dd className="mt-0.5 font-mono text-xs font-bold text-[#123B46] sm:text-sm">{store.gstin}</dd>
                </div>
              )}
              <div className={`px-4 py-3 sm:rounded-2xl sm:border sm:border-[#DCECED] sm:bg-[#F7FBFB] ${store.gstin ? "sm:col-span-2" : ""}`}>
                <dt className="text-[10px] font-bold tracking-wider text-[#4E6E76] uppercase">{pickLang(lang, { en: "Licensed premises", hi: "लाइसेंस प्राप्त परिसर", mr: "परवानाधारक पत्ता" })}</dt>
                <dd className="mt-0.5 text-xs font-bold text-[#123B46] sm:text-sm">
                  {licences[0]?.premises || `${store.address}, ${store.district} ${store.pincode}`}
                </dd>
              </div>
            </dl>

            {/* Full-Fit Licence Table (Mobile + Tablet) */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCECED] bg-white xl:hidden">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-[#DCECED] bg-[#F4FAFA] text-[10px] tracking-wider text-[#4E6E76] uppercase">
                  <tr>
                    <th className="py-2.5 pr-1.5 pl-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Licence", hi: "लाइसेंस", mr: "परवाना" })}</th>
                    <th className="px-1.5 py-2.5 font-bold whitespace-nowrap">{pickLang(lang, { en: "Holder", hi: "धारक", mr: "धारक" })}</th>
                    <th className="py-2.5 pr-3 pl-1.5 text-right font-bold whitespace-nowrap">{pickLang(lang, { en: "Validity", hi: "वैधता", mr: "वैधता" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF4F5]">
                  {licences.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-1.5 pl-3 align-top">
                        <p className="font-mono text-[11px] font-bold whitespace-nowrap text-[#087E83]">{l.number}</p>
                        <span className="mt-1 inline-block rounded bg-[#E6F4F4] px-1.5 py-0.5 text-[10px] font-semibold text-[#123B46]">
                          {pickLang(lang, { en: "Form", hi: "फॉर्म", mr: "फॉर्म" })} {l.form}
                        </span>
                      </td>
                      <td className="px-1.5 py-2.5 align-top text-[11px] font-semibold text-[#123B46]">{l.holder}</td>
                      <td className="py-2.5 pr-3 pl-1.5 text-right align-top whitespace-nowrap">
                        <p className="text-[11px] font-medium text-[#4E6E76] tabular-nums">{formatDate(l.valid_until)}</p>
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-bold text-[#087E83]">
                          <UserRound className="size-2.5" /> {store.licence_verified ? pickLang(lang, { en: "Verified", hi: "सत्यापित", mr: "सत्यापित" }) : pickLang(lang, { en: "Pending", hi: "लंबित", mr: "प्रलंबित" })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {licences.length === 0 && (
                <p className="px-4 py-4 text-center text-xs font-medium text-[#4E6E76]">
                  {pickLang(lang, {
                    en: `Licence details are available above (${store.licence_20}).`,
                    hi: `लाइसेंस विवरण ऊपर उपलब्ध हैं (${store.licence_20})।`,
                    mr: `परवाना तपशील वर उपलब्ध आहेत (${store.licence_20}).`,
                  })}
                </p>
              )}
            </div>

            {/* Full-Fit Licence Table (Desktop xl+) */}
            <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#DCECED] bg-white xl:block">
              <table className="w-full border-collapse text-xs lg:text-sm">
                <thead className="border-b border-[#DCECED] bg-[#F4FAFA] text-left text-[10.5px] tracking-wider text-[#4E6E76] uppercase">
                  <tr>
                    <th className="py-3 pr-2 pl-4 font-bold whitespace-nowrap">{pickLang(lang, { en: "Licence number", hi: "लाइसेंस नंबर", mr: "परवाना क्रमांक" })}</th>
                    <th className="px-2.5 py-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Form", hi: "फॉर्म", mr: "फॉर्म" })}</th>
                    <th className="px-2.5 py-3 font-bold">{pickLang(lang, { en: "Holder", hi: "धारक", mr: "धारक" })}</th>
                    <th className="px-2.5 py-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })}</th>
                    <th className="py-3 pr-4 pl-2.5 font-bold whitespace-nowrap">{pickLang(lang, { en: "Status", hi: "स्थिति", mr: "स्थिती" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF4F5]">
                  {licences.map((l) => (
                    <tr key={l.id} className="hover:bg-[#F7FBFB]">
                      <td className="py-3 pr-2 pl-4 font-mono text-xs font-bold whitespace-nowrap text-[#087E83]">{l.number}</td>
                      <td className="px-2.5 py-3 font-semibold whitespace-nowrap text-[#123B46]">{l.form}</td>
                      <td className="px-2.5 py-3 font-medium text-[#4E6E76] break-words">{l.holder}</td>
                      <td className="px-2.5 py-3 whitespace-nowrap text-[#4E6E76] tabular-nums">{formatDate(l.valid_until)}</td>
                      <td className="py-3 pr-4 pl-2.5 whitespace-nowrap">
                        {store.licence_verified ? (
                          <span className="chip bg-[#E6F4F4] text-[#087E83]"><BadgeCheck /> {pickLang(lang, { en: "Verified", hi: "सत्यापित", mr: "सत्यापित" })}</span>
                        ) : (
                          <span className="chip bg-slate-100 text-slate-600">{pickLang(lang, { en: "Pending", hi: "लंबित", mr: "प्रलंबित" })}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {licences.length === 0 && (
                <p className="px-4 py-4 text-center text-xs font-medium text-[#4E6E76]">
                  {pickLang(lang, {
                    en: `Licence details are available above (${store.licence_20}).`,
                    hi: `लाइसेंस विवरण ऊपर उपलब्ध हैं (${store.licence_20})।`,
                    mr: `परवाना तपशील वर उपलब्ध आहेत (${store.licence_20}).`,
                  })}
                </p>
              )}
            </div>
          </section>

          <div className="space-y-6">
            <section
              id="pharmacist"
              className="rounded-3xl border border-[#DCECED] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)] sm:p-6"
            >
              <div className="flex items-center gap-2.5 border-b border-[#EBF4F5] pb-3.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                  <Stethoscope className="size-4" />
                </span>
                <h2 className="text-base font-extrabold text-[#123B46]">{pickLang(lang, { en: "Pharmacist In-Charge", hi: "प्रभारी फार्मासिस्ट", mr: "प्रभारी फार्मासिस्ट" })}</h2>
              </div>
              <div className="mt-4 flex items-center gap-3.5">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={store.pharmacist_name} className="size-15 shrink-0 rounded-2xl object-cover ring-2 ring-[#BFE2E4]" />
                ) : (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F4] text-xl font-extrabold text-[#087E83]">
                    {store.pharmacist_name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-base font-extrabold text-[#123B46]">{store.pharmacist_name}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#123B46] px-2.5 py-0.5 text-xs font-bold text-white">
                    {store.pharmacist_qualification}
                  </span>
                </div>
              </div>
              <dl className="mt-4 space-y-2 rounded-2xl border border-[#DCECED] bg-[#F7FBFB] p-3.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="font-medium text-[#4E6E76]">{pickLang(lang, { en: "Reg. No.", hi: "पंजी. क्र.", mr: "नोंदणी क्र." })}</dt>
                  <dd className="font-bold text-[#123B46]">{store.pharmacist_reg_no}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#EBF4F5] pt-2">
                  <dt className="font-medium text-[#4E6E76]">{pickLang(lang, { en: "Council", hi: "परिषद", mr: "परिषद" })}</dt>
                  <dd className="text-right font-medium text-[#123B46]">{store.pharmacist_council}</dd>
                </div>
                {store.pharmacist_valid_until && (
                  <div className="flex justify-between gap-3 border-t border-[#EBF4F5] pt-2">
                    <dt className="font-medium text-[#4E6E76]">{pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })}</dt>
                    <dd className="font-medium text-[#123B46] tabular-nums">{formatDate(store.pharmacist_valid_until)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section
              id="timing"
              className="rounded-3xl border border-[#DCECED] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)] sm:p-6"
            >
              <div className="flex items-center gap-2.5 border-b border-[#EBF4F5] pb-3.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                  <Clock className="size-4" />
                </span>
                <h2 className="text-base font-extrabold text-[#123B46]">{pickLang(lang, { en: "Store Hours", hi: "स्टोर का समय", mr: "स्टोअरची वेळ" })}</h2>
              </div>
              <ul className="mt-3 divide-y divide-[#EBF4F5] text-xs sm:text-sm">
                {DAYS.map((d, i) => {
                  const h = hours[i];
                  const isOpen24 = Boolean(store.open_24h);
                  const isClosed = !isOpen24 && Boolean(h.closed);
                  const val = isOpen24
                    ? pickLang(lang, { en: "Open 24 hours", hi: "24 घंटे खुला", mr: "24 तास सुरू" })
                    : isClosed
                      ? pickLang(lang, { en: "Closed", hi: "बंद", mr: "बंद" })
                      : `${formatTime(h.open)} – ${formatTime(h.close)}`;
                  return (
                    <li key={d} className="flex items-center justify-between py-2">
                      <span className="font-medium text-[#4E6E76]">{pickLang(lang, DAY_LABELS[i] ?? { en: d, hi: d, mr: d })}</span>
                      <span
                        className={
                          isClosed
                            ? "font-bold text-red-600"
                            : isOpen24
                              ? "rounded-full bg-[#E6F4F4] px-2.5 py-0.5 text-[11px] font-bold text-[#087E83]"
                              : "font-bold text-[#123B46] tabular-nums"
                        }
                      >
                        {val}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>

        {/* Section 3: Enquiry & Counter QR Pass */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section
            id="complaint"
            className="rounded-3xl border border-[#DCECED] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)] sm:p-7"
          >
            <div className="mb-4 flex items-center gap-3 border-b border-[#EBF4F5] pb-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
                <MessageCircle className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#123B46] sm:text-xl">{pickLang(lang, { en: "Enquiry, Feedback or Support", hi: "पूछताछ, सुझाव या सहायता", mr: "चौकशी, अभिप्राय किंवा मदत" })}</h2>
                <p className="text-xs font-medium text-[#4E6E76] sm:text-sm">{pickLang(lang, { en: "Direct message to the pharmacy owner desk", hi: "सीधे फ़ार्मेसी मालिक तक संदेश भेजें", mr: "थेट फार्मसी मालकाकडे संदेश पाठवा" })}</p>
              </div>
            </div>
            <ComplaintForm slug={store.slug} />
          </section>

          <section className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#DCECED] bg-white text-center shadow-[0_18px_48px_-28px_rgba(18,59,70,0.14)]">
            <div className="h-1.5 w-full bg-linear-to-r from-[#123B46] via-[#087E83] to-[#2BB3B8]" />
            <div className="flex flex-1 flex-col items-center justify-center p-6">
              <h2 className="text-base font-extrabold text-[#123B46]">{pickLang(lang, { en: "Scan Counter QR Pass", hi: "काउंटर QR पास स्कैन करें", mr: "काउंटर QR पास स्कॅन करा" })}</h2>
              <p className="mt-1 text-xs text-[#4E6E76]">{pickLang(lang, { en: "Open this digital storefront on your phone", hi: "अपने फोन पर यह डिजिटल स्टोर खोलें", mr: "तुमच्या फोनवर हे डिजिटल स्टोअर उघडा" })}</p>
              <div className="mx-auto mt-4 inline-block rounded-2xl border border-[#DCECED] bg-[#F7FBFB] p-3.5">
                <div className="w-36 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
              </div>
              <p className="mt-3 inline-block max-w-full truncate rounded-full bg-[#E6F4F4] px-3 py-1 font-mono text-[11px] font-semibold text-[#087E83]">
                {displayUrl(store.slug, store.custom_domain, store.domain_verified)}
              </p>
              <Link
                href={`/s/${store.slug}/poster`}
                className="btn mt-5 w-full rounded-xl bg-[#123B46] text-xs font-bold text-white transition hover:bg-[#087E83]"
              >
                <Printer className="size-4" /> {pickLang(lang, { en: "Print counter poster", hi: "काउंटर पोस्टर प्रिंट करें", mr: "काउंटर पोस्टर प्रिंट करा" })}
              </Link>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#123B46] pb-14 text-white sm:pb-6">
        <div className="container-pp flex flex-col items-center justify-between gap-3 py-6 pr-14 text-center text-xs text-white/80 sm:flex-row sm:pr-24 sm:text-left sm:text-sm">
          <a href={SITE_URL} className="flex items-center gap-2 font-bold text-white">
            <LogoMark className="size-7" /> {pickLang(lang, { en: `Powered by ${BRAND.name}`, hi: `${BRAND.name} द्वारा संचालित`, mr: `${BRAND.name} द्वारे संचालित` })}
          </a>
          <span>{pickLang(lang, { en: "Official pharmacy disclosure storefront · Medicines are not sold online here", hi: "आधिकारिक फ़ार्मेसी विवरण स्टोर · यहाँ ऑनलाइन दवाइयां नहीं बेची जाती हैं", mr: "अधिकृत फार्मसी तपशील स्टोअर · येथे ऑनलाइन औषधे विकली जात नाहीत" })}</span>
        </div>
      </footer>
    </div>
  );
}
