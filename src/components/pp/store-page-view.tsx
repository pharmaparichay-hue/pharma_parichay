import Link from "next/link";
import {
  BadgeCheck, CalendarClock, ChevronRight, Clock, Eye, FileBadge, MessageCircle, Navigation, Phone, Pill, Printer, Stethoscope, TriangleAlert, UserRound,
} from "lucide-react";
import { BRAND, displayUrl, formatDate, formatTime, SITE_URL, storeUrl } from "@/lib/brand";
import { getLatestStock, getLicences, isFresh, type StoreListItem } from "@/lib/stores";
import { DAYS, openStatus, storeHours } from "@/lib/setup";
import { fileUrl } from "@/lib/uploads";
import { StoreHero } from "@/components/pp/store-hero";
import { StoreHeaderMenu } from "@/components/pp/store-header-menu";
import { qrSvg } from "@/lib/qr";
import { LogoMark } from "@/components/pp/logo";
import { StockTable } from "@/components/pp/stock-table";
import { ComplaintForm } from "@/components/pp/complaint-form";
import { StoreHospitalView } from "@/components/pp/store-templates/hospital-view";
import { Template02View } from "@/components/pp/store-templates/template-02";
import type { StoreTemplateProps } from "@/components/pp/store-templates/types";
import { LangToggle } from "@/components/pp/lang-toggle";
import { pickLang, type Lang } from "@/lib/i18n";
import { parseStockColOrder, parseVisibleStockCols } from "@/lib/stock-fields";

const DAY_LABELS: Array<{ en: string; hi: string; mr: string }> = [
  { en: "Monday", hi: "सोमवार", mr: "सोमवार" },
  { en: "Tuesday", hi: "मंगलवार", mr: "मंगळवार" },
  { en: "Wednesday", hi: "बुधवार", mr: "बुधवार" },
  { en: "Thursday", hi: "गुरुवार", mr: "गुरुवार" },
  { en: "Friday", hi: "शुक्रवार", mr: "शुक्रवार" },
  { en: "Saturday", hi: "शनिवार", mr: "शनिवार" },
  { en: "Sunday", hi: "रविवार", mr: "रविवार" },
];

