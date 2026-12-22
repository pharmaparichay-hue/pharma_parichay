import Link from "next/link";
import {
  BadgeCheck, Calendar, Check, CheckCircle2, Clock, MapPin, Phone, Star, Store as StoreIcon, TriangleAlert,
} from "lucide-react";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/brand";
import { isFresh, type StoreListItem } from "@/lib/stores";
import { pickLang, t, type Lang } from "@/lib/i18n";

const FALLBACK_PHOTOS = [
  "/images/store-fallback-1.jpg",
  "/images/store-fallback-2.jpg",
  "/images/store-fallback-3.jpg",
] as const;

export function StoreCard({
  store,
  lang = "en",
  featured = false,
  fallbackIndex,
}: {
  store: StoreListItem;
  lang?: Lang;
  featured?: boolean;
  fallbackIndex?: number;
}) {
  const fresh = isFresh(store.last_published);
  const photo = fileUrl(store.hero_card || store.store_photo);
  const logo = fileUrl(store.logo_file);
  const bannerSrc = photo || FALLBACK_PHOTOS[(fallbackIndex ?? store.id) % FALLBACK_PHOTOS.length];

  return (
    <article
      className={`group relative flex h-full w-full min-w-0 flex-col rounded-2xl bg-white transition duration-200 hover:-translate-y-0.5 ${
        featured
          ? "border-2 border-[#1772d4] shadow-[0_22px_54px_-18px_rgba(13,60,145,0.28)] ring-4 ring-[#1772d4]/10"
          : "border border-[#dce8f7] shadow-[0_14px_36px_-22px_rgba(13,59,122,0.16)] hover:border-[#b9d4f5] hover:shadow-[0_22px_48px_-22px_rgba(13,59,122,0.22)]"
      }`}
    >
      {featured && (
        <span className="absolute -top-3.5 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] px-3.5 py-1 text-[11px] font-bold text-white shadow-md">
          <Star className="size-3 fill-white/25" /> {pickLang(lang, { en: "Popular", hi: "लोकप्रिय", mr: "लोकप्रिय" })}
        </span>
      )}

      {/* Storefront image banner matching reference height */}
      <div className="relative h-40 overflow-hidden rounded-t-[0.95rem] bg-slate-100 sm:h-42">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bannerSrc}
          alt={photo ? `${store.name} storefront` : ""}
          loading="lazy"
          className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />

        {store.open_24h === 1 && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#16a34a] px-2.5 py-1 text-[11px] font-bold text-white shadow-md">
            <Clock className="size-3" /> 24×7
          </span>
        )}

        <span className="absolute bottom-2.5 left-3 flex size-9 items-center justify-center overflow-hidden rounded-xl bg-white text-[#0d3c91] shadow-md ring-1 ring-black/5">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="size-full object-contain p-1.5" />
          ) : (
            <StoreIcon className="size-4.5" />
          )}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-4 pt-3.5 pb-4">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10.5px] font-extrabold tracking-wider text-[#1772d4] uppercase">
              {store.type}
            </p>
            <h3 className="mt-0.5 truncate text-[17px] font-extrabold tracking-tight text-[#091c47]">
              <Link href={`/s/${store.slug}`} className="after:absolute after:inset-0 hover:text-[#1772d4]">
                {store.name}
              </Link>
            </h3>
          </div>
          {store.is_sample === 1 && <span className="chip chip-grey shrink-0">{t("Sample", lang)}</span>}
        </div>

        <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#4b607e]">
          <MapPin className="size-3.5 shrink-0 text-[#1772d4]" />
          <span className="min-w-0 flex-1 truncate">{store.address}, {store.district}, {store.state} {store.pincode}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {store.licence_verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#1e8842]">
              <BadgeCheck className="size-3" /> {t("Licence verified", lang)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#35558a]">
              <Check className="size-3 text-[#1772d4]" /> {t("Licence check pending", lang)}
            </span>
          )}
          {fresh ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#1e8842]">
              <CheckCircle2 className="size-3 text-[#16a34a]" /> {t("Updated this week", lang)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-red-700">
              <TriangleAlert className="size-3" /> {t("Stock overdue", lang)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-[#edf3fb] pt-3">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-medium text-[#556987]">
              <Calendar className="size-3.5 shrink-0 text-[#6b7f9e]" />
              <span className="truncate">{t("Updated", lang)} {formatDate(store.last_published)}</span>
            </span>
            <a
              href={`tel:${store.phone}`}
              className={`btn relative z-10 shrink-0 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                featured
                  ? "border border-[#0d3c91] bg-[#0d3c91] text-white shadow-sm hover:bg-[#09275c]"
                  : "border border-[#d6e4f7] bg-white text-[#091c47] hover:border-[#0d3c91] hover:bg-[#0d3c91] hover:text-white"
              }`}
            >
              <Phone className="size-3" /> {t("Call", lang)}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
