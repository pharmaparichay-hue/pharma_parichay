import Link from "next/link";
import { BadgeCheck, Clock, MapPin, Moon, Phone, Store as StoreIcon, TriangleAlert } from "lucide-react";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/brand";
import { isFresh, type StoreListItem } from "@/lib/stores";
import { t, type Lang } from "@/lib/i18n";

export function StoreCard({ store, lang = "hi" }: { store: StoreListItem; lang?: Lang }) {
  const fresh = isFresh(store.last_published);
  const photo = fileUrl(store.hero_card || store.store_photo);
  const theme = store.theme_color ?? "#0d3b7a";

  return (
    <article className="card-pp card-hover relative flex h-full flex-col overflow-hidden">
      {photo ? (
        <div className="relative h-36 shrink-0 overflow-hidden bg-brand-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/45 to-transparent" />
          <div className="absolute top-2.5 right-2.5 flex gap-1.5">
            {store.open_24h === 1 && (
              <span className="chip bg-saffron text-white shadow-xs"><Moon /> 24×7</span>
            )}
            {store.is_sample === 1 && (
              <span className="chip bg-white/90 text-ink shadow-xs">{t("Sample", lang)}</span>
            )}
          </div>
        </div>
      ) : (
        <div
          className="relative flex h-36 shrink-0 items-center justify-center overflow-hidden px-4"
          style={{ background: `linear-gradient(135deg, ${theme}, #0f2847)` }}
        >
          <div className="capsule-bg absolute inset-0 opacity-20" />
          <div className="relative flex size-14 items-center justify-center rounded-2xl bg-white/95 shadow-md" style={{ color: theme }}>
            <StoreIcon className="size-7" />
          </div>
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            {store.open_24h === 1 && (
              <span className="chip bg-saffron px-2 py-0.5 text-[11px] text-white"><Moon /> 24×7</span>
            )}
            {store.is_sample === 1 && (
              <span className="chip bg-white/20 px-2 py-0.5 text-[11px] text-white">{t("Sample", lang)}</span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[11px] font-bold tracking-wide text-brand uppercase">{store.type}</p>
        <h3 className="mt-0.5 text-base font-extrabold leading-snug text-ink sm:text-lg">
          <Link href={`/s/${store.slug}`} className="line-clamp-1 after:absolute after:inset-0 hover:text-brand">
            {store.name}
          </Link>
        </h3>

        <p className="mt-1.5 flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand/70" />
          <span className="line-clamp-2 min-h-[2.4em]">{store.address}, {store.district}, {store.state} {store.pincode}</span>
        </p>

        <div className="mt-3 mb-4 flex flex-wrap gap-1.5">
          {store.licence_verified ? (
            <span className="chip chip-green px-2 py-0.5 text-[11px]"><BadgeCheck /> {t("Licence verified", lang)}</span>
          ) : (
            <span className="chip chip-grey px-2 py-0.5 text-[11px]">{t("Licence check pending", lang)}</span>
          )}
          {fresh ? (
            <span className="chip chip-saffron px-2 py-0.5 text-[11px]"><Clock /> {t("Updated this week", lang)}</span>
          ) : (
            <span className="chip chip-red px-2 py-0.5 text-[11px]"><TriangleAlert /> {t("Stock overdue", lang)}</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/80 pt-3.5">
          <p className="min-w-0 truncate text-[11px] font-medium text-muted-foreground">
            {t("Updated", lang)} {formatDate(store.last_published)}
          </p>
          <a href={`tel:${store.phone}`} className="btn btn-outline relative z-10 shrink-0 px-3 py-1.5 text-xs">
            <Phone /> {t("Call", lang)}
          </a>
        </div>
      </div>
    </article>
  );
}