/** Shared public mini-website view rendered by both `/s/[slug]` and custom-domain `/d/[domain]` routes. */
export async function StorePageView({ store, preview, lang = "en" }: { store: StoreListItem; preview: boolean; lang?: Lang }) {
  const licences = await getLicences(store.id);
  const hours = storeHours(store);
  const theme = store.theme_color ?? undefined;
  const logo = fileUrl(store.logo_file);
  const photo = fileUrl(store.pharmacist_photo);
  const storePhoto = fileUrl(store.store_photo);
  const heroBg = fileUrl(store.hero_bg);
  const heroCard = fileUrl(store.hero_card);
  const status = openStatus(hours, store.open_24h === 1);
  const stock = await getLatestStock(store.id);
  const fresh = isFresh(store.last_published);
  const qr = await qrSvg(storeUrl(store.slug, store.custom_domain, store.domain_verified));
  const mapUrl = store.latitude !== null && store.longitude !== null
    ? `https://www.google.com/maps/search/?api=1&query=${store.latitude},${store.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}, ${store.address}, ${store.district} ${store.pincode}`)}`;
  const batches = stock.length;
  const medicines = new Set(stock.map((s) => s.medicine)).size;

  const visibleCols = parseVisibleStockCols(store.visible_stock_cols, store.show_selling_price);
  const colOrder = parseStockColOrder(store.stock_col_order);

  const templateProps: StoreTemplateProps = {
    store,
    preview,
    lang,
    visibleCols,
    colOrder,
    licences,
    hours,
    logo,
    photo,
    showcasePhoto: heroCard || storePhoto,
    heroBg,
    status,
    stock,
    fresh,
    qr,
    mapUrl,
    batches,
    medicines,
  };

  const templateChoice =
    store.template ??
    (store.slug === "arogya-wellness-chemist"
      ? "modern"
      : store.slug === "medlife-hospital-pharmacy"
        ? "clinical"
        : "classic");

  if (templateChoice === "modern") {
    return (
      <>
        <Template02View {...templateProps} />
        <LangToggle lang={lang} />
      </>
    );
  }
  if (templateChoice === "clinical") {
    return (
      <>
        <StoreHospitalView {...templateProps} />
        <LangToggle lang={lang} />
      </>
    );
  }

  const statusText = status.open
    ? store.open_24h === 1
      ? pickLang(lang, { en: "Open 24 hours", hi: "24 घंटे खुला", mr: "24 तास सुरू" })
      : pickLang(lang, { en: "Open now", hi: "अभी खुला है", mr: "सध्या सुरू" })
    : pickLang(lang, { en: "Closed now", hi: "अभी बंद है", mr: "सध्या बंद" });

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f7ff] bg-linear-to-b from-[#edf4ff] via-[#f7faff] to-white">
      {preview && (
        <div className="flex items-center justify-center gap-2 bg-brand-deep py-2 text-center text-xs font-semibold text-white">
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

      <StoreHero
        name={store.name}
        type={store.type}
        address={`${store.address}, ${store.district}, ${store.state} ${store.pincode}`}
        theme={theme ?? "#0d3b7a"}
        logoUrl={logo}
        photoUrl={heroCard || storePhoto}
        heroBgUrl={heroBg}
        lang={lang}
        badges={
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs sm:px-3 sm:text-xs ${
                status.open
                  ? "bg-white text-[#091c47]"
                  : "border border-white/20 bg-[#082664]/60 text-white backdrop-blur-md"
              }`}
            >
              <Clock className={`size-3 sm:size-3.5 ${status.open ? "text-[#16a34a]" : "text-red-400"}`} />
              {statusText}
            </span>
            {store.licence_verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:px-3 sm:text-xs">
                <BadgeCheck className="size-3 text-[#3ee984] sm:size-3.5" />{" "}
                {pickLang(lang, { en: "Licence verified", hi: "लाइसेंस सत्यापित", mr: "परवाना सत्यापित" })}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:px-3 sm:text-xs">
                <BadgeCheck className="size-3 text-[#3ee984] sm:size-3.5" />{" "}
                {pickLang(lang, { en: "Licence check pending", hi: "लाइसेंस जांच लंबित", mr: "परवाना तपासणी प्रलंबित" })}
              </span>
            )}
            {fresh ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:px-3 sm:text-xs">
                <Clock className="size-3 text-[#7dd3fc] sm:size-3.5" />{" "}
                {pickLang(lang, { en: "Stock updated this week", hi: "इस सप्ताह स्टॉक अपडेटेड", mr: "या आठवड्यात स्टॉक अपडेटेड" })}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-[11px] font-semibold text-white sm:px-3 sm:text-xs">
                <TriangleAlert className="size-3 sm:size-3.5" />{" "}
                {pickLang(lang, { en: "Weekly stock overdue", hi: "साप्ताहिक स्टॉक अपडेट बाकी", mr: "साप्ताहिक स्टॉक अपडेट बाकी" })}
              </span>
            )}
          </>
        }
        actions={
          <div className="grid w-full grid-cols-3 gap-2 sm:hidden">
            <a
              href={`tel:${store.phone}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-extrabold text-[#091c47] shadow-md transition active:scale-95"
            >
              <Phone className="size-3.5 text-[#1772d4]" /> {pickLang(lang, { en: "Call", hi: "कॉल", mr: "कॉल" })}
            </a>
            {store.whatsapp ? (
              <a
                href={`https://wa.me/91${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#3ee984]/40 bg-[#15803d]/80 px-3 py-2.5 text-xs font-bold text-white backdrop-blur-md transition active:scale-95"
              >
                <MessageCircle className="size-3.5 text-[#4ade80]" /> WhatsApp
              </a>
            ) : (
              <a
                href="#stock"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/12 px-3 py-2.5 text-xs font-bold text-white backdrop-blur-md transition active:scale-95"
              >
                <Pill className="size-3.5 text-[#3ee984]" /> {pickLang(lang, { en: "Stock", hi: "स्टॉक", mr: "स्टॉक" })}
              </a>
            )}
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/12 px-3 py-2.5 text-xs font-bold text-white backdrop-blur-md transition active:scale-95"
            >
              <Navigation className="size-3.5 text-[#7dd3fc]" /> {pickLang(lang, { en: "Map", hi: "मैप", mr: "नकाशा" })}
            </a>
          </div>
        }
        topActions={
          <StoreHeaderMenu phone={store.phone} whatsapp={store.whatsapp} mapUrl={mapUrl} />
        }
        photoNote={
          <span className="flex min-w-0 items-center gap-2.5">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="size-8 shrink-0 rounded-full object-cover ring-2 ring-[#dce8f7]" />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e6f0ff] text-xs font-extrabold text-[#1772d4]">
                {store.pharmacist_name.charAt(0)}
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-[9px] font-bold tracking-wider text-[#5b708f] uppercase">
                {pickLang(lang, { en: "Registered pharmacist", hi: "पंजीकृत फार्मासिस्ट", mr: "नोंदणीकृत फार्मासिस्ट" })}
              </span>
              <span className="block truncate text-xs font-extrabold text-[#091c47] sm:text-sm">
                {[store.pharmacist_name, store.pharmacist_qualification].filter(Boolean).join(", ")}
              </span>
            </span>
          </span>
        }
      />

      <main id="main" className="container-pp relative z-20 -mt-3 flex-1 pb-12 sm:-mt-6">
        {/* Summary cards — sleek 2+1 Bento layout on mobile/tablet portrait, 3-col on lg+ */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-3 lg:gap-4">
          <Summary
            Icon={FileBadge}
            label={pickLang(lang, { en: "Drug licence", hi: "ड्रग लाइसेंस", mr: "औषध परवाना" })}
            value={store.licence_20}
            sub={`${pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })} ${formatDate(store.licence_valid_until)}`}
            href="#licence"
          />
          <Summary
            Icon={UserRound}
            label={pickLang(lang, { en: "Pharmacist", hi: "फार्मासिस्ट", mr: "फार्मासिस्ट" })}
            value={store.pharmacist_name}
            sub={`${pickLang(lang, { en: "Reg. No.", hi: "पंजी. क्र.", mr: "नोंदणी क्र." })} ${store.pharmacist_reg_no}`}
            href="#pharmacist"
          />
          <Summary
            Icon={CalendarClock}
            label={pickLang(lang, { en: "Stock updated", hi: "स्टॉक अपडेट", mr: "स्टॉक अपडेट" })}
            value={
              store.last_published
                ? formatDate(store.last_published)
                : pickLang(lang, { en: "Not published yet", hi: "अभी प्रकाशित नहीं", mr: "अद्याप प्रकाशित नाही" })
            }
            sub={`${medicines} ${
              medicines === 1
                ? pickLang(lang, { en: "medicine listed", hi: "दवा सूचीबद्ध", mr: "औषध सूचीबद्ध" })
                : pickLang(lang, { en: "medicines listed", hi: "दवाइयां सूचीबद्ध", mr: "औषधे सूचीबद्ध" })
            }`}
            tone={fresh ? "ok" : "warn"}
            href="#stock"
            wideMobile
            className="col-span-2 lg:col-span-1"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:mt-7 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0 space-y-4 sm:space-y-6">
            <section
              className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
              id="stock"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#edf3fb] pb-3.5 sm:mb-5 sm:pb-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4] sm:size-10">
                    <Pill className="size-4.5 sm:size-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold tracking-tight text-[#091c47] sm:text-xl">
                      {pickLang(lang, { en: "Medicine stock & prices", hi: "दवाओं का स्टॉक और कीमतें", mr: "औषधांचा स्टॉक व दर" })}
                    </h2>
                    <p className="text-xs font-medium text-[#556987] sm:text-sm">
                      {medicines} {pickLang(lang, { en: "medicines", hi: "दवाइयां", mr: "औषधे" })} · {batches} {pickLang(lang, { en: "batches", hi: "बैच", mr: "बॅच" })}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:text-xs ${
                    fresh
                      ? "border-[#ccebd8] bg-[#effaf3] text-[#15803d]"
                      : "border-[#dce8f7] bg-[#f6faff] text-[#0d3c91]"
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${fresh ? "bg-[#16a34a]" : "bg-amber-500"}`} />
                  {store.last_published
                    ? `${pickLang(lang, { en: "Updated", hi: "अपडेटेड", mr: "अपडेटेड" })} ${formatDate(store.last_published)}`
                    : pickLang(lang, { en: "Not published yet", hi: "अभी प्रकाशित नहीं", mr: "अद्याप प्रकाशित नाही" })}
                </span>
              </div>
              <StockTable
                rows={stock}
                showPrice={store.show_selling_price === 1}
                showPtr={store.type === "Hospital / In-patient Pharmacy"}
                visibleCols={visibleCols}
                colOrder={colOrder}
              />
              <p className="mt-3.5 border-t border-[#edf3fb] pt-3 text-[11px] leading-relaxed font-medium text-[#5b708f] sm:text-xs">
                {pickLang(lang, {
                  en: "Prices as declared by the store for this week. Please confirm availability by phone.",
                  hi: "इस सप्ताह के लिए स्टोर द्वारा घोषित कीमतें। कृपया फोन पर उपलब्धता की पुष्टि करें।",
                  mr: "या आठवड्यासाठी स्टोअरने जाहीर केलेल्या किमती. कृपया फोनवरून उपलब्धतेची खात्री करा.",
                })}
              </p>
            </section>

            <section
              id="licence"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#edf3fb] pb-3.5 sm:pb-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4] sm:size-10">
                    <FileBadge className="size-4.5 sm:size-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold tracking-tight text-[#091c47] sm:text-xl">
                      {pickLang(lang, { en: "Drug licence", hi: "ड्रग लाइसेंस", mr: "औषध परवाना" })}
                    </h2>
                    <p className="text-xs font-medium text-[#556987] sm:text-sm">
                      {pickLang(lang, {
                        en: "Licence details as declared by the store.",
                        hi: "स्टोर द्वारा घोषित लाइसेंस विवरण।",
                        mr: "स्टोअरने जाहीर केलेला परवाना तपशील.",
                      })}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#dce8f7] bg-[#eef4ff] px-2.5 py-1 text-[11px] font-bold text-[#0d3c91] sm:px-3 sm:text-xs">
                  {store.type}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-[#e8eff9] overflow-hidden rounded-xl border border-[#e3ecf8] bg-[#f8fbff] text-sm sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
                <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3">
                  <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase sm:text-[11px]">
                    {pickLang(lang, { en: "Firm name", hi: "फर्म का नाम", mr: "फर्मचे नाव" })}
                  </dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#091c47] sm:text-sm">{store.firm_name || store.name}</dd>
                </div>
                {store.gstin && (
                  <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3">
                    <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase sm:text-[11px]">GSTIN</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-[#091c47] sm:text-sm">{store.gstin}</dd>
                  </div>
                )}
                <div className={`px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#edf3fb] sm:bg-[#f8fbff] sm:px-4 sm:py-3 ${store.gstin ? "sm:col-span-2" : ""}`}>
                  <dt className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase sm:text-[11px]">
                    {pickLang(lang, { en: "Licensed premises", hi: "लाइसेंस प्राप्त परिसर", mr: "परवानाधारक पत्ता" })}
                  </dt>
                  <dd className="mt-0.5 text-xs leading-relaxed font-bold text-[#091c47] sm:text-sm">
                    {licences[0]?.premises || `${store.address}, ${store.district} ${store.pincode}`}
                  </dd>
                </div>
              </dl>

              {/* Full-fit No-Swipe Licence Table on Mobile & Tablet (< xl) */}
              <div className="mt-3.5 overflow-hidden rounded-xl border border-[#dce8f7] bg-white xl:hidden">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-[10px] tracking-wider text-[#4b607e] uppercase">
                    <tr>
                      <th className="py-2.5 pr-1.5 pl-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Licence", hi: "लाइसेंस", mr: "परवाना" })}</th>
                      <th className="px-1.5 py-2.5 font-bold whitespace-nowrap">{pickLang(lang, { en: "Holder", hi: "धारक", mr: "धारक" })}</th>
                      <th className="py-2.5 pr-3 pl-1.5 text-right font-bold whitespace-nowrap">{pickLang(lang, { en: "Validity", hi: "वैधता", mr: "वैधता" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3fb]">
                    {licences.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 pr-1.5 pl-3 align-top">
                          <p className="font-mono text-[11px] font-bold whitespace-nowrap text-[#0d3c91]">{l.number}</p>
                          <span className="mt-1 inline-block rounded bg-[#eef4ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#091c47]">
                            {pickLang(lang, { en: "Form", hi: "फॉर्म", mr: "फॉर्म" })} {l.form}
                          </span>
                        </td>
                        <td className="px-1.5 py-2.5 align-top text-[11px] font-semibold text-[#091c47]">
                          {l.holder}
                        </td>
                        <td className="py-2.5 pr-3 pl-1.5 text-right align-top whitespace-nowrap">
                          <p className="text-[11px] font-medium text-[#465a78] tabular-nums">{formatDate(l.valid_until)}</p>
                          <div className="mt-1">
                            {store.licence_verified ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#1e8842]">
                                <BadgeCheck className="size-3" /> {pickLang(lang, { en: "Verified", hi: "सत्यापित", mr: "सत्यापित" })}
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                {pickLang(lang, { en: "Pending", hi: "लंबित", mr: "प्रलंबित" })}
                              </span>
                            )}
                          </div>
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

              {/* Desktop Full-Column No-Slide Licence Table (xl+) */}
              <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#dce8f7] bg-white xl:block">
                <table className="w-full border-collapse text-xs lg:text-sm">
                  <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-left text-[10.5px] tracking-wider text-[#4b607e] uppercase">
                    <tr>
                      <th className="py-3 pr-2 pl-4 font-bold whitespace-nowrap">{pickLang(lang, { en: "Licence number", hi: "लाइसेंस नंबर", mr: "परवाना क्रमांक" })}</th>
                      <th className="px-2.5 py-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Form", hi: "फॉर्म", mr: "फॉर्म" })}</th>
                      <th className="px-2.5 py-3 font-bold">{pickLang(lang, { en: "Holder", hi: "धारक", mr: "धारक" })}</th>
                      <th className="px-2.5 py-3 font-bold whitespace-nowrap">{pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })}</th>
                      <th className="py-3 pr-4 pl-2.5 font-bold whitespace-nowrap">{pickLang(lang, { en: "Status", hi: "स्थिति", mr: "स्थिती" })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3fb]">
                    {licences.map((l) => (
                      <tr key={l.id} className="hover:bg-[#f7faff]">
                        <td className="py-3 pr-2 pl-4 font-mono text-xs font-bold whitespace-nowrap text-[#0d3c91]">{l.number}</td>
                        <td className="px-2.5 py-3 font-semibold whitespace-nowrap text-[#091c47]">{l.form}</td>
                        <td className="px-2.5 py-3 font-medium text-[#465a78] break-words">{l.holder}</td>
                        <td className="px-2.5 py-3 whitespace-nowrap text-[#465a78] tabular-nums">{formatDate(l.valid_until)}</td>
                        <td className="py-3 pr-4 pl-2.5 whitespace-nowrap">
                          {store.licence_verified ? (
                            <span className="chip bg-[#e6f7ec] text-[#1e8842] whitespace-nowrap"><BadgeCheck /> {pickLang(lang, { en: "Verified", hi: "सत्यापित", mr: "सत्यापित" })}</span>
                          ) : (
                            <span className="chip bg-slate-100 text-slate-600 whitespace-nowrap">{pickLang(lang, { en: "Pending", hi: "लंबित", mr: "प्रलंबित" })}</span>
                          )}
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

            <section
              id="complaint"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex items-center gap-2.5 border-b border-[#edf3fb] pb-3.5 sm:mb-5 sm:gap-3 sm:pb-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4] sm:size-10">
                  <MessageCircle className="size-4.5 sm:size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold tracking-tight text-[#091c47] sm:text-xl">
                    {pickLang(lang, { en: "Enquiry, feedback or complaint", hi: "पूछताछ, सुझाव या शिकायत", mr: "चौकशी, अभिप्राय किंवा तक्रार" })}
                  </h2>
                  <p className="text-xs font-medium text-[#556987] sm:text-sm">
                    {pickLang(lang, { en: "Your message goes straight to the store owner.", hi: "आपका संदेश सीधे स्टोर मालिक तक जाता है।", mr: "तुमचा संदेश थेट स्टोअर मालकाकडे जातो." })}
                  </p>
                </div>
              </div>
              <ComplaintForm slug={store.slug} />
            </section>
          </div>

          <aside className="space-y-4 sm:space-y-6">
            <section
              id="pharmacist"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-5"
            >
              <h2 className="flex items-center gap-2.5 border-b border-[#edf3fb] pb-3 text-[15px] font-extrabold text-[#091c47] sm:text-base">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4] sm:size-9">
                  <Stethoscope className="size-4" />
                </span>
                {pickLang(lang, { en: "Registered pharmacist", hi: "पंजीकृत फार्मासिस्ट", mr: "नोंदणीकृत फार्मासिस्ट" })}
              </h2>
              <div className="mt-3.5 flex items-center gap-3.5 sm:mt-4">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={`Photo of ${store.pharmacist_name}`} className="size-14 shrink-0 rounded-2xl object-cover ring-1 ring-[#dce8f7] sm:size-15" />
                ) : (
                  <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#eef4ff] text-lg font-extrabold text-[#0d3c91] ring-1 ring-[#dce8f7] sm:size-14 sm:text-xl">
                    {store.pharmacist_name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[#091c47] sm:text-base">{store.pharmacist_name}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1e8842] sm:text-xs">
                    {store.pharmacist_qualification}
                  </span>
                </div>
              </div>
              <dl className="mt-3.5 space-y-2 rounded-xl border border-[#edf3fb] bg-[#f8fbff] p-3 text-xs sm:mt-4 sm:rounded-2xl sm:p-3.5 sm:text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Reg. No.", hi: "पंजी. क्र.", mr: "नोंदणी क्र." })}</dt>
                  <dd className="text-right font-bold text-[#091c47]">{store.pharmacist_reg_no}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                  <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Council", hi: "परिषद", mr: "परिषद" })}</dt>
                  <dd className="text-right font-medium text-[#091c47]">{store.pharmacist_council}</dd>
                </div>
                {store.pharmacist_valid_until && (
                  <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                    <dt className="font-medium text-[#5b708f]">{pickLang(lang, { en: "Valid until", hi: "वैधता", mr: "वैधता" })}</dt>
                    <dd className="text-right font-medium text-[#091c47] tabular-nums">{formatDate(store.pharmacist_valid_until)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section
              id="timing"
              className="rounded-2xl border border-[#dce8f7] bg-white p-4 shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl sm:p-5"
            >
              <h2 className="flex items-center gap-2.5 border-b border-[#edf3fb] pb-3 text-[15px] font-extrabold text-[#091c47] sm:text-base">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4] sm:size-9">
                  <Clock className="size-4" />
                </span>
                {pickLang(lang, { en: "Store timing", hi: "स्टोर का समय", mr: "स्टोअरची वेळ" })}
              </h2>
              <ul className="mt-3 divide-y divide-[#edf3fb] text-xs sm:mt-4 sm:text-sm">
                {DAYS.map((d, i) => {
                  const h = hours[i];
                  const isOpen24 = Boolean(store.open_24h);
                  const isClosed = !isOpen24 && Boolean(h.closed);
                  const value = isOpen24
                    ? pickLang(lang, { en: "Open 24 hours", hi: "24 घंटे खुला", mr: "24 तास सुरू" })
                    : isClosed
                      ? pickLang(lang, { en: "Closed", hi: "बंद", mr: "बंद" })
                      : `${formatTime(h.open)} – ${formatTime(h.close)}`;
                  return (
                    <li key={d} className="flex items-center justify-between py-2 sm:py-2.5">
                      <span className="font-medium text-[#556987]">{pickLang(lang, DAY_LABELS[i] ?? { en: d, hi: d, mr: d })}</span>
                      <span
                        className={
                          isClosed
                            ? "font-bold text-red-600"
                            : isOpen24
                              ? "rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1e8842] sm:text-xs"
                              : "font-bold text-[#091c47] tabular-nums"
                        }
                      >
                        {value}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#dce8f7] bg-white text-center shadow-[0_14px_40px_-24px_rgba(13,59,122,0.16)] sm:rounded-3xl">
              <div className="h-1 w-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
              <div className="p-4 sm:p-5">
                <h2 className="text-[15px] font-extrabold text-[#091c47] sm:text-base">
                  {pickLang(lang, { en: "Scan to open this page", hi: "यह पेज खोलने के लिए स्कैन करें", mr: "हे पान उघडण्यासाठी स्कॅन करा" })}
                </h2>
                <div className="mx-auto mt-3.5 inline-block rounded-2xl border border-[#dce8f7] bg-[#f8fbff] p-3 sm:mt-4 sm:p-3.5">
                  <div className="w-32 [&_svg]:h-auto [&_svg]:w-full sm:w-36" dangerouslySetInnerHTML={{ __html: qr }} />
                </div>
                <p className="mt-3 inline-block max-w-full truncate rounded-full bg-[#f4f8ff] px-3 py-1 font-mono text-[11px] font-semibold text-[#0d3c91]">
                  {displayUrl(store.slug, store.custom_domain, store.domain_verified)}
                </p>
                <div>
                  <Link
                    href={`/s/${store.slug}/poster`}
                    className="btn mt-3.5 w-full rounded-xl border border-[#dce8f7] bg-white text-xs font-bold text-[#091c47] shadow-2xs hover:border-[#1772d4] hover:text-[#0d3c91] sm:mt-4"
                  >
                    <Printer className="size-4 text-[#1772d4]" />{" "}
                    {pickLang(lang, { en: "Print counter poster", hi: "काउंटर पोस्टर प्रिंट करें", mr: "काउंटर पोस्टर प्रिंट करा" })}
                  </Link>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <footer className="border-t border-[#dce8f7] bg-white/95 pb-14 sm:pb-6">
        <div className="container-pp flex flex-col items-center justify-between gap-2.5 py-5 pr-14 text-center text-xs text-[#556987] sm:flex-row sm:gap-3 sm:pr-24 sm:text-left sm:text-sm">
          <a href={SITE_URL} className="flex items-center gap-2 font-bold text-[#091c47]">
            <LogoMark className="size-6 sm:size-7" /> {pickLang(lang, { en: `Powered by ${BRAND.name}`, hi: `${BRAND.name} द्वारा संचालित`, mr: `${BRAND.name} द्वारे संचालित` })}
          </a>
          <span>
            {pickLang(lang, {
              en: "Disclosure page of a licensed medical store · Medicines are not sold online here",
              hi: "लाइसेंस प्राप्त मेडिकल स्टोर का विवरण पेज · यहाँ ऑनलाइन दवाइयां नहीं बेची जाती हैं",
              mr: "परवानाधारक मेडिकल स्टोअरचे तपशील पान · येथे ऑनलाइन औषधे विकली जात नाहीत",
            })}
          </span>
        </div>
      </footer>
      <LangToggle lang={lang} />
    </div>
  );
}

function Summary({
  Icon, label, value, sub, tone = "ok", href, wideMobile = false, className = "",
}: {
  Icon: typeof Pill; label: string; value: string; sub: string; tone?: "ok" | "warn"; href?: string; wideMobile?: boolean; className?: string;
}) {
  const layoutCls = wideMobile
    ? "flex-row items-center gap-3 lg:gap-4"
    : "flex-col items-stretch gap-2.5 lg:flex-row lg:items-center lg:gap-4";

  const inner = wideMobile ? (
    <>
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl lg:size-12 lg:rounded-2xl ${
          tone === "ok" ? "bg-[#eef4ff] text-[#1772d4]" : "bg-amber-50 text-amber-600"
        }`}
      >
        <Icon className="size-4.5 lg:size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase lg:text-[11px]">{label}</p>
        <p className="mt-0.5 truncate text-[15px] font-extrabold text-[#091c47] sm:text-base lg:text-lg">{value}</p>
        <p className="truncate text-xs font-medium text-[#556987]">{sub}</p>
      </div>
      {href && <ChevronRight className="size-4 shrink-0 text-[#1772d4]/65 transition group-hover:translate-x-0.5 group-hover:text-[#0d3c91]" />}
    </>
  ) : (
    <>
      <div className="flex items-center justify-between lg:contents">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl lg:size-12 lg:rounded-2xl ${
            tone === "ok" ? "bg-[#eef4ff] text-[#1772d4]" : "bg-red-50 text-red-600"
          }`}
        >
          <Icon className="size-4 lg:size-5" />
        </span>
        {href && <ChevronRight className="size-4 shrink-0 text-[#1772d4]/65 transition group-hover:translate-x-0.5 group-hover:text-[#0d3c91] lg:order-last" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold tracking-wider text-[#5b708f] uppercase lg:text-[11px]">{label}</p>
        <p className="mt-0.5 truncate text-sm font-extrabold text-[#091c47] sm:text-base lg:text-lg">{value}</p>
        <p className="truncate text-[11px] font-medium text-[#556987] sm:text-xs">{sub}</p>
      </div>
    </>
  );

  const cls =
    `group flex ${layoutCls} rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_12px_32px_-20px_rgba(13,59,122,0.18)] transition hover:border-[#b9d4f5] hover:shadow-[0_18px_40px_-22px_rgba(13,59,122,0.22)] sm:p-4 lg:p-5 ${className}`;

  return href ? (
    <a href={href} className={cls}>{inner}</a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
