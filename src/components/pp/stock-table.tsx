"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, Search, X } from "lucide-react";
import { DEFAULT_VISIBLE_STOCK_COLS, type VisibleStockCols } from "@/lib/stock-fields";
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

const PAGE_SIZE = 10;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const rs = (n: number | null | undefined) => (n === null || n === undefined ? "—" : "₹" + n.toFixed(2));

export function StockTable({
  rows,
  showPrice = true,
  showPtr = false,
  visibleCols,
}: {
  rows: StockRow[];
  showPrice?: boolean;
  showPtr?: boolean;
  visibleCols?: VisibleStockCols;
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
  const showBatchOrExp = cols.batch || cols.expiry;
  const showPriceCol = cols.mrp || cols.ptr || cols.price;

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

      {/* Full-fit No-Swipe Professional Table on Mobile (< md) */}
      <div className="mt-3.5 overflow-hidden rounded-xl border border-[#dce8f7] bg-white shadow-[0_6px_20px_-14px_rgba(13,59,122,0.18)] md:hidden">
        <table className="w-full table-auto border-collapse text-left">
          <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-[9.5px] tracking-wider text-[#4b607e] uppercase">
            <tr>
              <th className="py-2.5 pr-1.5 pl-3 font-bold">{t("Medicine", "दवा", "औषध")}</th>
              {showBatchOrExp && (
                <th className="px-1.5 py-2.5 font-bold whitespace-nowrap">{t("Batch / Exp", "बैच / एक्सपायरी", "बॅच / एक्सपायरी")}</th>
              )}
              {cols.quantity && (
                <th className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap">{t("Qty", "मात्रा", "प्रमाण")}</th>
              )}
              {showPriceCol && (
                <th className="py-2.5 pr-3 pl-1.5 text-right font-bold whitespace-nowrap">
                  {cols.mrp && cols.price ? "MRP / PTC" : cols.price ? "PTC" : cols.mrp ? "MRP" : "PTR"}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf3fb]">
            {pageItems.map((r) => {
              const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
              const meta = [
                cols.generic_name ? r.generic_name : null,
                cols.manufacturer ? r.manufacturer : null,
                cols.form ? r.form : null,
                cols.strength ? r.strength : null,
                cols.pack ? r.pack : null,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <tr key={r.id} className="odd:bg-white even:bg-[#fafcff]/70">
                  <td className="py-2.5 pr-1.5 pl-3 align-top">
                    <p className="text-[11.5px] leading-snug font-bold text-[#091c47]">{r.medicine}</p>
                    {meta && (
                      <p className="mt-0.5 text-[10px] leading-tight text-[#556987]">
                        {meta}
                      </p>
                    )}
                  </td>
                  {showBatchOrExp && (
                    <td className="px-1.5 py-2.5 align-top whitespace-nowrap">
                      {cols.batch && (
                        <span className="inline-block rounded bg-[#eef4ff] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0d3c91]">
                          {r.batch ?? "—"}
                        </span>
                      )}
                      {cols.expiry && (
                        <p className={`${cols.batch ? "mt-1" : ""} text-[10px] font-medium text-[#4b607e] tabular-nums`}>
                          {r.expiry ?? "—"}
                        </p>
                      )}
                    </td>
                  )}
                  {cols.quantity && (
                    <td className="px-1.5 py-2.5 text-right align-top whitespace-nowrap">
                      {r.quantity === 0 ? (
                        <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700 ring-1 ring-red-200">
                          {t("Out", "समाप्त", "संपले")}
                        </span>
                      ) : (
                        <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-[#eef4ff] px-2 py-0.5 text-[11px] font-bold text-[#091c47] tabular-nums">
                          {r.quantity ?? "—"}
                        </span>
                      )}
                    </td>
                  )}
                  {showPriceCol && (
                    <td className="py-2.5 pr-3 pl-1.5 text-right align-top whitespace-nowrap">
                      {cols.price ? (
                        <div className="inline-flex flex-col items-end">
                          {cols.mrp && (
                            <span className={`text-[10px] tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#556987]"}`}>
                              {rs(r.mrp)}
                            </span>
                          )}
                          <span className="mt-0.5 text-xs font-extrabold text-[#091c47] tabular-nums">
                            {rs(r.price)}
                          </span>
                          {off > 0 && (
                            <span className="mt-0.5 rounded-full bg-[#e6f7ec] px-1.5 py-0.5 text-[9px] font-bold leading-none text-[#1e8842]">
                              {off}% off
                            </span>
                          )}
                        </div>
                      ) : cols.mrp ? (
                        <span className="text-[11px] font-bold text-[#091c47] tabular-nums">{rs(r.mrp)}</span>
                      ) : null}
                      {cols.ptr && (
                        <p className="mt-0.5 text-[9.5px] font-medium text-[#556987] tabular-nums">
                          PTR {rs(r.ptr)}
                        </p>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-6 text-center text-xs font-medium text-[#556987]">
            {t("No medicine matches", "कोई दवा नहीं मिली", "कोणतेही औषध सापडले नाही")} {q ? <>&ldquo;{q}&rdquo;</> : `"${letter}"`}.
          </p>
        )}
      </div>

      {/* Desktop Full-Column Table (md+) */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-[#dce8f7] bg-white md:block">
        <table className="w-full border-collapse text-xs lg:text-[13px]">
          <thead className="border-b border-[#e2ecf8] bg-[#f3f7ff] text-left text-[10.5px] tracking-wider text-[#4b607e] uppercase">
            <tr>
              <th className="py-3 pr-2 pl-4 font-bold whitespace-nowrap">{t("Medicine name", "दवा का नाम", "औषधाचे नाव")}</th>
              {cols.generic_name && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Generic / salt", "सॉल्ट / जेनेरिक", "सॉल्ट / जेनेरिक")}</th>}
              {cols.manufacturer && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Manufacturer", "कंपनी", "कंपनी")}</th>}
              {cols.form && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Form", "फॉर्म", "फॉर्म")}</th>}
              {cols.strength && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Strength", "स्ट्रेंथ", "स्ट्रेंथ")}</th>}
              {cols.pack && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Pack", "पैक", "पॅक")}</th>}
              {cols.batch && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Batch no.", "बैच नं.", "बॅच क्र.")}</th>}
              {cols.expiry && <th className="px-2 py-3 font-bold whitespace-nowrap">{t("Expiry", "एक्सपायरी", "एक्सपायरी")}</th>}
              {cols.quantity && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">{t("Quantity", "मात्रा", "प्रमाण")}</th>}
              {cols.mrp && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">MRP</th>}
              {cols.ptr && <th className="px-2 py-3 text-right font-bold whitespace-nowrap">{t("Purchase rate (PTR)", "PTR", "PTR")}</th>}
              {cols.price && <th className="py-3 pr-4 pl-2 text-right font-bold whitespace-nowrap">{t("Selling price (PTC)", "बिक्री मूल्य (PTC)", "विक्री किंमत (PTC)")}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf3fb]">
            {pageItems.map((r) => {
              const off = cols.mrp && cols.price && r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
              return (
                <tr key={r.id} className="transition-colors odd:bg-white even:bg-[#fafcff]/70 hover:bg-[#f1f6ff]">
                  <td className="py-3 pr-2 pl-4 align-middle">
                    <p className="font-bold leading-snug text-[#091c47]">{r.medicine}</p>
                  </td>
                  {cols.generic_name && (
                    <td className="px-2 py-3 align-middle text-xs text-[#4b607e]">
                      {r.generic_name || "—"}
                    </td>
                  )}
                  {cols.manufacturer && (
                    <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4b607e]">
                      {r.manufacturer || "—"}
                    </td>
                  )}
                  {cols.form && (
                    <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4b607e]">
                      {r.form || "—"}
                    </td>
                  )}
                  {cols.strength && (
                    <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4b607e]">
                      {r.strength || "—"}
                    </td>
                  )}
                  {cols.pack && (
                    <td className="px-2 py-3 align-middle text-xs whitespace-nowrap text-[#4b607e]">
                      {r.pack || "—"}
                    </td>
                  )}
                  {cols.batch && (
                    <td className="px-2 py-3 align-middle whitespace-nowrap">
                      <span className="inline-block rounded-md bg-[#eef4ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0d3c91]">
                        {r.batch ?? "—"}
                      </span>
                    </td>
                  )}
                  {cols.expiry && (
                    <td className="px-2 py-3 align-middle text-xs font-medium whitespace-nowrap text-[#4b607e] tabular-nums">
                      {r.expiry ?? "—"}
                    </td>
                  )}
                  {cols.quantity && (
                    <td className="px-2 py-3 text-right align-middle whitespace-nowrap">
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
                  )}
                  {cols.mrp && (
                    <td className={`px-2 py-3 text-right align-middle text-xs whitespace-nowrap tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#4b607e]"}`}>
                      {rs(r.mrp)}
                    </td>
                  )}
                  {cols.ptr && (
                    <td className="px-2 py-3 text-right align-middle text-xs font-medium whitespace-nowrap text-[#4b607e] tabular-nums">
                      {rs(r.ptr)}
                    </td>
                  )}
                  {cols.price && (
                    <td className="py-3 pr-4 pl-2 text-right align-middle whitespace-nowrap">
                      <div className="inline-flex flex-col items-end gap-0.5">
                        <span className="font-extrabold text-[#091c47] tabular-nums">{rs(r.price)}</span>
                        {off > 0 && (
                          <span className="rounded-full bg-[#e6f7ec] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#1e8842]">
                            {off}% off
                          </span>
                        )}
                      </div>
                    </td>
                  )}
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
