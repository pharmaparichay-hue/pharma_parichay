"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, LayoutGrid, Search, Table2, X } from "lucide-react";
import type { StockItem } from "@/lib/stores";
import { DEFAULT_VISIBLE_STOCK_COLS, type VisibleStockCols } from "@/lib/stock-fields";
import { cn } from "@/lib/utils";
import { useLang } from "@/components/pp/language-provider";

const PAGE_SIZE = 9;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const rs = (n: number | null | undefined) => (n === null || n === undefined ? "—" : "₹" + n.toFixed(2));

/**
 * Template 02 healthcare product catalogue: e-commerce-grade card grid + clean table view switcher
 * styled strictly with Primary (#087E83) and Secondary (#123B46) tokens.
 */
export function Template02Catalog({
  rows,
  showPrice = true,
  showPtr = false,
  visibleCols,
  storeName,
}: {
  rows: StockItem[];
  showPrice?: boolean;
  showPtr?: boolean;
  visibleCols?: VisibleStockCols;
  storeName: string;
}) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState<string>("ALL");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [page, setPage] = useState(1);
  const catalogRef = useRef<HTMLDivElement>(null);
  const cols: VisibleStockCols = visibleCols ?? {
    ...DEFAULT_VISIBLE_STOCK_COLS,
    price: showPrice,
    ptr: showPtr || rows.some((r) => r.ptr !== null && r.ptr !== undefined),
  };

  const byLetter = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ch of ALPHABET) counts[ch] = 0;
    for (const r of rows) {
      if (inStockOnly && (r.quantity ?? 0) <= 0) continue;
      const first = r.medicine.trim().charAt(0).toUpperCase();
      if (counts[first] !== undefined) counts[first]++;
    }
    return counts;
  }, [rows, inStockOnly]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (inStockOnly && (r.quantity ?? 0) <= 0) return false;
      if (letter !== "ALL" && r.medicine.trim().charAt(0).toUpperCase() !== letter) return false;
      if (!t) return true;
      return (
        r.medicine.toLowerCase().includes(t) ||
        r.generic_name?.toLowerCase().includes(t) ||
        r.manufacturer?.toLowerCase().includes(t)
      );
    });
  }, [q, letter, inStockOnly, rows]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const pageNumbers = useMemo(() => {
    const pages: Array<number | "..."> = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - safePage) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  }, [totalPages, safePage]);

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    requestAnimationFrame(() => {
      catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C5DFE1] bg-[#F5FAFA] px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
          <ClipboardList className="size-6" />
        </span>
        <p className="mt-3 text-base font-bold text-[#123B46]">
          {t("No medicines published yet", "अभी तक दवाइयां प्रकाशित नहीं हुई हैं", "अद्याप औषधे प्रकाशित केलेली नाहीत")}
        </p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4E6E76]">
          {t(
            `Weekly inventory is updated shortly. Please call or WhatsApp ${storeName} for immediate medicine availability.`,
            `साप्ताहिक स्टॉक जल्द अपडेट होगा। तुरंत उपलब्धता जानने के लिए ${storeName} को कॉल या WhatsApp करें।`,
            `साप्ताहिक साठा लवकरच अपडेट होईल. तात्काळ उपलब्धतेसाठी ${storeName} ला कॉल किंवा WhatsApp करा.`,
          )}
        </p>
      </div>
    );
  }

  return (
    <div ref={catalogRef} className="scroll-mt-24">
      {/* Search + View Switcher Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label className="sr-only" htmlFor="t2-stock-search">{t("Search medicine", "दवा खोजें", "औषध शोधा")}</label>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#087E83]" />
          <input
            id="t2-stock-search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t("Search medicine, generic salt, or brand…", "दवा, सॉल्ट या कंपनी खोजें…", "औषध, सॉल्ट किंवा कंपनी शोधा…")}
            className="w-full rounded-2xl border border-[#D4E8EA] bg-[#F7FBFB] py-3 pr-28 pl-11 text-sm text-[#123B46] placeholder:text-[#6D8B92] transition focus:border-[#087E83] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#087E83]/15"
          />
          <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="flex size-6 items-center justify-center rounded-full bg-white text-[#4E6E76] ring-1 ring-[#D4E8EA] transition hover:text-[#123B46]"
              >
                <X className="size-3.5" />
              </button>
            )}
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#123B46] ring-1 ring-[#D4E8EA] tabular-nums">
              {filtered.length === 0
                ? t("0 shown", "0 दिखे", "0 दिसले")
                : `${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} / ${filtered.length}`}
            </span>
          </div>
        </div>

        {/* Grid / Table Toggle */}
        <div className="inline-flex shrink-0 items-center self-start rounded-2xl border border-[#D4E8EA] bg-[#F5FAFA] p-1 sm:self-auto">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
              view === "grid"
                ? "bg-[#087E83] text-white shadow-xs"
                : "text-[#4E6E76] hover:text-[#123B46]",
            )}
          >
            <LayoutGrid className="size-3.5" /> {t("Cards", "कार्ड्स", "कार्ड्स")}
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition",
              view === "table"
                ? "bg-[#087E83] text-white shadow-xs"
                : "text-[#4E6E76] hover:text-[#123B46]",
            )}
          >
            <Table2 className="size-3.5" /> {t("Table", "तालिका", "तक्ता")}
          </button>
        </div>
      </div>

      {/* Upfront A-Z & Stock Filter Strip (No Horizontal Swipe) */}
      <div className="mt-3.5 rounded-2xl border border-[#DCECED] bg-[#F7FBFB] p-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-1.5">
          <div className="flex items-center gap-2 border-b border-[#E3F0F1] pb-2 sm:contents">
            <button
              type="button"
              onClick={() => {
                setLetter("ALL");
                setPage(1);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition",
                letter === "ALL"
                  ? "bg-[#123B46] text-white shadow-xs"
                  : "bg-white text-[#123B46] ring-1 ring-[#D4E8EA] hover:border-[#087E83]",
              )}
            >
              {t("All", "सभी", "सर्व")} ({inStockOnly ? rows.filter((r) => (r.quantity ?? 0) > 0).length : rows.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setInStockOnly((v) => !v);
                setPage(1);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition",
                inStockOnly
                  ? "bg-[#087E83] text-white shadow-xs"
                  : "bg-white text-[#087E83] ring-1 ring-[#BFE2E4] hover:bg-[#E6F4F4]",
              )}
            >
              {t("In stock only", "केवल उपलब्ध", "फक्त उपलब्ध")}
            </button>
          </div>
          <div className="grid grid-cols-9 gap-1 sm:contents">
            {ALPHABET.map((ch) => {
              const c = byLetter[ch] ?? 0;
              const active = letter === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={c === 0}
                  onClick={() => {
                    setLetter(ch);
                    setPage(1);
                  }}
                  title={`${ch}: ${c} medicines`}
                  className={cn(
                    "inline-flex h-7 items-center justify-center rounded-lg px-1 text-[11px] font-bold transition sm:h-7.5 sm:min-w-7 sm:px-2 sm:text-xs",
                    active
                      ? "bg-[#087E83] text-white shadow-xs"
                      : c > 0
                        ? "bg-white text-[#123B46] ring-1 ring-[#DCECED] hover:bg-[#E6F4F4] hover:text-[#087E83]"
                        : "cursor-not-allowed bg-transparent text-[#8DAAB0]/45",
                  )}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mode 1: Modern Healthcare E-Commerce Product Grid */}
      {view === "grid" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((r) => {
            const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
            const outOfStock = r.quantity === 0;
            const meta = [
              cols.generic_name ? r.generic_name : null,
              cols.manufacturer ? r.manufacturer : null,
              cols.form ? r.form : null,
              cols.strength ? r.strength : null,
              cols.pack ? r.pack : null,
            ].filter(Boolean);
            return (
              <article
                key={r.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCECED] bg-white p-4 shadow-[0_10px_28px_-20px_rgba(18,59,70,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#087E83]/45 hover:shadow-[0_18px_38px_-20px_rgba(8,126,131,0.22)]"
              >
                <div>
                  {(cols.quantity || off > 0) && (
                    <div className="flex items-start justify-between gap-2">
                      {cols.quantity ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold",
                            outOfStock
                              ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                              : "bg-[#E6F4F4] text-[#087E83]",
                          )}
                        >
                          <span className={cn("size-1.5 rounded-full", outOfStock ? "bg-red-500" : "bg-[#087E83]")} />
                          {outOfStock ? t("Out of stock", "स्टॉक समाप्त", "स्टॉक संपला") : `${r.quantity ?? "—"} ${t("in stock", "उपलब्ध", "उपलब्ध")}`}
                        </span>
                      ) : <span />}
                      {off > 0 && (
                        <span className="rounded-full bg-[#123B46] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                          {t("Save", "बचत", "बचत")} {off}%
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="mt-3 text-[15px] leading-snug font-extrabold text-[#123B46] group-hover:text-[#087E83]">
                    {r.medicine}
                  </h3>
                  {meta.length > 0 && (
                    <p className="mt-1 text-xs font-medium text-[#4E6E76]">
                      {meta.join(" · ")}
                    </p>
                  )}

                  {(cols.batch || cols.expiry) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#4E6E76]">
                      {cols.batch && (
                        <span className="rounded-md bg-[#F4FAFA] px-2 py-0.5 font-mono font-semibold text-[#123B46] ring-1 ring-[#DCECED]">
                          {t("Batch:", "बैच:", "बॅच:")} {r.batch ?? "—"}
                        </span>
                      )}
                      {cols.expiry && (
                        <span className="tabular-nums">{t("Exp:", "एक्सपायरी:", "एक्सपायरी:")} {r.expiry ?? "—"}</span>
                      )}
                    </div>
                  )}
                </div>

                {(cols.price || cols.mrp || cols.ptr) && (
                  <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-[#EBF4F5] pt-3.5">
                    <div className="flex items-baseline gap-2">
                      {(cols.price || cols.mrp) && (
                        <span className="text-xl font-extrabold tracking-tight text-[#123B46] tabular-nums">
                          {cols.price ? rs(r.price) : rs(r.mrp)}
                        </span>
                      )}
                      {cols.price && cols.mrp && (
                        <span className={`text-xs text-[#7D99A0] tabular-nums ${off > 0 ? "line-through" : ""}`}>{rs(r.mrp)}</span>
                      )}
                    </div>
                    {cols.ptr && (
                      <span className="text-[11px] font-semibold text-[#4E6E76] tabular-nums">
                        PTR {rs(r.ptr)}
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Mode 2: Full-Column Clean Table */}
      {view === "table" && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[#DCECED] bg-white">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="border-b border-[#DCECED] bg-[#F4FAFA] text-[10px] tracking-wider text-[#4E6E76] uppercase sm:text-[11px]">
              <tr>
                <th className="py-3 pr-2 pl-3.5 font-bold whitespace-nowrap sm:pl-5">{t("Medicine name", "दवा का नाम", "औषधाचे नाव")}</th>
                {cols.generic_name && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Generic / salt", "सॉल्ट / जेनेरिक", "सॉल्ट / जेनेरिक")}</th>}
                {cols.manufacturer && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Manufacturer", "कंपनी", "कंपनी")}</th>}
                {cols.form && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Form", "फॉर्म", "फॉर्म")}</th>}
                {cols.strength && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Strength", "स्ट्रेंथ", "स्ट्रेंथ")}</th>}
                {cols.pack && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Pack", "पैक", "पॅक")}</th>}
                {cols.batch && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Batch no.", "बैच नं.", "बॅच क्र.")}</th>}
                {cols.expiry && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Expiry", "एक्सपायरी", "एक्सपायरी")}</th>}
                {cols.quantity && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">{t("Qty", "मात्रा", "प्रमाण")}</th>}
                {cols.mrp && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">MRP</th>}
                {cols.ptr && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">PTR</th>}
                {cols.price && <th className="py-3 pr-3.5 pl-2 text-right font-bold whitespace-nowrap sm:pr-5">PTC</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF4F5]">
              {pageItems.map((r) => {
                const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
                return (
                  <tr key={r.id} className="transition-colors hover:bg-[#F7FBFB]">
                    <td className="py-3 pr-2 pl-3.5 align-middle sm:pl-5">
                      <p className="font-bold text-[#123B46]">{r.medicine}</p>
                    </td>
                    {cols.generic_name && <td className="px-2 py-3 align-middle text-xs text-[#4E6E76]">{r.generic_name || "—"}</td>}
                    {cols.manufacturer && <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4E6E76]">{r.manufacturer || "—"}</td>}
                    {cols.form && <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4E6E76]">{r.form || "—"}</td>}
                    {cols.strength && <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4E6E76]">{r.strength || "—"}</td>}
                    {cols.pack && <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4E6E76]">{r.pack || "—"}</td>}
                    {cols.batch && (
                      <td className="px-2 py-3 align-middle whitespace-nowrap">
                        <span className="inline-block rounded-md bg-[#F4FAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#087E83] ring-1 ring-[#DCECED]">
                          {r.batch ?? "—"}
                        </span>
                      </td>
                    )}
                    {cols.expiry && (
                      <td className="px-2 py-3 align-middle text-xs font-medium whitespace-nowrap text-[#4E6E76] tabular-nums">
                        {r.expiry ?? "—"}
                      </td>
                    )}
                    {cols.quantity && (
                      <td className="px-2 py-3 text-right align-middle whitespace-nowrap">
                        {r.quantity === 0 ? (
                          <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-[10.5px] font-bold text-red-700 ring-1 ring-red-200">
                            {t("Out", "समाप्त", "संपले")}
                          </span>
                        ) : (
                          <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-[#E6F4F4] px-2.5 py-0.5 text-xs font-bold text-[#087E83] tabular-nums">
                            {r.quantity ?? "—"}
                          </span>
                        )}
                      </td>
                    )}
                    {cols.mrp && (
                      <td className={`px-2 py-3 text-right align-middle text-xs whitespace-nowrap tabular-nums ${off > 0 ? "text-[#7D99A0] line-through" : "text-[#4E6E76]"}`}>
                        {rs(r.mrp)}
                      </td>
                    )}
                    {cols.ptr && (
                      <td className="px-2 py-3 text-right align-middle text-xs font-semibold whitespace-nowrap text-[#4E6E76] tabular-nums">
                        {rs(r.ptr)}
                      </td>
                    )}
                    {cols.price && (
                      <td className="py-3 pr-3.5 pl-2 text-right align-middle whitespace-nowrap sm:pr-5">
                        <span className="font-extrabold text-[#123B46] tabular-nums">{rs(r.price)}</span>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <p className="mt-5 rounded-2xl border border-[#DCECED] bg-[#F7FBFB] p-8 text-center text-sm font-medium text-[#4E6E76]">
          {t("No medicine matches", "कोई दवा नहीं मिली", "कोणतेही औषध सापडले नाही")} {q ? <>&ldquo;{q}&rdquo;</> : `"${letter}"`}.
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#EBF4F5] pt-4 sm:flex-row">
          <p className="text-xs font-semibold text-[#4E6E76] tabular-nums">
            {t("Page", "पृष्ठ", "पान")} {safePage} / {totalPages}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(Math.max(1, safePage - 1))}
              className="inline-flex touch-manipulation items-center gap-1 rounded-xl border border-[#D4E8EA] bg-white px-3 py-2 text-xs font-bold text-[#123B46] transition hover:border-[#087E83] disabled:cursor-not-allowed disabled:opacity-45 sm:py-1.5"
            >
              <ChevronLeft className="size-3.5" /> {t("Prev", "पिछला", "मागील")}
            </button>
            {pageNumbers.map((n, idx) =>
              n === "..." ? (
                <span key={`e-${idx}`} className="px-2 text-xs text-[#6D8B92]">…</span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => goToPage(n)}
                  className={cn(
                    "flex size-9 touch-manipulation items-center justify-center rounded-xl text-xs font-bold tabular-nums transition sm:size-8",
                    n === safePage
                      ? "bg-[#087E83] text-white shadow-xs"
                      : "border border-[#D4E8EA] bg-white text-[#123B46] hover:border-[#087E83]",
                  )}
                >
                  {n}
                </button>
              ),
            )}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
              className="inline-flex touch-manipulation items-center gap-1 rounded-xl border border-[#D4E8EA] bg-white px-3 py-2 text-xs font-bold text-[#123B46] transition hover:border-[#087E83] disabled:cursor-not-allowed disabled:opacity-45 sm:py-1.5"
            >
              {t("Next", "अगला", "पुढील")} <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
