import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Phone, Pill } from "lucide-react";
import { formatDate, rupees } from "@/lib/brand";
import { facetCounts, searchMedicine } from "@/lib/stores";
import { getLang } from "@/app/get-lang";
import { pickLang, t } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { MedicineSearchBar } from "@/components/pp/medicine-search-bar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/search");
}

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const lang = await getLang();
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const district = (Array.isArray(sp.district) ? sp.district[0] : sp.district) || undefined;
  const hits = q.length >= 2 ? await searchMedicine(q, district) : [];
  const districts = (await facetCounts()).districts;

  const groups = new Map<string, typeof hits>();
  for (const h of hits) groups.set(h.medicine, [...(groups.get(h.medicine) ?? []), h]);

  return (
    <div className="bg-mint">
      <div className="container-pp py-10">
        <p className="eyebrow"><Pill className="size-4" /> {t("Medicine prices", lang)}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("Compare this week's medicine prices", lang)}</h1>
        <p className="mt-2 text-muted-foreground">{t("Prices come from each store's latest weekly stock. Call the store to confirm before you go.", lang)}</p>

        <div className="card-pp mt-6 flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <MedicineSearchBar defaultValue={q} lang={lang} />
          {q && (
            <form action="/search" className="flex gap-2">
              <input type="hidden" name="q" value={q} />
              <select name="district" defaultValue={district ?? ""} className="input-pp">
                <option value="">{t("All districts", lang)}</option>
                {districts.map((d) => <option key={d.value} value={d.label}>{d.label}</option>)}
              </select>
              <button className="btn btn-outline">{t("Filter", lang)}</button>
            </form>
          )}
        </div>

        {q.length < 2 ? (
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">{t("Try:", lang)}</span>
            {["Paracetamol", "Azithromycin", "Metformin", "Insulin", "ORS"].map((m) => (
              <Link key={m} href={`/search?q=${m}`} className="chip chip-green hover:bg-brand hover:text-white">{m}</Link>
            ))}
          </div>
        ) : groups.size === 0 ? (
          <div className="card-pp mt-8 p-10 text-center">
            <p className="text-lg font-bold">{t("No store lists", lang)} &ldquo;{q}&rdquo; {t("this week", lang)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("Check the spelling or try searching by the generic medicine name.", lang)}</p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <p className="text-sm font-semibold text-muted-foreground">
              {hits.length} {t("results in", lang)} {groups.size} {groups.size === 1 ? pickLang(lang, { en: "medicine", hi: "दवाई", mr: "औषध" }) : t("medicines", lang)}
            </p>
            {[...groups.entries()].map(([medicine, rows]) => {
              const sorted = [...rows].sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY));
              return (
              <section key={medicine} className="card-pp overflow-hidden">
                <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border bg-brand-soft/60 px-5 py-3">
                  <h2 className="font-bold">{medicine}</h2>
                  {sorted[0].generic_name && <p className="text-xs text-muted-foreground">{t("Generic:", lang)} {sorted[0].generic_name}</p>}
                </header>
                <ul className="divide-y divide-border">
                  {sorted.map((r, i) => (
                    <li key={`${r.slug}-${i}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5">
                      <div className="min-w-48 flex-1">
                        <Link href={`/s/${r.slug}`} className="font-semibold hover:text-brand">{r.store_name}</Link>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" /> {r.district} · {t("Updated", lang)} {formatDate(r.published_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-extrabold text-brand-deep">{rupees(r.price)}</p>
                        <p className="text-xs text-muted-foreground">MRP <span className="line-through">{rupees(r.mrp)}</span></p>
                      </div>
                      {i === 0 && sorted.length > 1 && <span className="chip chip-saffron">{t("Lowest price", lang)}</span>}
                      <a href={`tel:${r.phone}`} className="btn btn-outline px-3 py-1.5 text-xs"><Phone /> {t("Call", lang)}</a>
                    </li>
                  ))}
                </ul>
              </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
