import Link from "next/link";
import {
  BadgeCheck, CalendarClock, ChevronRight, Clock, Eye, FileBadge, MessageCircle, Pill, Printer, Stethoscope, TriangleAlert, UserRound,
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
import type { Lang } from "@/lib/i18n";

/** Shared public mini-website view rendered by both `/s/[slug]` and custom-domain `/d/[domain]` routes. */
export async function StorePageView({ store, preview }: { store: StoreListItem; preview: boolean; lang?: Lang }) {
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

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f7ff] bg-linear-to-b from-[#edf4ff] via-[#f7faff] to-white">
      {preview && (
        <div className="flex items-center justify-center gap-2 bg-brand-deep py-2 text-center text-xs font-semibold text-white">
          <Eye className="size-4" /> Preview: only you can see this page until you publish it.
        </div>
      )}
      {store.is_sample === 1 && (
        <div className="bg-amber-50 py-2 text-center text-xs font-semibold text-amber-800">
          Sample store for demonstration. Details and licence numbers are not real.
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
        badges={
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${
                status.open
                  ? "bg-white text-[#091c47]"
                  : "border border-white/20 bg-[#082664]/60 text-white backdrop-blur-md"
              }`}
            >
              <Clock className={`size-3.5 ${status.open ? "text-[#16a34a]" : "text-red-400"}`} />
              {status.text}
            </span>
            {store.licence_verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                <BadgeCheck className="size-3.5 text-[#3ee984]" /> Licence verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                <BadgeCheck className="size-3.5 text-[#3ee984]" /> Licence check pending
              </span>
            )}
            {fresh ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#082664]/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                <Clock className="size-3.5 text-[#7dd3fc]" /> Stock updated this week
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-3 py-1 text-xs font-semibold text-white">
                <TriangleAlert className="size-3.5" /> Weekly stock overdue
              </span>
            )}
          </>
        }
        topActions={
          <StoreHeaderMenu phone={store.phone} whatsapp={store.whatsapp} mapUrl={mapUrl} />
        }
        photoNote={
          <span className="flex items-center gap-2.5">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="size-8 rounded-full object-cover ring-2 ring-[#dce8f7]" />
            ) : (
              <span className="flex size-8 items-center justify-center rounded-full bg-[#e6f0ff] text-xs font-extrabold text-[#1772d4]">
                {store.pharmacist_name.charAt(0)}
              </span>
            )}
            <span>
              <span className="block text-[9px] font-bold tracking-wider text-[#5b708f] uppercase">
                Registered pharmacist
              </span>
              <span className="block text-xs font-extrabold text-[#091c47] sm:text-sm">
                {[store.pharmacist_name, store.pharmacist_qualification].filter(Boolean).join(", ")}
              </span>
            </span>
          </span>
        }
      />

      <main id="main" className="container-pp relative z-20 -mt-4 flex-1 pb-12 sm:-mt-6">
        {/* Summary cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Summary
            Icon={FileBadge}
            label="Drug licence"
            value={store.licence_20}
            sub={`Valid until ${formatDate(store.licence_valid_until)}`}
            href="#licence"
          />
          <Summary
            Icon={UserRound}
            label="Registered pharmacist"
            value={store.pharmacist_name}
            sub={`Reg. No. ${store.pharmacist_reg_no}`}
            href="#pharmacist"
          />
          <Summary
            Icon={CalendarClock}
            label="Stock last updated"
            value={formatDate(store.last_published)}
            sub={`${medicines} medicines listed`}
            tone={fresh ? "ok" : "warn"}
            href="#stock"
          />
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0 space-y-6">
            <section
              className="rounded-3xl border border-[#dce8f7] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)] sm:p-6"
              id="stock"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4]">
                    <Pill className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-[#091c47] sm:text-xl">Medicine stock &amp; prices</h2>
                    <p className="text-xs font-medium text-[#556987] sm:text-sm">
                      {medicines} medicines · {batches} batches
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#dce8f7] bg-[#f6faff] px-3 py-1 text-xs font-bold text-[#0d3c91]">
                  Updated {formatDate(store.last_published)}
                </span>
              </div>
              <StockTable
                rows={stock}
                showPrice={store.show_selling_price === 1}
                showPtr={store.type === "Hospital / In-patient Pharmacy"}
              />
              <p className="mt-3.5 text-xs font-medium text-[#5b708f]">
                Prices as declared by the store for this week. Please confirm availability by phone.
              </p>
            </section>

            <section
              id="licence"
              className="rounded-3xl border border-[#dce8f7] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4]">
                    <FileBadge className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-[#091c47] sm:text-xl">Drug licence</h2>
                    <p className="text-xs font-medium text-[#556987] sm:text-sm">Licence details as declared by the store.</p>
                  </div>
                </div>
                <span className="rounded-full border border-[#dce8f7] bg-[#f6faff] px-3 py-1 text-xs font-semibold text-[#0d3c91]">
                  {store.type}
                </span>
              </div>

              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-2xl border border-[#edf3fb] bg-[#f8fbff] px-4 py-3">
                  <dt className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">Firm name</dt>
                  <dd className="mt-0.5 font-bold text-[#091c47]">{store.firm_name || store.name}</dd>
                </div>
                <div className="rounded-2xl border border-[#edf3fb] bg-[#f8fbff] px-4 py-3">
                  <dt className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">Licensed premises</dt>
                  <dd className="mt-0.5 font-bold text-[#091c47]">{licences[0]?.premises || `${store.address}, ${store.district} ${store.pincode}`}</dd>
                </div>
                {store.gstin && (
                  <div className="rounded-2xl border border-[#edf3fb] bg-[#f8fbff] px-4 py-3 sm:col-span-2">
                    <dt className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">GSTIN</dt>
                    <dd className="mt-0.5 font-mono font-bold text-[#091c47]">{store.gstin}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-4 overflow-x-auto rounded-2xl border border-[#dce8f7] bg-white">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="border-b border-[#e2ecf8] bg-[#f4f8ff] text-left text-[11px] tracking-wider text-[#4b607e] uppercase">
                    <tr>
                      <th className="px-4 py-3 font-bold">Licence number</th>
                      <th className="px-3 py-3 font-bold">Form</th>
                      <th className="px-3 py-3 font-bold">Holder</th>
                      <th className="px-3 py-3 font-bold">Valid until</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3fb]">
                    {licences.map((l) => (
                      <tr key={l.id} className="hover:bg-[#f7faff]">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#0d3c91]">{l.number}</td>
                        <td className="px-3 py-3 font-medium text-[#091c47]">{l.form}</td>
                        <td className="px-3 py-3 text-[#465a78]">{l.holder}</td>
                        <td className="px-3 py-3 text-[#465a78] tabular-nums">{formatDate(l.valid_until)}</td>
                        <td className="px-4 py-3">
                          {store.licence_verified ? (
                            <span className="chip bg-[#e6f7ec] text-[#1e8842]"><BadgeCheck /> Verified</span>
                          ) : (
                            <span className="chip bg-slate-100 text-slate-600">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {licences.length === 0 && (
                  <p className="px-4 py-4 text-center text-xs font-medium text-[#5b708f]">
                    Licence details are available in the summary above ({store.licence_20}).
                  </p>
                )}
              </div>
            </section>

            <section
              id="complaint"
              className="rounded-3xl border border-[#dce8f7] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)] sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4]">
                  <MessageCircle className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#091c47] sm:text-xl">Enquiry, feedback or complaint</h2>
                  <p className="text-xs font-medium text-[#556987] sm:text-sm">Your message goes straight to the store owner.</p>
                </div>
              </div>
              <ComplaintForm slug={store.slug} />
            </section>
          </div>

          <aside className="space-y-6">
            <section
              id="pharmacist"
              className="rounded-3xl border border-[#dce8f7] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)]"
            >
              <h2 className="flex items-center gap-2.5 text-base font-extrabold text-[#091c47]">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4]">
                  <Stethoscope className="size-4" />
                </span>
                Registered pharmacist
              </h2>
              <div className="mt-4 flex items-center gap-3.5">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={`Photo of ${store.pharmacist_name}`} className="size-15 shrink-0 rounded-2xl object-cover ring-1 ring-[#dce8f7]" />
                ) : (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#eef4ff] text-xl font-extrabold text-[#0d3c91] ring-1 ring-[#dce8f7]">
                    {store.pharmacist_name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-extrabold text-[#091c47]">{store.pharmacist_name}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-xs font-bold text-[#1e8842]">
                    {store.pharmacist_qualification}
                  </span>
                </div>
              </div>
              <dl className="mt-4 space-y-2 rounded-2xl border border-[#edf3fb] bg-[#f8fbff] p-3.5 text-xs sm:text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="font-medium text-[#5b708f]">Reg. No.</dt>
                  <dd className="text-right font-bold text-[#091c47]">{store.pharmacist_reg_no}</dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                  <dt className="font-medium text-[#5b708f]">Council</dt>
                  <dd className="text-right font-medium text-[#091c47]">{store.pharmacist_council}</dd>
                </div>
                {store.pharmacist_valid_until && (
                  <div className="flex justify-between gap-3 border-t border-[#e8eff9] pt-2">
                    <dt className="font-medium text-[#5b708f]">Valid until</dt>
                    <dd className="text-right font-medium text-[#091c47] tabular-nums">{formatDate(store.pharmacist_valid_until)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section
              id="timing"
              className="rounded-3xl border border-[#dce8f7] bg-white p-5 shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)]"
            >
              <h2 className="flex items-center gap-2.5 text-base font-extrabold text-[#091c47]">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#eef4ff] text-[#1772d4]">
                  <Clock className="size-4" />
                </span>
                Store timing
              </h2>
              <ul className="mt-4 divide-y divide-[#edf3fb] text-sm">
                {DAYS.map((d, i) => {
                  const h = hours[i];
                  const value = store.open_24h ? "Open 24 hours" : h.closed ? "Closed" : `${formatTime(h.open)} – ${formatTime(h.close)}`;
                  return (
                    <li key={d} className="flex items-center justify-between py-2.5">
                      <span className="font-medium text-[#556987]">{d}</span>
                      <span
                        className={
                          value === "Closed"
                            ? "font-bold text-red-600"
                            : value === "Open 24 hours"
                              ? "rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-xs font-bold text-[#1e8842]"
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

            <section className="overflow-hidden rounded-3xl border border-[#dce8f7] bg-white text-center shadow-[0_18px_48px_-28px_rgba(13,59,122,0.16)]">
              <div className="h-1 w-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
              <div className="p-5">
                <h2 className="text-base font-extrabold text-[#091c47]">Scan to open this page</h2>
                <div className="mx-auto mt-4 inline-block rounded-2xl border border-[#dce8f7] bg-[#f8fbff] p-3.5">
                  <div className="w-36 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
                </div>
                <p className="mt-3 inline-block max-w-full truncate rounded-full bg-[#f4f8ff] px-3 py-1 font-mono text-[11px] font-semibold text-[#0d3c91]">
                  {displayUrl(store.slug, store.custom_domain, store.domain_verified)}
                </p>
                <div>
                  <Link
                    href={`/s/${store.slug}/poster`}
                    className="btn mt-4 w-full rounded-xl border border-[#dce8f7] bg-white text-xs font-bold text-[#091c47] shadow-2xs hover:border-[#1772d4] hover:text-[#0d3c91]"
                  >
                    <Printer className="size-4 text-[#1772d4]" /> Print counter poster
                  </Link>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <footer className="border-t border-[#dce8f7] bg-white/95">
        <div className="container-pp flex flex-col items-center justify-between gap-3 py-5 text-sm text-[#556987] sm:flex-row">
          <a href={SITE_URL} className="flex items-center gap-2 font-bold text-[#091c47]">
            <LogoMark className="size-7" /> Powered by {BRAND.name}
          </a>
          <span>Disclosure page of a licensed medical store · Medicines are not sold online here</span>
        </div>
      </footer>
    </div>
  );
}

function Summary({
  Icon, label, value, sub, tone = "ok", href,
}: {
  Icon: typeof Pill; label: string; value: string; sub: string; tone?: "ok" | "warn"; href?: string;
}) {
  const inner = (
    <>
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
          tone === "ok" ? "bg-[#eef4ff] text-[#1772d4]" : "bg-red-50 text-red-600"
        }`}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-wider text-[#5b708f] uppercase">{label}</p>
        <p className="mt-0.5 truncate text-base font-extrabold text-[#091c47] sm:text-lg">{value}</p>
        <p className="truncate text-xs font-medium text-[#556987]">{sub}</p>
      </div>
      {href && <ChevronRight className="size-4 shrink-0 text-[#1772d4]/65 transition group-hover:translate-x-0.5 group-hover:text-[#0d3c91]" />}
    </>
  );
  const cls =
    "group flex items-center gap-4 rounded-2xl border border-[#dce8f7] bg-white p-5 shadow-[0_14px_36px_-22px_rgba(13,59,122,0.16)] transition hover:border-[#b9d4f5] hover:shadow-[0_18px_40px_-22px_rgba(13,59,122,0.22)]";

  return href ? (
    <a href={href} className={cls}>{inner}</a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
