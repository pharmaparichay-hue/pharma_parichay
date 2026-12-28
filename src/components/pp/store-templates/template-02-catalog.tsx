"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, LayoutGrid, Search, Table2, X } from "lucide-react";
import type { StockItem } from "@/lib/stores";
import { DEFAULT_STOCK_COL_ORDER, DEFAULT_VISIBLE_STOCK_COLS, type StockTableCol, type VisibleStockCols } from "@/lib/stock-fields";
import { cn } from "@/lib/utils";
import { useLang } from "@/components/pp/language-provider";

const PAGE_SIZE = 6;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const rs = (n: number | null | undefined) => (n === null || n === undefined ? "—" : "₹" + n.toFixed(2));

function hasItemValue(r: StockItem, k: StockTableCol): boolean {
  switch (k) {
    case "medicine": return Boolean(r.medicine?.trim());
    case "generic_name": return Boolean(r.generic_name?.trim());
    case "manufacturer": return Boolean(r.manufacturer?.trim());
    case "form": return Boolean(r.form?.trim());
    case "strength": return Boolean(r.strength?.trim());
    case "pack": return Boolean(r.pack?.trim());
    case "batch": return Boolean(r.batch?.trim());
    case "expiry": return Boolean(r.expiry?.trim());
    case "quantity": return r.quantity !== null && r.quantity !== undefined;
    case "mrp": return r.mrp !== null && r.mrp !== undefined;
    case "ptr": return r.ptr !== null && r.ptr !== undefined;
    case "price": return r.price !== null && r.price !== undefined;
  }
}

/**
 * Template 02 healthcare product catalogue: e-commerce-grade card grid + clean table view switcher
 * styled strictly with Primary (#087E83) and Secondary (#123B46) tokens.
 */
