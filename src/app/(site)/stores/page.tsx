import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, MapPin, RotateCcw, Search, ShieldCheck, SlidersHorizontal, Store } from "lucide-react";
import { SITE_URL } from "@/lib/brand";
import { facetCounts, listStores, STORE_TYPES } from "@/lib/stores";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { FilterSelect, type FilterSelectOption } from "@/components/pp/filter-select";
import { StoreCard } from "@/components/pp/store-card";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const district = one(sp.district)?.trim();
  const state = one(sp.state)?.trim();
  if (district || state) {
    const loc = [district, state].filter(Boolean).join(", ");
    return buildPageMetadata("/stores", {
      title: `Licensed Medical Stores in ${loc} · Pharma Parichay`,
      description: `Find verified pharmacies and medical stores in ${loc} with Form 20/21 drug licence, registered pharmacist, and weekly medicine stock.`,
    });
  }
  return buildPageMetadata("/stores");
}

export default async function StoresPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters = {
    q: one(sp.q)?.trim() || undefined,
    state: one(sp.state) || undefined,
    district: one(sp.district) || undefined,
    type: one(sp.type) || undefined,
    fresh: one(sp.fresh) === "1",
    verified: one(sp.verified) === "1",
    open24: one(sp.open24) === "1",
    page: Number(one(sp.page)) || 1,
  };
  const result = await listStores(filters);
  const facets = await facetCounts();
  const districts = facets.districts.filter((d) => !filters.state || d.label === filters.state);
  const activeTags = [
    filters.q ? `“${filters.q}”` : null,
    filters.state ?? null,
    filters.district ?? null,
    filters.type ?? null,
    filters.fresh ? "Updated this week" : null,
    filters.verified ? "Licence verified" : null,
    filters.open24 ? "Open 24 hours" : null,
  ].filter((v): v is string => Boolean(v));
  const active = activeTags.length;

  const pageHref = (page: number) => {
    const p = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => { const val = one(v); if (val && k !== "page") p.set(k, val); });
    p.set("page", String(page));
    return `/stores?${p.toString()}`;
  };

  const stateOptions: FilterSelectOption[] = [
    { value: "", label: "All states" },
    ...facets.states.map((s) => ({ value: s.value, label: s.value, count: s.n })),
  ];
  const districtOptions: FilterSelectOption[] = [
    { value: "", label: "All districts" },
    ...districts.map((d) => ({ value: d.label, label: d.label, count: d.n })),
  ];
  const typeOptions: FilterSelectOption[] = [
    { value: "", label: "All types" },
    ...STORE_TYPES.map((t) => ({ value: t, label: t })),
  ];

  const base = SITE_URL.replace(/\/$/, "");
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: filters.district ? `Licensed Medical Stores in ${filters.district}` : "Licensed Medical Stores Directory",
    numberOfItems: result.total,
    itemListElement: result.stores.map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: s.name,
      url: `${base}/s/${s.slug}`,
    })),
  };

  return (
    <div className="bg-[#f8fbff] bg-linear-to-b from-[#f8fbff] via-white to-white">
      <JsonLd data={itemListSchema} />
      {/* Directory Header Banner */}
      <section className="relative overflow-hidden border-b border-[#e2ecf8] bg-[#f5f9ff] bg-linear-to-b from-[#f2f7ff] via-[#f7faff] to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-96 rounded-full bg-[#dbeafe]/65 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-60 w-80 rounded-full bg-[#dcfce7]/55 blur-3xl"
        />

        <div className="container-pp relative py-10 lg:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f7] bg-white px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0d3c91] uppercase shadow-2xs">
                <span className="size-1.5 animate-pulse rounded-full bg-[#1e9e49]" />
                Medical stores
              </span>
              <h1 className="mt-4 text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl lg:text-[2.6rem]">
                Find a <span className="text-[#1772d4]">licensed medical store</span>
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#465a78] sm:text-[17px]">
                Open a store to see its licence, pharmacist and this week&apos;s stock and prices.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:flex sm:items-center">
              <div className="rounded-2xl border border-[#dce8f7] bg-white px-4 py-3 shadow-[0_10px_28px_-22px_rgba(13,59,122,0.18)]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#4b607e]">
                  <Store className="size-3.5 text-[#1772d4]" />
                  <span>Stores</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#091c47] tabular-nums">{result.total}</p>
              </div>
              <div className="rounded-2xl border border-[#dce8f7] bg-white px-4 py-3 shadow-[0_10px_28px_-22px_rgba(13,59,122,0.18)]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#4b607e]">
                  <MapPin className="size-3.5 text-[#1772d4]" />
                  <span>States</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#091c47] tabular-nums">{facets.states.length}</p>
              </div>
              <div className="rounded-2xl border border-[#dce8f7] bg-white px-4 py-3 shadow-[0_10px_28px_-22px_rgba(13,59,122,0.18)]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#4b607e]">
                  <ShieldCheck className="size-3.5 text-[#1e9e49]" />
                  <span>Districts</span>
                </div>
                <p className="mt-1 text-xl font-extrabold text-[#091c47] tabular-nums">{facets.districts.length}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory Workspace */}
      <div className="container-pp py-10">
        <div className="grid gap-7 lg:grid-cols-[300px_1fr]">
          <form
            className="relative z-20 h-fit rounded-3xl border border-[#dce8f7] bg-white shadow-[0_18px_48px_-28px_rgba(13,59,122,0.18)] lg:sticky lg:top-24"
            action="/stores"
          >
            <div className="overflow-hidden rounded-t-3xl">
              <div className="h-1 w-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
              <div className="flex items-center justify-between border-b border-[#edf3fb] bg-[#f8fbff] px-5 py-3.5">
                <p className="flex items-center gap-2.5 text-sm font-extrabold text-[#091c47]">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef4ff] text-[#0d3c91]">
                    <SlidersHorizontal className="size-4" />
                  </span>
                  Filters
                  {active > 0 && (
                    <span className="rounded-full bg-[#0d3c91] px-2 py-0.5 text-[11px] font-bold text-white">
                      {active}
                    </span>
                  )}
                </p>
                {active > 0 && (
                  <Link href="/stores" className="inline-flex items-center gap-1 text-xs font-bold text-[#1772d4] hover:underline">
                    <RotateCcw className="size-3" /> Clear all
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-3.5 p-5">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#4b607e] uppercase" htmlFor="q">
                  Store, area or PIN code
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6b7f9e]" />
                  <input
                    id="q"
                    name="q"
                    defaultValue={filters.q}
                    className="w-full rounded-xl border border-[#dce8f7] bg-[#fbfdff] py-2.5 pr-3.5 pl-10 text-sm text-[#091c47] placeholder:text-[#7c90ad] transition focus:border-[#1772d4] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1772d4]/15"
                    placeholder="e.g. Hazratganj or 226001"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#4b607e] uppercase" htmlFor="state">
                  State
                </label>
                <FilterSelect
                  key={`state-${filters.state ?? ""}`}
                  id="state"
                  name="state"
                  defaultValue={filters.state ?? ""}
                  options={stateOptions}
                  icon="state"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#4b607e] uppercase" htmlFor="district">
                  District
                </label>
                <FilterSelect
                  key={`district-${filters.district ?? ""}`}
                  id="district"
                  name="district"
                  defaultValue={filters.district ?? ""}
                  options={districtOptions}
                  icon="district"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#4b607e] uppercase" htmlFor="type">
                  Type of store
                </label>
                <FilterSelect
                  key={`type-${filters.type ?? ""}`}
                  id="type"
                  name="type"
                  defaultValue={filters.type ?? ""}
                  options={typeOptions}
                  icon="type"
                />
              </div>

              <fieldset className="space-y-2 pt-0.5">
                <legend className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#4b607e] uppercase">
                  Show only
                </legend>
                <Check name="fresh" label="Stock updated this week" checked={filters.fresh} />
                <Check name="verified" label="Licence verified" checked={filters.verified} />
                <Check name="open24" label="Open 24 hours" checked={filters.open24} />
              </fieldset>

              <button className="btn mt-1 w-full rounded-xl bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.55)] hover:brightness-105">
                Apply filters
              </button>
            </div>
          </form>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce8f7] bg-white px-5 py-3.5 shadow-[0_10px_28px_-22px_rgba(13,59,122,0.14)]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="size-2 rounded-full bg-[#1e9e49]" />
                <p className="text-sm font-extrabold text-[#091c47]">
                  {result.total} <span className="font-semibold text-[#4b607e]">{result.total === 1 ? "store" : "stores"} found</span>
                </p>
                {activeTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#d6e4f7] bg-[#f4f8ff] px-2.5 py-0.5 text-xs font-semibold text-[#0d3c91]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {result.pages > 1 && (
                <span className="rounded-full bg-[#f4f8ff] px-3 py-1 text-xs font-bold text-[#4b607e]">
                  Page {result.page} of {result.pages}
                </span>
              )}
            </div>

            {result.stores.length === 0 ? (
              <div className="rounded-3xl border border-[#dce8f7] bg-white px-6 py-14 text-center shadow-[0_20px_50px_-30px_rgba(13,59,122,0.16)]">
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#0d3c91] ring-1 ring-[#dce8f7]">
                  <Store className="size-6" />
                </span>
                <p className="mt-4 text-xl font-extrabold text-[#091c47]">No stores match these filters</p>
                <p className="mt-1.5 text-sm text-[#4b607e]">Try another district, or clear the filters.</p>
                <Link
                  href="/stores"
                  className="btn mt-6 bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_12px_28px_-12px_rgba(13,60,145,0.55)] hover:brightness-105"
                >
                  Clear filters
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.stores.map((s) => (
                  <div key={s.id} className="relative h-full">
                    <StoreCard store={s} />
                  </div>
                ))}
              </div>
            )}

            {result.pages > 1 && (
              <div className="mt-10 flex justify-center">
                <nav
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#dce8f7] bg-white p-2 shadow-[0_12px_32px_-22px_rgba(13,59,122,0.16)]"
                  aria-label="Pages"
                >
                  {result.page > 1 && (
                    <Link
                      className="flex size-9 items-center justify-center rounded-xl border border-[#dce8f7] bg-[#f8fbff] text-[#091c47] transition hover:border-[#1772d4] hover:bg-[#eef4ff] hover:text-[#0d3c91]"
                      href={pageHref(result.page - 1)}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="size-4" />
                    </Link>
                  )}
                  <span className="px-4 text-sm font-bold text-[#091c47]">
                    Page {result.page} <span className="font-medium text-[#5b708f]">of {result.pages}</span>
                  </span>
                  {result.page < result.pages && (
                    <Link
                      className="flex size-9 items-center justify-center rounded-xl border border-[#dce8f7] bg-[#f8fbff] text-[#091c47] transition hover:border-[#1772d4] hover:bg-[#eef4ff] hover:text-[#0d3c91]"
                      href={pageHref(result.page + 1)}
                      aria-label="Next page"
                    >
                      <ChevronRight className="size-4" />
                    </Link>
                  )}
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Check({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#e6effa] bg-[#f9fbff] px-3.5 py-2.5 text-sm font-semibold text-[#091c47] transition hover:border-[#b9d4f5] hover:bg-white has-checked:border-[#1772d4]/50 has-checked:bg-[#eef5ff] has-checked:text-[#0d3c91]">
      <span>{label}</span>
      <input type="checkbox" name={name} value="1" defaultChecked={checked} className="size-4 accent-[#0d3c91]" />
    </label>
  );
}
