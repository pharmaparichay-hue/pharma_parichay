import Link from "next/link";
import {
  Activity, BadgeCheck, CalendarClock, Clock, Eye, FileBadge, MapPin, MessageCircle, Navigation, Phone, Pill, Printer, ShieldCheck, Stethoscope, TriangleAlert, UserRound,
} from "lucide-react";
import { BRAND, displayUrl, formatDate, formatTime, SITE_URL } from "@/lib/brand";
import { pickLang } from "@/lib/i18n";
import { DAYS } from "@/lib/setup";
import { LogoMark } from "@/components/pp/logo";
import { StockTable } from "@/components/pp/stock-table";
import { ComplaintForm } from "@/components/pp/complaint-form";
import type { StoreTemplateProps } from "./types";

/**
 * Template 03 (`clinical` · Hospital / In-patient Pharmacy):
 * Bright Medical White, Sky-Ice Blue (`#eef6ff`/`#f4f9ff`), Royal Blue (`#0d3c91`/`#1772d4`),
 * and Emerald Green (`#16a34a`) Clinical Portal UI matching the main website theme.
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

export function StoreHospitalView({
  store, preview, lang, visibleCols, colOrder, licences, hours, logo, photo, showcasePhoto, heroBg, status, stock, fresh, qr, mapUrl, batches, medicines,
}: StoreTemplateProps) {
  const fullAddress = `${store.address}, ${store.district}, ${store.state} ${store.pincode}`;
  const statusText = status.open
    ? store.open_24h === 1
      ? pickLang(lang, { en: "Open 24 hours", hi: "24 घंटे खुला", mr: "24 तास सुरू" })
      : pickLang(lang, { en: "Open now", hi: "अभी खुला है", mr: "सध्या सुरू" })
    : pickLang(lang, { en: "Closed now", hi: "अभी बंद है", mr: "सध्या बंद" });

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f8ff] text-[#091c47]">
      {preview && (
        <div className="flex items-center justify-center gap-2 bg-[#0d3c91] py-2 text-center text-xs font-semibold text-white">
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

      {/* Top Clinical Status Bar styled in Website White / Blue / Emerald */}
      <div className="sticky top-0 z-30 border-b border-[#d6e6fa] bg-white/95 backdrop-blur-md">
        <div className="container-pp flex flex-wrap items-center justify-between gap-2.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe2fa] bg-[#eef5ff] px-3 py-1 text-[10.5px] font-bold tracking-wider text-[#0d3c91] uppercase">
              <Activity className="size-3.5 animate-pulse text-[#1772d4]" />
              {store.type}
            </span>
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold sm:inline-flex ${
                status.open
                  ? "border border-[#bbf7d0] bg-[#e6f7ec] text-[#15803d]"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <span className={`size-1.5 rounded-full ${status.open ? "bg-[#16a34a]" : "bg-slate-400"}`} />
              {statusText}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${store.phone}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] px-4 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(13,60,145,0.55)] transition hover:brightness-105"
            >
              <Phone className="size-3.5" /> {pickLang(lang, { en: "Call Desk", hi: "कॉल डेस्क", mr: "कॉल डेस्क" })}
            </a>
            {store.whatsapp && (
              <a
                href={`https://wa.me/91${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-3.5 py-1.5 text-xs font-bold text-[#15803d] transition hover:bg-[#dcfce7] sm:inline-flex"
              >
                <MessageCircle className="size-3.5" /> WhatsApp
              </a>
            )}
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e6fa] bg-white px-3.5 py-1.5 text-xs font-bold text-[#091c47] transition hover:border-[#1772d4] hover:text-[#0d3c91]"
            >
              <Navigation className="size-3.5 text-[#1772d4]" /> <span className="hidden sm:inline">{pickLang(lang, { en: "Directions", hi: "रास्ता देखें", mr: "दिशा पहा" })}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Website-Themed Clinical Hospital Hero (Ice-Blue + Royal Blue + Soft Emerald) */}
      <header className="relative overflow-hidden border-b border-[#dbe9fb] bg-linear-to-br from-[#f8fbff] via-[#eef6ff] to-[#dceeff] text-[#091c47]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroBg || "/images/store-hero-bg.jpg"}
          alt=""
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-22"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#f8fbff]/88 via-[#eef6ff]/76 to-[#dceeff]/62" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "linear-gradient(to right, rgba(23,114,212,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,114,212,0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-10 size-80 rounded-full bg-[#1772d4]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-8 size-72 rounded-full bg-[#16a34a]/10 blur-3xl"
        />

        <div className="container-pp relative pt-7 pb-14 sm:pt-10 sm:pb-16">
          <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.9fr] lg:gap-10">
            <div className="min-w-0">
              <div className="flex items-center gap-3.5">
                <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#cfe2fa] bg-white p-1 shadow-[0_12px_28px_-12px_rgba(13,60,145,0.22)] sm:size-14">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt={`${store.name} logo`} className="size-full object-contain" />
                  ) : (
                    <span className="text-lg font-extrabold text-[#0d3c91]">{store.name.charAt(0)}</span>
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-[#15803d] uppercase">
                      <BadgeCheck className="size-3" /> {store.licence_verified ? pickLang(lang, { en: "Licence verified", hi: "लाइसेंस सत्यापित", mr: "परवाना सत्यापित" }) : pickLang(lang, { en: "Check pending", hi: "जांच लंबित", mr: "तपासणी प्रलंबित" })}
                    </span>
                    {!fresh && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[10.5px] font-bold text-red-700 ring-1 ring-red-200">
                        <TriangleAlert className="size-3" /> {pickLang(lang, { en: "Stock overdue", hi: "स्टॉक अपडेट बाकी", mr: "स्टॉक अपडेट बाकी" })}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-1.5 text-2xl leading-tight font-extrabold tracking-tight text-[#091c47] sm:text-4xl">
                    {store.name}
                  </h1>
                </div>
              </div>

              <p className="mt-4 inline-flex w-full items-start gap-2 rounded-2xl border border-[#d6e6fa] bg-white/95 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-[#334e75] shadow-[0_10px_24px_-16px_rgba(13,59,122,0.16)] sm:w-auto sm:text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#1772d4]" />
                <span>{fullAddress}</span>
              </p>

              {/* Mobile quick actions */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:hidden">
                <a
                  href={`tel:${store.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] py-2.5 text-xs font-extrabold text-white shadow-sm"
                >
                  <Phone className="size-3.5" /> {pickLang(lang, { en: "Call", hi: "कॉल", mr: "कॉल" })}
                </a>
                {store.whatsapp ? (
                  <a
                    href={`https://wa.me/91${store.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#bbf7d0] bg-[#e6f7ec] py-2.5 text-xs font-bold text-[#15803d]"
                  >
                    <MessageCircle className="size-3.5" /> WhatsApp
                  </a>
                ) : (
                  <a
                    href="#stock"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d6e6fa] bg-white py-2.5 text-xs font-bold text-[#091c47]"
                  >
                    <Pill className="size-3.5 text-[#1772d4]" /> {pickLang(lang, { en: "Stock", hi: "स्टॉक", mr: "स्टॉक" })}
                  </a>
                )}
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d6e6fa] bg-white py-2.5 text-xs font-bold text-[#091c47]"
                >
                  <Navigation className="size-3.5 text-[#1772d4]" /> {pickLang(lang, { en: "Map", hi: "मैप", mr: "नकाशा" })}
                </a>
              </div>
            </div>

            {/* Clean White-Bezel Clinical Frame on Right */}
            <div className="relative overflow-hidden rounded-3xl border border-white bg-white/95 p-2 shadow-[0_24px_60px_-22px_rgba(13,60,145,0.24)] ring-1 ring-[#cfe2fa]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#eef5ff]">
                {showcasePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={showcasePhoto} alt={`${store.name} pharmacy counter`} className="size-full object-cover" />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-[#0d3c91]">
                    <ShieldCheck className="size-9 text-[#1772d4]" />
                    <span className="text-xs font-bold tracking-wider uppercase">{pickLang(lang, { en: "Licensed Clinical Dispensary", hi: "लाइसेंस प्राप्त क्लिनिकल डिस्पेंसरी", mr: "परवानाधारक क्लिनिकल डिस्पेन्सरी" })}</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#091c47]/70 via-[#091c47]/20 to-transparent" />
                <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/85 bg-white/95 px-3 py-2 shadow-md backdrop-blur-md">
                  <div className="flex min-w-0 items-center gap-2">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="size-7 shrink-0 rounded-full object-cover ring-1 ring-[#cfe2fa]" />
                    ) : (
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#eef5ff] text-xs font-extrabold text-[#0d3c91]">
                        {store.pharmacist_name.charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold tracking-wider text-[#1772d4] uppercase">{pickLang(lang, { en: "Chief Pharmacist", hi: "मुख्य फार्मासिस्ट", mr: "मुख्य फार्मासिस्ट" })}</p>
                      <p className="truncate text-xs font-extrabold text-[#091c47]">
                        {[store.pharmacist_name, store.pharmacist_qualification].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      status.open ? "bg-[#e6f7ec] text-[#15803d]" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {status.open ? pickLang(lang, { en: "Open", hi: "खुला", mr: "सुरू" }) : pickLang(lang, { en: "Closed", hi: "बंद", mr: "बंद" })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Clinical Portal Layout: 4-Metric Bento Bar + FULL-WIDTH Stock Table + 2-Col Compliance */}
      <main id="main" className="container-pp relative z-10 -mt-8 flex-1 pb-12">
        {/* 4-Card Clinical Summary Bento Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
          <a
            href="#licence"
            className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_14px_34px_-20px_rgba(13,59,122,0.18)] transition hover:border-[#1772d4] sm:p-4"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
              <FileBadge className="size-4" />
            </span>
            <p className="mt-2.5 text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Drug Licence", hi: "ड्रग लाइसेंस", mr: "औषध परवाना" })}</p>
            <p className="mt-0.5 truncate font-mono text-xs font-extrabold text-[#091c47] sm:text-sm">{store.licence_20}</p>
          </a>
          <a
            href="#pharmacist"
            className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_14px_34px_-20px_rgba(13,59,122,0.18)] transition hover:border-[#1772d4] sm:p-4"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
              <UserRound className="size-4" />
            </span>
            <p className="mt-2.5 text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Pharmacist", hi: "फार्मासिस्ट", mr: "फार्मासिस्ट" })}</p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[#091c47] sm:text-sm">{store.pharmacist_name}</p>
          </a>
          <a
            href="#stock"
            className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_14px_34px_-20px_rgba(13,59,122,0.18)] transition hover:border-[#1772d4] sm:p-4"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef5ff] text-[#0d3c91]">
              <CalendarClock className="size-4" />
            </span>
            <p className="mt-2.5 text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Stock Listed", hi: "सूचीबद्ध स्टॉक", mr: "सूचीबद्ध स्टॉक" })}</p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[#091c47] sm:text-sm">{medicines} {pickLang(lang, { en: "Medicines", hi: "दवाइयां", mr: "औषधे" })}</p>
          </a>
          <a
            href="#timing"
            className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_14px_34px_-20px_rgba(13,59,122,0.18)] transition hover:border-[#16a34a] sm:p-4"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#e6f7ec] text-[#16a34a]">
              <Clock className="size-4" />
            </span>
            <p className="mt-2.5 text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Dispensing Status", hi: "स्टोर स्थिति", mr: "स्टोअर स्थिती" })}</p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[#091c47] sm:text-sm">{statusText}</p>
          </a>
        </div>

        <div className="mt-6 space-y-6">
          {/* FULL-WIDTH Medicine Stock & PTR Table */}
          <section
            id="stock"
            className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#edf3fb] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
                  <Pill className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#091c47] sm:text-xl">{pickLang(lang, { en: "Clinical Medicine Stock & PTR Rates", hi: "क्लिनिकल दवा स्टॉक और PTR दरें", mr: "क्लिनिकल औषध स्टॉक व PTR दर" })}</h2>
                  <p className="text-xs font-medium text-[#556987] sm:text-sm">
                    {medicines} {pickLang(lang, { en: "medicines", hi: "दवाइयां", mr: "औषधे" })} · {batches} {pickLang(lang, { en: "active batches", hi: "सक्रिय बैच", mr: "सक्रिय बॅच" })}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#cfe2fa] bg-[#f4f8ff] px-3 py-1 text-xs font-bold text-[#0d3c91]">
                {store.last_published ? `${pickLang(lang, { en: "Updated", hi: "अपडेटेड", mr: "अपडेटेड" })} ${formatDate(store.last_published)}` : pickLang(lang, { en: "Not published yet", hi: "अभी प्रकाशित नहीं", mr: "अद्याप प्रकाशित नाही" })}
              </span>
            </div>
            <StockTable
              rows={stock}
              showPrice={store.show_selling_price === 1}
              showPtr
              visibleCols={visibleCols}
              colOrder={colOrder}
            />
            <p className="mt-3.5 border-t border-[#edf3fb] pt-3 text-xs font-medium text-[#5b708f]">
              {pickLang(lang, {
                en: "In-patient & hospital rates declared by the pharmacy for this week. Please verify batch availability at the counter.",
                hi: "इस सप्ताह के लिए फ़ार्मेसी द्वारा घोषित इन-पेशेंट और अस्पताल दरें। कृपया काउंटर पर बैच की उपलब्धता की पुष्टि करें।",
                mr: "या आठवड्यासाठी फार्मसीने जाहीर केलेले इन-पेशंट आणि हॉस्पिटल दर. कृपया काउंटरवर बॅचची उपलब्धता तपासा.",
              })}
            </p>
          </section>

          {/* 2-Column Equal Compliance Grid: Drug Licence + Pharmacist/Timing */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section
              id="licence"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf3fb] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
                    <FileBadge className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#091c47] sm:text-xl">{pickLang(lang, { en: "Hospital Drug Licence", hi: "अस्पताल ड्रग लाइसेंस", mr: "हॉस्पिटल औषध परवाना" })}</h2>
                    <p className="text-xs font-medium text-[#556987] sm:text-sm">{pickLang(lang, { en: "Statutory registration records", hi: "वैधानिक पंजीकरण रिकॉर्ड", mr: "वैधानिक नोंदणी नोंदी" })}</p>
                  </div>
                </div>
                <span className="rounded-full border border-[#cfe2fa] bg-[#eef5ff] px-3 py-1 text-xs font-bold text-[#0d3c91]">
                  {store.type}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-[#edf3fb] overflow-hidden rounded-xl border border-[#dce8f7] bg-[#f8fbff] text-sm sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
                <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3">
                  <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Institution / Firm", hi: "संस्थान / फर्म", mr: "संस्था / फर्म" })}</dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#091c47] sm:text-sm">{store.firm_name || store.name}</dd>
                </div>
                {store.gstin && (
                  <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3">
                    <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">GSTIN</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-[#091c47] sm:text-sm">{store.gstin}</dd>
                  </div>
                )}
                <div className={`px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3 ${store.gstin ? "sm:col-span-2" : ""}`}>
                  <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase">{pickLang(lang, { en: "Licensed premises", hi: "लाइसेंस प्राप्त परिसर", mr: "परवानाधारक पत्ता" })}</dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#091c47] sm:text-sm">
                    {licences[0]?.premises || `${store.address}, ${store.district} ${store.pincode}`}
                  </dd>
                </div>
              </dl>

              {/* Full-Fit Licence Table (Mobile + Desktop) */}
              <div className="mt-4 overflow-hidden rounded-xl border border-[#dce8f7] bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-[10px] tracking-wider text-[#4b607e] uppercase">
                    <tr>
                      <th className="py-2.5 pr-1.5 pl-3.5 font-bold whitespace-nowrap">{pickLang(lang, { en: "Licence", hi: "लाइसेंस", mr: "परवाना" })}</th>
                      <th className="px-2 py-2.5 font-bold">{pickLang(lang, { en: "Holder", hi: "धारक", mr: "धारक" })}</th>
                      <th className="py-2.5 pr-3.5 pl-1.5 text-right font-bold whitespace-nowrap">{pickLang(lang, { en: "Validity", hi: "वैधता", mr: "वैधता" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3fb]">
                    {licences.map((l) => (
                      <tr key={l.id} className="hover:bg-[#f7faff]">
                        <td className="py-2.5 pr-1.5 pl-3.5 align-top">
                          <p className="font-mono text-xs font-bold whitespace-nowrap text-[#0d3c91]">{l.number}</p>
                          <span className="mt-1 inline-block rounded bg-[#eef4ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#091c47]">
                            {pickLang(lang, { en: "Form", hi: "फॉर्म", mr: "फॉर्म" })} {l.form}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 align-top font-semibold text-[#091c47] break-words">
                          {l.holder}
                        </td>
                        <td className="py-2.5 pr-3.5 pl-1.5 text-right align-top whitespace-nowrap">
                          <p className="font-medium text-[#465a78] tabular-nums">{formatDate(l.valid_until)}</p>
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                            <BadgeCheck className="size-3" /> {store.licence_verified ? pickLang(lang, { en: "Verified", hi: "सत्यापित", mr: "सत्यापित" }) : pickLang(lang, { en: "Pending", hi: "लंबित", mr: "प्रलंबित" })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {licences.length === 0 && (
                  <p className="px-4 py-4 text-center text-xs font-medium text-[#5b708f]">
                    {pickLang(lang, {
                      en: `Licence details are available in the summary above (${store.licence_20}).`,
                      hi: `लाइसेंस विवरण ऊपर दिए गए सारांश में उपलब्ध हैं (${store.licence_20})।`,
                      mr: `परवाना तपशील वरील सारांशात उपलब्ध आहेत (${store.licence_20}).`,
                    })}
                  </p>
                )}
              </div>
            </section>

            {/* Right: Pharmacist + Hospital Timing */}
            <div className="space-y-6">
              <section
                id="pharmacist"
                className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
              >
                <div className="flex items-center gap-2.5 border-b border-[#edf3fb] pb-3.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
                    <Stethoscope className="size-4" />
                  </span>
                  <h2 className="text-base font-extrabold text-[#091c47]">{pickLang(lang, { en: "Chief Registered Pharmacist", hi: "मुख्य पंजीकृत फार्मासिस्ट", mr: "मुख्य नोंदणीकृत फार्मासिस्ट" })}</h2>
                </div>
                <div className="mt-4 flex items-center gap-3.5">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={store.pharmacist_name} className="size-15 shrink-0 rounded-2xl object-cover ring-1 ring-[#dce8f7]" />
                  ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#eef5ff] text-xl font-extrabold text-[#0d3c91]">
                      {store.pharmacist_name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-base font-extrabold text-[#091c47]">{store.pharmacist_name}</p>
                    <span className="mt-1 inline-block rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                      {store.pharmacist_qualification}
                    </span>
                  </div>
                </div>
                <dl className="mt-4 space-y-2 rounded-2xl border border-[#edf3fb] bg-[#f8fbff] p-3.5 text-xs sm:text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Reg. No.", hi: "पंजी. क्र.", mr: "नोंदणी क्र." })}</dt>
                    <dd className="font-bold text-[#091c47]">{store.pharmacist_reg_no}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                    <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Council", hi: "परिषद", mr: "परिषद" })}</dt>
                    <dd className="text-right font-medium text-[#091c47]">{store.pharmacist_council}</dd>
                  </div>
                  {store.pharmacist_valid_until && (
                    <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                      <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })}</dt>
                      <dd className="font-medium text-[#091c47] tabular-nums">{formatDate(store.pharmacist_valid_until)}</dd>
                    </div>
                  )}
                </dl>
              </section>

              <section
                id="timing"
                className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
              >
                <div className="flex items-center gap-2.5 border-b border-[#edf3fb] pb-3.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
                    <Clock className="size-4" />
                  </span>
                  <h2 className="text-base font-extrabold text-[#091c47]">{pickLang(lang, { en: "Dispensing Schedule", hi: "स्टोर का समय", mr: "स्टोअरची वेळ" })}</h2>
                </div>
                <ul className="mt-3 divide-y divide-[#edf3fb] text-xs sm:text-sm">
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
                        <span className="font-medium text-[#556987]">{pickLang(lang, DAY_LABELS[i] ?? { en: d, hi: d, mr: d })}</span>
                        <span
                          className={
                            isClosed
                              ? "font-bold text-red-600"
                              : isOpen24
                                ? "rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-xs font-bold text-[#15803d]"
                                : "font-bold text-[#091c47] tabular-nums"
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

          {/* 2-Column Connect & QR Grid */}
          <div className="grid gap-6 lg:grid-cols-[1.35fr_340px]">
            <section
              id="complaint"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex items-center gap-3 border-b border-[#edf3fb] pb-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef5ff] text-[#1772d4]">
                  <MessageCircle className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#091c47] sm:text-xl">{pickLang(lang, { en: "Patient Enquiry & Pharmacy Desk", hi: "रोगी पूछताछ और फ़ार्मेसी डेस्क", mr: "रुग्ण चौकशी व फार्मसी डेस्क" })}</h2>
                  <p className="text-xs font-medium text-[#556987] sm:text-sm">{pickLang(lang, { en: "Your message goes directly to the hospital pharmacy supervisor.", hi: "आपका संदेश सीधे अस्पताल फ़ार्मेसी पर्यवेक्षक तक जाता है।", mr: "तुमचा संदेश थेट हॉस्पिटल फार्मसी पर्यवेक्षकाकडे जातो." })}</p>
                </div>
              </div>
              <ComplaintForm slug={store.slug} />
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#dce8f7] bg-white text-center shadow-[0_16px_44px_-26px_rgba(13,59,122,0.16)] sm:rounded-3xl">
              <div className="h-1.5 w-full bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#16a34a]" />
              <div className="p-5 sm:p-6">
                <h2 className="text-base font-extrabold text-[#091c47]">{pickLang(lang, { en: "Digital Dispensary QR", hi: "डिजिटल डिस्पेंसरी QR", mr: "डिजिटल डिस्पेन्सरी QR" })}</h2>
                <div className="mx-auto mt-4 inline-block rounded-2xl border border-[#dce8f7] bg-[#f8fbff] p-3.5">
                  <div className="w-34 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
                </div>
                <p className="mt-3 inline-block max-w-full truncate rounded-full bg-[#f4f8ff] px-3 py-1 font-mono text-[11px] font-semibold text-[#0d3c91]">
                  {displayUrl(store.slug, store.custom_domain, store.domain_verified)}
                </p>
                <Link
                  href={`/s/${store.slug}/poster`}
                  className="btn mt-4 w-full rounded-xl bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] text-xs font-bold text-white shadow-sm hover:brightness-105"
                >
                  <Printer className="size-4" /> {pickLang(lang, { en: "Print hospital QR poster", hi: "अस्पताल QR पोस्टर प्रिंट करें", mr: "हॉस्पिटल QR पोस्टर प्रिंट करा" })}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#dce8f7] bg-white/95 pb-14 sm:pb-6">
        <div className="container-pp flex flex-col items-center justify-between gap-2.5 py-5 pr-14 text-center text-xs text-[#556987] sm:flex-row sm:pr-24 sm:text-left sm:text-sm">
          <a href={SITE_URL} className="flex items-center gap-2 font-bold text-[#091c47]">
            <LogoMark className="size-6 sm:size-7" /> {pickLang(lang, { en: `Powered by ${BRAND.name}`, hi: `${BRAND.name} द्वारा संचालित`, mr: `${BRAND.name} द्वारे संचालित` })}
          </a>
          <span>{pickLang(lang, { en: "Hospital pharmacy compliance disclosure · Medicines are dispensed only against valid prescriptions", hi: "अस्पताल फ़ार्मेसी अनुपालन विवरण · दवाइयां केवल वैध प्रिस्क्रिप्शन पर ही दी जाती हैं", mr: "हॉस्पिटल फार्मसी अनुपालन तपशील · औषधे फक्त वैध प्रिस्क्रिप्शनवरच दिली जातात" })}</span>
        </div>
      </footer>
    </div>
  );
}