export function Template02Catalog({
  rows,
  showPrice = true,
  showPtr = false,
  visibleCols,
  colOrder,
  storeName,
}: {
  rows: StockItem[];
  showPrice?: boolean;
  showPtr?: boolean;
  visibleCols?: VisibleStockCols;
  colOrder?: StockTableCol[];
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
  const orderedCols = (colOrder ?? DEFAULT_STOCK_COL_ORDER).filter((k) => k === "medicine" || cols[k]);
  const populatedCols = orderedCols.filter((k) => k === "medicine" || rows.some((r) => hasItemValue(r, k)));
  const useCompactTableOnDesktop = populatedCols.length <= 7;

  const colHeader = (k: StockTableCol): { label: string; align: "left" | "right" } => {
    switch (k) {
      case "medicine": return { label: t("Medicine name", "दवा का नाम", "औषधाचे नाव"), align: "left" };
      case "generic_name": return { label: t("Generic / salt", "सॉल्ट / जेनेरिक", "सॉल्ट / जेनेरिक"), align: "left" };
      case "manufacturer": return { label: t("Manufacturer", "कंपनी", "कंपनी"), align: "left" };
      case "form": return { label: t("Form", "फॉर्म", "फॉर्म"), align: "left" };
      case "strength": return { label: t("Strength", "स्ट्रेंथ", "स्ट्रेंथ"), align: "left" };
      case "pack": return { label: t("Pack", "पैक", "पॅक"), align: "left" };
      case "batch": return { label: t("Batch no.", "बैच नं.", "बॅच क्र."), align: "left" };
      case "expiry": return { label: t("Expiry", "एक्सपायरी", "एक्सपायरी"), align: "left" };
      case "quantity": return { label: t("Qty", "मात्रा", "प्रमाण"), align: "right" };
      case "mrp": return { label: "MRP", align: "right" };
      case "ptr": return { label: "PTR", align: "right" };
      case "price": return { label: "PTC", align: "right" };
    }
  };

  const renderFieldValue = (r: StockItem, k: StockTableCol, off: number) => {
    switch (k) {
      case "medicine":
        return <span className="font-extrabold text-[#123B46] break-words">{r.medicine}</span>;
      case "generic_name":
        return <span className="font-medium text-[#355A64] break-words">{r.generic_name || "—"}</span>;
      case "manufacturer":
      case "form":
      case "strength":
      case "pack":
        return <span className="font-medium text-[#355A64] break-words">{r[k] || "—"}</span>;
      case "batch":
        return (
          <span className="inline-block rounded-md bg-[#F4FAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#087E83] ring-1 ring-[#DCECED] break-all">
            {r.batch ?? "—"}
          </span>
        );
      case "expiry":
        return <span className="font-semibold text-[#355A64] tabular-nums">{r.expiry ?? "—"}</span>;
      case "quantity":
        return r.quantity === 0 ? (
          <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-bold text-red-700 ring-1 ring-red-200">
            {t("Out of stock", "स्टॉक समाप्त", "स्टॉक संपला")}
          </span>
        ) : (
          <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-[#E6F4F4] px-2 py-0.5 text-xs font-bold text-[#087E83] tabular-nums">
            {r.quantity ?? "—"}
          </span>
        );
      case "mrp":
        return (
          <span className={`font-semibold tabular-nums ${off > 0 ? "text-[#7D99A0] line-through" : "text-[#123B46]"}`}>
            {rs(r.mrp)}
          </span>
        );
      case "ptr":
        return <span className="font-semibold text-[#355A64] tabular-nums">{rs(r.ptr)}</span>;
      case "price":
        return (
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-[#123B46] tabular-nums">{rs(r.price)}</span>
            {off > 0 && (
              <span className="rounded-full bg-[#123B46] px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                {t("Save", "बचत", "बचत")} {off}%
              </span>
            )}
          </span>
        );
    }
  };

  const renderTableCell = (r: StockItem, k: StockTableCol, off: number, first: boolean, last: boolean) => {
    const pad = first ? "pl-3.5 pr-2 sm:pl-5" : last ? "pl-2 pr-3.5 sm:pr-5" : "px-2";
    switch (k) {
      case "medicine":
        return (
          <td key={k} className={`py-3 ${pad} align-middle`}>
            <p className="font-bold text-[#123B46]">{r.medicine}</p>
          </td>
        );
      case "generic_name":
        return <td key={k} className={`py-3 ${pad} align-middle text-xs text-[#4E6E76]`}>{r.generic_name || "—"}</td>;
      case "manufacturer":
      case "form":
      case "strength":
      case "pack":
        return <td key={k} className={`py-3 ${pad} align-middle text-xs whitespace-nowrap text-[#4E6E76]`}>{r[k] || "—"}</td>;
      case "batch":
        return (
          <td key={k} className={`py-3 ${pad} align-middle whitespace-nowrap`}>
            <span className="inline-block rounded-md bg-[#F4FAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#087E83] ring-1 ring-[#DCECED]">
              {r.batch ?? "—"}
            </span>
          </td>
        );
      case "expiry":
        return <td key={k} className={`py-3 ${pad} align-middle text-xs font-medium whitespace-nowrap text-[#4E6E76] tabular-nums`}>{r.expiry ?? "—"}</td>;
      case "quantity":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle whitespace-nowrap`}>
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
        );
      case "mrp":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle text-xs whitespace-nowrap tabular-nums ${off > 0 ? "text-[#7D99A0] line-through" : "text-[#4E6E76]"}`}>
            {rs(r.mrp)}
          </td>
        );
      case "ptr":
        return <td key={k} className={`py-3 ${pad} text-right align-middle text-xs font-semibold whitespace-nowrap text-[#4E6E76] tabular-nums`}>{rs(r.ptr)}</td>;
      case "price":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle whitespace-nowrap`}>
            <span className="font-extrabold text-[#123B46] tabular-nums">{rs(r.price)}</span>
          </td>
        );
    }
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

      {/* Mode 1: Modern Healthcare E-Commerce Product Grid (respects colOrder & visibleCols, hides empty fields) */}
      {view === "grid" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((r) => {
            const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
            const rowCols = orderedCols.filter((k) => hasItemValue(r, k));
            return (
              <article
                key={r.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCECED] bg-white p-4 shadow-[0_10px_28px_-20px_rgba(18,59,70,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#087E83]/45 hover:shadow-[0_18px_38px_-20px_rgba(8,126,131,0.22)]"
              >
                <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                  {rowCols.map((k) => {
                    const { label } = colHeader(k);
                    const isWide = k === "medicine" || k === "generic_name";
                    return (
                      <div key={k} className={cn("min-w-0", isWide ? "col-span-2" : "")}>
                        <p className="text-[9.5px] font-bold tracking-wider text-[#5A7B82] uppercase">
                          {label}
                        </p>
                        <div className={cn("mt-0.5 leading-snug", k === "medicine" ? "text-[15px]" : "text-xs")}>
                          {renderFieldValue(r, k, off)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mode 2: No-Slide List / Table View */}
      {view === "table" && (
        <>
          <div className={cn("mt-5 space-y-2.5", useCompactTableOnDesktop ? "md:hidden" : "")}>
            {pageItems.map((r) => {
              const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
              const rowCols = orderedCols.filter((k) => hasItemValue(r, k));
              return (
                <article
                  key={r.id}
                  className="rounded-2xl border border-[#DCECED] bg-white p-3.5 shadow-[0_6px_18px_-14px_rgba(18,59,70,0.14)] odd:bg-white even:bg-[#F7FBFB]/80 sm:p-4"
                >
                  <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                    {rowCols.map((k) => {
                      const { label } = colHeader(k);
                      const isWide = k === "medicine" || k === "generic_name";
                      return (
                        <div key={k} className={cn("min-w-0", isWide ? "col-span-2 sm:col-span-1" : "")}>
                          <p className="text-[9.5px] font-bold tracking-wider text-[#5A7B82] uppercase">
                            {label}
                          </p>
                          <div className="mt-0.5 text-xs leading-snug sm:text-[13px]">
                            {renderFieldValue(r, k, off)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          {useCompactTableOnDesktop && (
            <div className="mt-5 hidden overflow-hidden rounded-2xl border border-[#DCECED] bg-white md:block">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="border-b border-[#DCECED] bg-[#F4FAFA] text-[10px] tracking-wider text-[#4E6E76] uppercase sm:text-[11px]">
                  <tr>
                    {populatedCols.map((k, idx) => {
                      const { label, align } = colHeader(k);
                      const pad = idx === 0 ? "pl-3.5 pr-2 sm:pl-5" : idx === populatedCols.length - 1 ? "pl-2 pr-3.5 sm:pr-5" : "px-2";
                      return (
                        <th key={k} className={`py-3 ${pad} font-bold ${align === "right" ? "text-right" : ""}`}>
                          {label}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF4F5]">
                  {pageItems.map((r) => {
                    const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
                    return (
                      <tr key={r.id} className="transition-colors hover:bg-[#F7FBFB]">
                        {populatedCols.map((k, idx) => renderTableCell(r, k, off, idx === 0, idx === populatedCols.length - 1))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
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
