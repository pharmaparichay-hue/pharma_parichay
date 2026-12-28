"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, Search, X } from "lucide-react";
import { DEFAULT_STOCK_COL_ORDER, DEFAULT_VISIBLE_STOCK_COLS, type StockTableCol, type VisibleStockCols } from "@/lib/stock-fields";
import { cn } from "@/lib/utils";
import { useLang } from "./language-provider";

export type StockRow = {
  id: number;
  medicine: string;
  form?: string | null;
  strength?: string | null;
  pack?: string | null;
  generic_name: string | null;
  manufacturer: string | null;
  batch: string | null;
  expiry: string | null;
  mrp: number | null;
  ptr?: number | null;
  price: number | null;
  quantity: number | null;
};

const PAGE_SIZE = 6;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const rs = (n: number | null | undefined) => (n === null || n === undefined ? "—" : "₹" + n.toFixed(2));

function hasRowValue(r: StockRow, k: StockTableCol): boolean {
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

export function StockTable({
  rows,
  showPrice = true,
  showPtr = false,
  visibleCols,
  colOrder,
}: {
  rows: StockRow[];
  showPrice?: boolean;
  showPtr?: boolean;
  visibleCols?: VisibleStockCols;
  colOrder?: StockTableCol[];
}) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState<string>("ALL");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const tableTopRef = useRef<HTMLDivElement>(null);
  const cols: VisibleStockCols = visibleCols ?? {
    ...DEFAULT_VISIBLE_STOCK_COLS,
    price: showPrice,
    ptr: showPtr || rows.some((r) => r.ptr !== null && r.ptr !== undefined),
  };
  const orderedCols = (colOrder ?? DEFAULT_STOCK_COL_ORDER).filter((k) => k === "medicine" || cols[k]);
  const populatedCols = orderedCols.filter((k) => k === "medicine" || rows.some((r) => hasRowValue(r, k)));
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
      case "quantity": return { label: t("Quantity", "मात्रा", "प्रमाण"), align: "right" };
      case "mrp": return { label: "MRP", align: "right" };
      case "ptr": return { label: t("Purchase rate (PTR)", "PTR", "PTR"), align: "right" };
      case "price": return { label: t("Selling price (PTC)", "बिक्री मूल्य (PTC)", "विक्री किंमत (PTC)"), align: "right" };
    }
  };

  const renderFieldValue = (r: StockRow, k: StockTableCol, off: number) => {
    switch (k) {
      case "medicine":
        return <span className="font-extrabold text-[#091c47] break-words">{r.medicine}</span>;
      case "generic_name":
        return <span className="font-medium text-[#3b5272] break-words">{r.generic_name || "—"}</span>;
      case "manufacturer":
      case "form":
      case "strength":
      case "pack":
        return <span className="font-medium text-[#3b5272] break-words">{r[k] || "—"}</span>;
      case "batch":
        return (
          <span className="inline-block rounded-md bg-[#eef4ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0d3c91] break-all">
            {r.batch ?? "—"}
          </span>
        );
      case "expiry":
        return <span className="font-semibold text-[#3b5272] tabular-nums">{r.expiry ?? "—"}</span>;
      case "quantity":
        return r.quantity === 0 ? (
          <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-bold text-red-700 ring-1 ring-red-200">
            {t("Out of stock", "स्टॉक समाप्त", "स्टॉक संपला")}
          </span>
        ) : (
          <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-[#eef4ff] px-2 py-0.5 text-xs font-bold text-[#091c47] tabular-nums">
            {r.quantity ?? "—"}
          </span>
        );
      case "mrp":
        return (
          <span className={`font-semibold tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#091c47]"}`}>
            {rs(r.mrp)}
          </span>
        );
      case "ptr":
        return <span className="font-semibold text-[#3b5272] tabular-nums">{rs(r.ptr)}</span>;
      case "price":
        return (
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-[#091c47] tabular-nums">{rs(r.price)}</span>
            {off > 0 && (
              <span className="rounded-full bg-[#e6f7ec] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#1e8842]">
                {off}% off
              </span>
            )}
          </span>
        );
    }
  };

  const renderCell = (r: StockRow, k: StockTableCol, off: number, first: boolean, last: boolean) => {
    const pad = `${first ? "pl-4 pr-2" : last ? "pl-2 pr-4" : "px-2"}`;
    switch (k) {
      case "medicine":
        return (
          <td key={k} className={`py-3 ${pad} align-middle`}>
            <p className="font-bold leading-snug text-[#091c47]">{r.medicine}</p>
          </td>
        );
      case "generic_name":
        return <td key={k} className={`py-3 ${pad} align-middle text-xs text-[#4b607e]`}>{r.generic_name || "—"}</td>;
      case "manufacturer":
      case "form":
      case "strength":
      case "pack":
        return (
          <td key={k} className={`py-3 ${pad} align-middle text-xs whitespace-nowrap text-[#4b607e]`}>
            {r[k] || "—"}
          </td>
        );
      case "batch":
        return (
          <td key={k} className={`py-3 ${pad} align-middle whitespace-nowrap`}>
            <span className="inline-block rounded-md bg-[#eef4ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0d3c91]">
              {r.batch ?? "—"}
            </span>
          </td>
        );
      case "expiry":
        return (
          <td key={k} className={`py-3 ${pad} align-middle text-xs font-medium whitespace-nowrap text-[#4b607e] tabular-nums`}>
            {r.expiry ?? "—"}
          </td>
        );
      case "quantity":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle whitespace-nowrap`}>
            {r.quantity === 0 ? (
              <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700 ring-1 ring-red-200 whitespace-nowrap">
                {t("Out of stock", "स्टॉक समाप्त", "स्टॉक संपला")}
              </span>
            ) : (
              <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-xs font-bold text-[#091c47] tabular-nums">
                {r.quantity ?? "—"}
              </span>
            )}
          </td>
        );
      case "mrp":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle text-xs whitespace-nowrap tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#4b607e]"}`}>
            {rs(r.mrp)}
          </td>
        );
      case "ptr":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle text-xs font-medium whitespace-nowrap text-[#4b607e] tabular-nums`}>
            {rs(r.ptr)}
          </td>
        );
      case "price":
        return (
          <td key={k} className={`py-3 ${pad} text-right align-middle whitespace-nowrap`}>
            <div className="inline-flex flex-col items-end gap-0.5">
              <span className="font-extrabold text-[#091c47] tabular-nums">{rs(r.price)}</span>
              {off > 0 && (
                <span className="rounded-full bg-[#e6f7ec] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#1e8842]">
                  {off}% off
                </span>
              )}
            </div>
          </td>
        );
    }
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    requestAnimationFrame(() => {
      tableTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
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

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#cfdcf0] bg-[#f8fbff]/80 px-4 py-7 text-center sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#1772d4] ring-1 ring-[#dce8f7]">
          <ClipboardList className="size-5" />
        </span>
        <p className="mt-3 text-sm font-extrabold text-[#091c47]">
          {t("No stock list published yet", "अभी तक स्टॉक सूची प्रकाशित नहीं हुई है", "अद्याप स्टॉक यादी प्रकाशित केलेली नाही")}
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed font-medium text-[#556987]">
          {t(
            "This store has not published its weekly medicine list yet. Use Call or WhatsApp above to check availability.",
            "इस स्टोर ने अभी अपनी साप्ताहिक दवा सूची प्रकाशित नहीं की है। उपलब्धता जानने के लिए ऊपर कॉल या WhatsApp का उपयोग करें।",
            "या स्टोअरने अद्याप आपली साप्ताहिक औषध यादी प्रकाशित केलेली नाही. उपलब्धता तपासण्यासाठी वरील कॉल किंवा WhatsApp वापरा.",
          )}
        </p>
      </div>
    );
  }

  return (
    <div ref={tableTopRef} className="scroll-mt-4">
      <div className="relative">
        <label className="sr-only" htmlFor="stock-search">{t("Search medicine", "दवा खोजें", "औषध शोधा")}</label>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6b7f9e]" />
        <input
          id="stock-search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder={t("Search medicine or salt…", "दवा या सॉल्ट खोजें…", "औषध किंवा सॉल्ट शोधा…")}
          className="w-full rounded-xl border border-[#dce8f7] bg-[#f8fbff] py-2.5 pr-28 pl-10 text-sm text-[#091c47] placeholder:text-[#7c90ad] transition focus:border-[#1772d4] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1772d4]/15 sm:pr-36"
        />
        <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setPage(1);
              }}
              aria-label="Clear search"
              className="flex size-6 items-center justify-center rounded-full bg-white text-[#5b708f] ring-1 ring-[#dce8f7] transition hover:text-[#091c47]"
            >
              <X className="size-3.5" />
            </button>
          )}
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#4b607e] ring-1 ring-[#e2ecf8] tabular-nums">
            {filtered.length === 0
              ? t("0 shown", "0 दिखे", "0 दिसले")
              : `${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} / ${filtered.length}`}
          </span>
        </div>
      </div>

      {/* A-Z Alphabet Counting Filter Bar (all visible upfront, no horizontal swipe) */}
      <div className="mt-3 rounded-2xl border border-[#dce8f7] bg-[#f4f8ff]/80 p-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-1.5">
          <div className="flex items-center gap-1.5 border-b border-[#e3ecf8] pb-2 sm:contents">
            <button
              type="button"
              onClick={() => {
                setLetter("ALL");
                setPage(1);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap transition",
                letter === "ALL"
                  ? "bg-[#1772d4] text-white shadow-xs"
                  : "bg-white text-[#091c47] ring-1 ring-[#e2ecf8] hover:bg-[#e8f1ff]",
              )}
            >
              {t("All", "सभी", "सर्व")} <span className="opacity-75">({inStockOnly ? rows.filter((r) => (r.quantity ?? 0) > 0).length : rows.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInStockOnly((v) => !v);
                setPage(1);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap transition",
                inStockOnly
                  ? "bg-[#16a34a] text-white shadow-xs"
                  : "bg-white text-[#15803d] ring-1 ring-[#bbf7d0] hover:bg-[#f0fdf4]",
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
                    "inline-flex h-7 items-center justify-center rounded-lg px-1 text-[11px] font-bold transition sm:h-auto sm:min-w-7 sm:px-2 sm:py-1 sm:text-xs",
                    active
                      ? "bg-[#1772d4] text-white shadow-xs"
                      : c > 0
                        ? "bg-white text-[#091c47] ring-1 ring-[#e2ecf8] hover:bg-[#e8f1ff] hover:text-[#1772d4]"
                        : "cursor-not-allowed bg-transparent text-[#8da0bd]/45",
                  )}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* No-Slide Responsive Structured Cards (always on Mobile < md, and on Desktop when > 7 columns) */}
      <div className={cn("mt-3.5 space-y-2.5", useCompactTableOnDesktop ? "md:hidden" : "")}>
        {pageItems.map((r) => {
          const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
          const rowCols = orderedCols.filter((k) => hasRowValue(r, k));
          return (
            <article
              key={r.id}
              className="rounded-2xl border border-[#dce8f7] bg-white p-3.5 shadow-[0_6px_18px_-14px_rgba(13,59,122,0.18)] odd:bg-white even:bg-[#fafcff]/75 sm:p-4"
            >
              <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {rowCols.map((k) => {
                  const { label } = colHeader(k);
                  const isWide = k === "medicine" || k === "generic_name";
                  return (
                    <div key={k} className={cn("min-w-0", isWide ? "col-span-2 sm:col-span-1" : "")}>
                      <p className="text-[9.5px] font-bold tracking-wider text-[#647a99] uppercase">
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
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-[#dce8f7] bg-white p-6 text-center text-xs font-medium text-[#556987] sm:p-8 sm:text-sm">
            {t("No medicine matches", "कोई दवा नहीं मिली", "कोणतेही औषध सापडले नाही")} {q ? <>&ldquo;{q}&rdquo;</> : `"${letter}"`}.
          </p>
        )}
      </div>

      {/* Desktop Full-Fit No-Slide Table (md+ when <= 7 populated columns) */}
      {useCompactTableOnDesktop && (
        <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#dce8f7] bg-white md:block">
          <table className="w-full border-collapse text-xs lg:text-[13px]">
            <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-left text-[10.5px] tracking-wider text-[#4b607e] uppercase">
              <tr>
                {populatedCols.map((k, idx) => {
                  const { label, align } = colHeader(k);
                  const pad = idx === 0 ? "pl-4 pr-2" : idx === populatedCols.length - 1 ? "pl-2 pr-4" : "px-2";
                  return (
                    <th key={k} className={`py-3 ${pad} font-bold ${align === "right" ? "text-right" : ""}`}>
                      {label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3fb]">
              {pageItems.map((r) => {
                const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
                return (
                  <tr key={r.id} className="transition-colors odd:bg-white even:bg-[#fafcff]/70 hover:bg-[#f1f6ff]">
                    {populatedCols.map((k, idx) => renderCell(r, k, off, idx === 0, idx === populatedCols.length - 1))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="p-8 text-center text-sm font-medium text-[#556987]">
              {t("No medicine matches", "कोई दवा नहीं मिली", "कोणतेही औषध सापडले नाही")} {q ? <>&ldquo;{q}&rdquo;</> : `"${letter}"`}.
            </p>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-2.5 sm:flex-row sm:gap-3">
          <p className="text-xs font-semibold text-[#556987] tabular-nums">
            {t("Page", "पृष्ठ", "पान")} {safePage} / {totalPages}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(Math.max(1, safePage - 1))}
              className="inline-flex touch-manipulation items-center gap-1 rounded-xl border border-[#dce8f7] bg-white px-3 py-2 text-xs font-bold text-[#091c47] transition hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-45 sm:py-1.5"
            >
              <ChevronLeft className="size-3.5" /> {t("Prev", "पिछला", "मागील")}
            </button>
            {pageNumbers.map((n, idx) =>
              n === "..." ? (
                <span key={`e-${idx}`} className="px-2 text-xs text-[#6b7f9e]">…</span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => goToPage(n)}
                  className={cn(
                    "flex size-9 touch-manipulation items-center justify-center rounded-xl text-xs font-bold tabular-nums transition sm:size-8",
                    n === safePage
                      ? "bg-[#1772d4] text-white shadow-xs"
                      : "border border-[#dce8f7] bg-white text-[#091c47] hover:bg-[#f4f8ff]",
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
              className="inline-flex touch-manipulation items-center gap-1 rounded-xl border border-[#dce8f7] bg-white px-3 py-2 text-xs font-bold text-[#091c47] transition hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-45 sm:py-1.5"
            >
              {t("Next", "अगला", "पुढील")} <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
