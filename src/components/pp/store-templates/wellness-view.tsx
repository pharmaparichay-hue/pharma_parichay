import Link from "next/link";
import {
  BadgeCheck, CalendarClock, ChevronRight, Clock, Eye, FileBadge, MapPin, MessageCircle, Navigation, Phone, Pill, Printer, ShieldCheck, Sparkles, Stethoscope, TriangleAlert, UserRound,
} from "lucide-react";
import { BRAND, displayUrl, formatDate, formatTime, SITE_URL } from "@/lib/brand";
import { DAYS } from "@/lib/setup";
import { LogoMark } from "@/components/pp/logo";
import { StockTable } from "@/components/pp/stock-table";
import { ComplaintForm } from "@/components/pp/complaint-form";
import type { StoreTemplateProps } from "./types";

/**
 * Template 2 (`arogya-wellness-chemist` · Pharmacy Chain):
 * Botanical Emerald & Ivory Editorial Storefront UI.
 * Distinct white sticky action header, reversed image-left botanical split hero,
 * embedded emerald KPI bar, and left-sidebar layout.
 */
export function StoreWellnessView({
  store, preview, licences, hours, logo, photo, showcasePhoto, heroBg, status, stock, fresh, qr, mapUrl, batches, medicines,
}: StoreTemplateProps) {
  const words = store.name.trim().split(/\s+/).filter(Boolean);
  const lead = words.length > 1 ? words.slice(0, -1).join(" ") : store.name;
  const tail = words.length > 1 ? words[words.length - 1] : null;
  const fullAddress = `${store.address}, ${store.district}, ${store.state} ${store.pincode}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#f5fbf8] text-[#0b2522]">
      {preview && (
        <div className="flex items-center justify-center gap-2 bg-[#064e3b] py-2 text-center text-xs font-semibold text-white">
          <Eye className="size-4" /> Preview: only you can see this page until you publish it.
        </div>
      )}
      {store.is_sample === 1 && (
        <div className="bg-amber-50 py-2 text-center text-xs font-semibold text-amber-800">
          Sample store for demonstration. Details and licence numbers are not real.
        </div>
      )}

      {/* Clean Light Editorial Top Bar (distinct from Store 1's dark full-bleed header) */}
      <div className="sticky top-0 z-30 border-b border-[#cde7dc] bg-white/95 backdrop-blur-md">
        <div className="container-pp flex items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#cde7dc] bg-[#f1faf6] p-1 shadow-2xs sm:size-11">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt={`${store.name} logo`} className="size-full object-contain" />
              ) : (
                <span className="text-base font-extrabold text-[#064e3b]">{store.name.charAt(0)}</span>
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-[#042f2e] sm:text-base">
                {store.name}
              </p>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span className="text-[#0f766e]">{store.type}</span>
                <span className="text-[#9bc7b8]">·</span>
                <span className={status.open ? "text-[#059669]" : "text-red-600"}>{status.text}</span>
              </div>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <a
              href={`tel:${store.phone}`}
              className="btn rounded-full bg-[#065f46] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#064e3b]"
            >
              <Phone className="size-3.5" /> Call store
            </a>
            {store.whatsapp && (
              <a
                href={`https://wa.me/91${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-2 text-xs font-bold text-[#065f46] hover:bg-[#d1fae5]"
              >
                <MessageCircle className="size-3.5" /> WhatsApp
              </a>
            )}
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn rounded-full border border-[#cde7dc] bg-white px-4 py-2 text-xs font-bold text-[#042f2e] hover:border-[#0f766e]"
            >
              <Navigation className="size-3.5 text-[#0f766e]" /> Directions
            </a>
          </div>

          <a
            href={`tel:${store.phone}`}
            className="btn shrink-0 rounded-full bg-[#065f46] px-3.5 py-2 text-xs font-bold text-white sm:hidden"
          >
            <Phone className="size-3.5" /> Call
          </a>
        </div>
      </div>

      {/* Botanical Emerald Split Editorial Hero */}
      <header className="relative overflow-hidden bg-linear-to-br from-[#022c22] via-[#064e3b] to-[#0f766e] text-white">
        {heroBg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroBg} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-20 mix-blend-luminosity" />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 size-[32rem] rounded-full bg-[#34d399]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 size-96 rounded-full bg-[#2dd4bf]/14 blur-3xl"
        />

        <div className="container-pp relative py-7 sm:py-12 lg:py-14">
          <div className="grid items-center gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-10">
            {/* Showcase Frame on LEFT on desktop */}
            <div className="order-2 lg:order-1">
              <div className="relative rounded-3xl border border-white/25 bg-white/10 p-2 shadow-[0_28px_70px_-20px_rgba(2,44,34,0.7)] backdrop-blur-xl sm:rounded-[2rem]">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.2rem] bg-[#042f2e] sm:aspect-[4/3] sm:rounded-[1.5rem]">
                  {showcasePhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={showcasePhoto} alt={`${store.name} exterior`} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
                      <span className="flex size-16 items-center justify-center rounded-2xl bg-white/95 text-[#065f46] shadow-lg">
                        <Sparkles className="size-8" />
                      </span>
                      <span className="text-sm font-bold text-[#a7f3d0]">Verified Wellness Outlet</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-[#022c22]/85 via-[#022c22]/30 to-transparent" />

                  <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 px-3 py-2 text-[#042f2e] shadow-lg backdrop-blur sm:right-auto sm:bottom-3.5 sm:left-3.5">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="size-8 shrink-0 rounded-full object-cover ring-2 ring-[#a7f3d0]" />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d1fae5] text-xs font-extrabold text-[#065f46]">
                        {store.pharmacist_name.charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-[9px] font-extrabold tracking-wider text-[#0f766e] uppercase">Lead Pharmacist</p>
                      <p className="truncate text-xs font-extrabold text-[#042f2e]">
                        {[store.pharmacist_name, store.pharmacist_qualification].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Info + Inline Glass KPIs on RIGHT */}
            <div className="order-1 min-w-0 lg:order-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/35 bg-[#065f46]/80 px-3 py-1 text-[11px] font-bold tracking-wider text-[#a7f3d0] uppercase">
                  <ShieldCheck className="size-3.5 text-[#34d399]" />
                  {store.type}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#064e3b] shadow-xs">
                  <Clock className="size-3.5 text-[#059669]" />
                  {status.text}
                </span>
                {fresh ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white">
                    <BadgeCheck className="size-3.5 text-[#6ee7b7]" /> Stock Updated
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-3 py-1 text-[11px] font-semibold text-white">
                    <TriangleAlert className="size-3.5" /> Stock Overdue
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-[1.85rem] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-[3.1rem]">
                {lead}
                {tail && (
                  <>
                    {" "}
                    <span className="bg-linear-to-r from-[#6ee7b7] to-[#a7f3d0] bg-clip-text text-transparent">
                      {tail}
                    </span>
                  </>
                )}
              </h1>

              <p className="mt-3.5 inline-flex w-full items-start gap-2.5 rounded-2xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 text-xs leading-relaxed text-[#ecfdf5] backdrop-blur-sm sm:w-auto sm:text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#6ee7b7]" />
                <span>{fullAddress}</span>
              </p>

              {/* Mobile Quick Actions */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:hidden">
                <a
                  href={`tel:${store.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 text-xs font-extrabold text-[#064e3b] shadow-md"
                >
                  <Phone className="size-3.5 text-[#059669]" /> Call
                </a>
                {store.whatsapp ? (
                  <a
                    href={`https://wa.me/91${store.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#34d399]/40 bg-[#059669]/60 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="size-3.5 text-[#a7f3d0]" /> WhatsApp
                  </a>
                ) : (
                  <a
                    href="#stock"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 py-2.5 text-xs font-bold text-white"
                  >
                    <Pill className="size-3.5" /> Stock
                  </a>
                )}
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 py-2.5 text-xs font-bold text-white"
                >
                  <Navigation className="size-3.5 text-[#6ee7b7]" /> Map
                </a>
              </div>

              {/* Embedded Metric Strip inside Hero (no floating overlap strip below) */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <a
                  href="#licence"
                  className="group rounded-2xl border border-white/18 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/16"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#a7f3d0] uppercase">Drug Licence</p>
                  <p className="mt-1 truncate font-mono text-xs font-extrabold text-white sm:text-sm">{store.licence_20}</p>
                  <p className="mt-0.5 text-[10px] text-white/75">Valid {formatDate(store.licence_valid_until)}</p>
                </a>
                <a
                  href="#pharmacist"
                  className="group rounded-2xl border border-white/18 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/16"
                >
                  <p className="text-[10px] font-bold tracking-wider text-[#a7f3d0] uppercase">Pharmacist</p>
                  <p className="mt-1 truncate text-xs font-extrabold text-white sm:text-sm">{store.pharmacist_name}</p>
                  <p className="mt-0.5 text-[10px] text-white/75">Reg. {store.pharmacist_reg_no}</p>
                </a>
                <a
                  href="#stock"
                  className="col-span-2 flex items-center justify-between rounded-2xl border border-white/18 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/16 sm:col-span-1 sm:block"
                >
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-[#a7f3d0] uppercase">Catalogue</p>
                    <p className="mt-1 text-xs font-extrabold text-white sm:text-sm">{medicines} Medicines</p>
                    <p className="mt-0.5 text-[10px] text-white/75">
                      {store.last_published ? `Updated ${formatDate(store.last_published)}` : "Not published yet"}
                    </p>
                  </div>
                  <ChevronRight className="size-4 text-[#a7f3d0] sm:hidden" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content — Reversed Executive Layout: Left Sidebar (QR, Pharmacist, Hours) + Right Stock & Compliance */}
      <main id="main" className="container-pp flex-1 py-6 sm:py-9">
        <div className="grid gap-5 sm:gap-7 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* LEFT SIDEBAR */}
          <aside className="order-2 space-y-5 lg:order-1">
            <section
              id="pharmacist"
              className="rounded-2xl border border-[#cde7dc] bg-white p-4 shadow-[0_14px_38px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl sm:p-5"
            >
              <div className="flex items-center gap-2.5 border-b border-[#e5f3ec] pb-3">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
                  <Stethoscope className="size-4" />
                </span>
                <h2 className="text-[15px] font-extrabold text-[#042f2e]">Pharmacist in-charge</h2>
              </div>
              <div className="mt-4 flex items-center gap-3.5">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={store.pharmacist_name} className="size-14 shrink-0 rounded-2xl object-cover ring-2 ring-[#a7f3d0]" />
                ) : (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#d1fae5] text-xl font-extrabold text-[#065f46]">
                    {store.pharmacist_name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-extrabold text-[#042f2e]">{store.pharmacist_name}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-bold text-[#059669] ring-1 ring-[#a7f3d0]">
                    {store.pharmacist_qualification}
                  </span>
                </div>
              </div>
              <dl className="mt-4 space-y-2 rounded-2xl border border-[#e5f3ec] bg-[#f7fcfa] p-3.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="font-medium text-[#4e726b]">Reg. No.</dt>
                  <dd className="font-bold text-[#042f2e]">{store.pharmacist_reg_no}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#e5f3ec] pt-2">
                  <dt className="font-medium text-[#4e726b]">Council</dt>
                  <dd className="text-right font-medium text-[#042f2e]">{store.pharmacist_council}</dd>
                </div>
                {store.pharmacist_valid_until && (
                  <div className="flex justify-between gap-3 border-t border-[#e5f3ec] pt-2">
                    <dt className="font-medium text-[#4e726b]">Valid until</dt>
                    <dd className="font-medium text-[#042f2e] tabular-nums">{formatDate(store.pharmacist_valid_until)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section
              id="timing"
              className="rounded-2xl border border-[#cde7dc] bg-white p-4 shadow-[0_14px_38px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl sm:p-5"
            >
              <div className="flex items-center gap-2.5 border-b border-[#e5f3ec] pb-3">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
                  <Clock className="size-4" />
                </span>
                <h2 className="text-[15px] font-extrabold text-[#042f2e]">Outlet hours</h2>
              </div>
              <ul className="mt-3 divide-y divide-[#eef7f3] text-xs sm:text-sm">
                {DAYS.map((d, i) => {
                  const h = hours[i];
                  const val = store.open_24h ? "Open 24 hours" : h.closed ? "Closed" : `${formatTime(h.open)} – ${formatTime(h.close)}`;
                  return (
                    <li key={d} className="flex items-center justify-between py-2">
                      <span className="font-medium text-[#4e726b]">{d}</span>
                      <span
                        className={
                          val === "Closed"
                            ? "font-bold text-red-600"
                            : val === "Open 24 hours"
                              ? "rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-bold text-[#059669]"
                              : "font-bold text-[#042f2e] tabular-nums"
                        }
                      >
                        {val}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#cde7dc] bg-white text-center shadow-[0_14px_38px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl">
              <div className="h-1.5 w-full bg-linear-to-r from-[#064e3b] via-[#059669] to-[#2dd4bf]" />
              <div className="p-5">
                <h2 className="text-[15px] font-extrabold text-[#042f2e]">Store QR Pass</h2>
                <div className="mx-auto mt-3.5 inline-block rounded-2xl border border-[#cde7dc] bg-[#f7fcfa] p-3">
                  <div className="w-32 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
                </div>
                <p className="mt-3 inline-block max-w-full truncate rounded-full bg-[#ecfdf5] px-3 py-1 font-mono text-[11px] font-semibold text-[#065f46]">
                  {displayUrl(store.slug, store.custom_domain, store.domain_verified)}
                </p>
                <Link
                  href={`/s/${store.slug}/poster`}
                  className="btn mt-4 w-full rounded-xl border border-[#cde7dc] bg-white text-xs font-bold text-[#042f2e] hover:border-[#059669] hover:text-[#065f46]"
                >
                  <Printer className="size-4 text-[#059669]" /> Print counter poster
                </Link>
              </div>
            </section>
          </aside>

          {/* RIGHT MAIN COLUMN */}
          <div className="order-1 min-w-0 space-y-5 sm:space-y-6 lg:order-2">
            <section
              id="stock"
              className="rounded-2xl border border-[#cde7dc] bg-white p-3.5 shadow-[0_16px_44px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e5f3ec] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
                    <Pill className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#042f2e] sm:text-xl">Medicine stock &amp; prices</h2>
                    <p className="text-xs font-medium text-[#4e726b] sm:text-sm">
                      {medicines} medicines · {batches} batches
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1 text-xs font-bold text-[#065f46]">
                  <CalendarClock className="size-3.5" />
                  {store.last_published ? `Updated ${formatDate(store.last_published)}` : "Not published yet"}
                </span>
              </div>
              <StockTable
                rows={stock}
                showPrice={store.show_selling_price === 1}
                showPtr={store.type === "Hospital / In-patient Pharmacy"}
              />
              <p className="mt-3.5 border-t border-[#e5f3ec] pt-3 text-xs font-medium text-[#4e726b]">
                Prices as declared by the outlet for this week. Please confirm availability by phone.
              </p>
            </section>

            <section
              id="licence"
              className="rounded-2xl border border-[#cde7dc] bg-white p-4 shadow-[0_16px_44px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5f3ec] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
                    <FileBadge className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#042f2e] sm:text-xl">Drug licence &amp; registration</h2>
                    <p className="text-xs font-medium text-[#4e726b] sm:text-sm">Official regulatory disclosures</p>
                  </div>
                </div>
                <span className="rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1 text-xs font-bold text-[#065f46]">
                  {store.type}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-[#e5f3ec] overflow-hidden rounded-xl border border-[#d7ede4] bg-[#f7fcfa] text-sm sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
                <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#e5f3ec] sm:bg-[#f7fcfa] sm:px-4 sm:py-3">
                  <dt className="text-[10px] font-bold tracking-wider text-[#4e726b] uppercase">Firm name</dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#042f2e] sm:text-sm">{store.firm_name || store.name}</dd>
                </div>
                {store.gstin && (
                  <div className="px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#e5f3ec] sm:bg-[#f7fcfa] sm:px-4 sm:py-3">
                    <dt className="text-[10px] font-bold tracking-wider text-[#4e726b] uppercase">GSTIN</dt>
                    <dd className="mt-0.5 font-mono text-xs font-bold text-[#042f2e] sm:text-sm">{store.gstin}</dd>
                  </div>
                )}
                <div className={`px-3.5 py-2.5 sm:rounded-2xl sm:border sm:border-[#e5f3ec] sm:bg-[#f7fcfa] sm:px-4 sm:py-3 ${store.gstin ? "sm:col-span-2" : ""}`}>
                  <dt className="text-[10px] font-bold tracking-wider text-[#4e726b] uppercase">Licensed premises</dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#042f2e] sm:text-sm">
                    {licences[0]?.premises || `${store.address}, ${store.district} ${store.pincode}`}
                  </dd>
                </div>
              </dl>

              {/* Mobile + Tablet Full-Fit Licence Table */}
              <div className="mt-3.5 overflow-hidden rounded-xl border border-[#cde7dc] bg-white xl:hidden">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="border-b border-[#cde7dc] bg-[#f1faf6] text-[10px] tracking-wider text-[#4e726b] uppercase">
                    <tr>
                      <th className="py-2.5 pr-1.5 pl-3 font-bold whitespace-nowrap">Licence</th>
                      <th className="px-1.5 py-2.5 font-bold whitespace-nowrap">Holder</th>
                      <th className="py-2.5 pr-3 pl-1.5 text-right font-bold whitespace-nowrap">Validity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef7f3]">
                    {licences.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 pr-1.5 pl-3 align-top">
                          <p className="font-mono text-[11px] font-bold whitespace-nowrap text-[#065f46]">{l.number}</p>
                          <span className="mt-1 inline-block rounded bg-[#ecfdf5] px-1.5 py-0.5 text-[10px] font-semibold text-[#042f2e]">
                            Form {l.form}
                          </span>
                        </td>
                        <td className="px-1.5 py-2.5 align-top text-[11px] font-semibold text-[#042f2e]">
                          {l.holder}
                        </td>
                        <td className="py-2.5 pr-3 pl-1.5 text-right align-top whitespace-nowrap">
                          <p className="text-[11px] font-medium text-[#4e726b] tabular-nums">{formatDate(l.valid_until)}</p>
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                            <UserRound className="size-2.5" /> {store.licence_verified ? "Verified" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {licences.length === 0 && (
                  <p className="px-4 py-4 text-center text-xs font-medium text-[#4e726b]">
                    Licence details are available in the summary above ({store.licence_20}).
                  </p>
                )}
              </div>

              {/* Desktop Full-Fit Licence Table */}
              <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#cde7dc] bg-white xl:block">
                <table className="w-full border-collapse text-xs lg:text-sm">
                  <thead className="border-b border-[#cde7dc] bg-[#f1faf6] text-left text-[10.5px] tracking-wider text-[#4e726b] uppercase">
                    <tr>
                      <th className="py-3 pr-2 pl-4 font-bold whitespace-nowrap">Licence number</th>
                      <th className="px-2.5 py-3 font-bold whitespace-nowrap">Form</th>
                      <th className="px-2.5 py-3 font-bold">Holder</th>
                      <th className="px-2.5 py-3 font-bold whitespace-nowrap">Valid until</th>
                      <th className="py-3 pr-4 pl-2.5 font-bold whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef7f3]">
                    {licences.map((l) => (
                      <tr key={l.id} className="hover:bg-[#f7fcfa]">
                        <td className="py-3 pr-2 pl-4 font-mono text-xs font-bold whitespace-nowrap text-[#065f46]">{l.number}</td>
                        <td className="px-2.5 py-3 font-semibold whitespace-nowrap text-[#042f2e]">{l.form}</td>
                        <td className="px-2.5 py-3 font-medium text-[#4e726b] break-words">{l.holder}</td>
                        <td className="px-2.5 py-3 whitespace-nowrap text-[#4e726b] tabular-nums">{formatDate(l.valid_until)}</td>
                        <td className="py-3 pr-4 pl-2.5 whitespace-nowrap">
                          {store.licence_verified ? (
                            <span className="chip bg-[#ecfdf5] text-[#059669]"><BadgeCheck /> Verified</span>
                          ) : (
                            <span className="chip bg-slate-100 text-slate-600">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {licences.length === 0 && (
                  <p className="px-4 py-4 text-center text-xs font-medium text-[#4e726b]">
                    Licence details are available in the summary above ({store.licence_20}).
                  </p>
                )}
              </div>
            </section>

            <section
              id="complaint"
              className="rounded-2xl border border-[#cde7dc] bg-white p-4 shadow-[0_16px_44px_-24px_rgba(4,47,46,0.16)] sm:rounded-3xl sm:p-6"
            >
              <div className="mb-4 flex items-center gap-3 border-b border-[#e5f3ec] pb-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#059669]">
                  <MessageCircle className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#042f2e] sm:text-xl">Customer enquiry &amp; feedback</h2>
                  <p className="text-xs font-medium text-[#4e726b] sm:text-sm">Direct message to the pharmacy chain desk</p>
                </div>
              </div>
              <ComplaintForm slug={store.slug} />
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#cde7dc] bg-white pb-14 sm:pb-6">
        <div className="container-pp flex flex-col items-center justify-between gap-2.5 py-5 pr-14 text-center text-xs text-[#4e726b] sm:flex-row sm:pr-24 sm:text-left sm:text-sm">
          <a href={SITE_URL} className="flex items-center gap-2 font-bold text-[#042f2e]">
            <LogoMark className="size-6 sm:size-7" /> Powered by {BRAND.name}
          </a>
          <span>Official pharmacy disclosure portal · Medicines are not sold online here</span>
        </div>
      </footer>
    </div>
  );
}
