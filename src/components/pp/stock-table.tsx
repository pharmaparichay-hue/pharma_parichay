"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type StockRow = {
  id: number;
  medicine: string;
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
}: {
  rows: StockRow[];
  showPrice?: boolean;
  showPtr?: boolean;
}) {
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState<string>("ALL");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const hasPtr = showPtr || rows.some((r) => r.ptr !== null && r.ptr !== undefined);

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
      <p className="rounded-2xl border border-[#e6effa] bg-[#f9fbff] p-8 text-center text-sm font-medium text-[#556987]">
        This store has not published its stock yet.
      </p>
    );
  }

  return (
    <div>
      <div className="relative">
        <label className="sr-only" htmlFor="stock-search">Search medicine</label>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6b7f9e]" />
        <input
          id="stock-search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search medicine or generic name"
          className="w-full rounded-xl border border-[#dce8f7] bg-[#f8fbff] py-2.5 pr-36 pl-10 text-sm text-[#091c47] placeholder:text-[#7c90ad] transition focus:border-[#1772d4] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1772d4]/15"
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
              ? "0 shown"
              : `${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} of ${filtered.length}`}
          </span>
        </div>
      </div>

      {/* A-Z Alphabet Counting Filter Bar */}
      <div className="mt-3 rounded-2xl border border-[#dce8f7] bg-[#f4f8ff]/80 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setLetter("ALL");
              setPage(1);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition",
              letter === "ALL"
                ? "bg-[#1772d4] text-white shadow-xs"
                : "bg-white text-[#091c47] ring-1 ring-[#e2ecf8] hover:bg-[#e8f1ff]",
            )}
          >
            All <span className="opacity-75">({inStockOnly ? rows.filter((r) => (r.quantity ?? 0) > 0).length : rows.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setInStockOnly((v) => !v);
              setPage(1);
            }}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition",
              inStockOnly
                ? "bg-[#16a34a] text-white shadow-xs"
                : "bg-white text-[#15803d] ring-1 ring-[#bbf7d0] hover:bg-[#f0fdf4]",
            )}
          >
            In stock only
          </button>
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
                  "inline-flex min-w-7 items-center justify-center rounded-lg px-2 py-1 text-xs font-bold transition",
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

      {/* Mobile no-scroll medicine cards (< md) */}
      <div className="mt-4 divide-y divide-[#edf3fb] rounded-2xl border border-[#dce8f7] bg-white md:hidden">
        {pageItems.map((r) => {
          const off = r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
          return (
            <div key={r.id} className="p-3.5">
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug text-[#091c47]">{r.medicine}</p>
                  {(r.generic_name || r.manufacturer) && (
                    <p className="mt-0.5 text-xs text-[#556987]">
                      {[r.generic_name, r.manufacturer].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums",
                    r.quantity === 0
                      ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                      : "bg-[#f4f8ff] text-[#091c47] ring-1 ring-[#e2ecf8]",
                  )}
                >
                  {r.quantity === 0 ? "Out of stock" : `In stock: ${r.quantity ?? "—"}`}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f8fbff] px-3 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#4b607e]">
                  <span>
                    Batch:{" "}
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0d3c91] ring-1 ring-[#e2ecf8]">
                      {r.batch ?? "—"}
                    </span>
                  </span>
                  <span className="tabular-nums">
                    Exp: <strong className="font-semibold text-[#091c47]">{r.expiry ?? "—"}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#4b607e]"}`}>
                    MRP {rs(r.mrp)}
                  </span>
                  {hasPtr && (
                    <span className="text-[#4b607e] tabular-nums">
                      PTR <strong className="font-semibold text-[#091c47]">{rs(r.ptr)}</strong>
                    </span>
                  )}
                  {showPrice && (
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span className="text-sm font-extrabold text-[#091c47] tabular-nums">{rs(r.price)}</span>
                      {off > 0 && (
                        <span className="rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#1e8842]">
                          {off}% off
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm font-medium text-[#556987]">
            No medicine matches {q ? <>&ldquo;{q}&rdquo;</> : `letter "${letter}"`}.
          </p>
        )}
      </div>

      {/* Desktop table (md+) */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-[#dce8f7] bg-white md:block">
        <table className="w-full min-w-[660px] text-sm">
          <thead className="border-b border-[#e2ecf8] bg-[#f4f8ff] text-left text-[11px] tracking-wider text-[#4b607e] uppercase">
            <tr>
              <th className="px-4 py-3 font-bold">Medicine</th>
              <th className="px-3 py-3 font-bold">Batch</th>
              <th className="px-3 py-3 font-bold">Expiry</th>
              <th className="px-3 py-3 text-right font-bold">MRP</th>
              {hasPtr && <th className="px-3 py-3 text-right font-bold">PTR</th>}
              {showPrice && <th className="px-3 py-3 text-right font-bold">Our price</th>}
              <th className="px-4 py-3 text-right font-bold">In stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf3fb]">
            {pageItems.map((r) => {
              const off = r.mrp && r.price && r.price < r.mrp ? Math.round((1 - r.price / r.mrp) * 100) : 0;
              return (
                <tr key={r.id} className="transition-colors hover:bg-[#f7faff]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#091c47]">{r.medicine}</p>
                    {(r.generic_name || r.manufacturer) && (
                      <p className="mt-0.5 text-xs text-[#556987]">
                        {[r.generic_name, r.manufacturer].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3.5">
                    <span className="inline-block rounded-md bg-[#f4f8ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0d3c91]">
                      {r.batch ?? "—"}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-xs font-medium text-[#4b607e] tabular-nums">{r.expiry ?? "—"}</td>
                  <td className={`px-3 py-3.5 text-right text-xs tabular-nums ${off > 0 ? "text-[#7c90ad] line-through" : "text-[#4b607e]"}`}>
                    {rs(r.mrp)}
                  </td>
                  {hasPtr && (
                    <td className="px-3 py-3.5 text-right text-xs font-medium text-[#4b607e] tabular-nums">
                      {rs(r.ptr)}
                    </td>
                  )}
                  {showPrice && (
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center justify-end gap-1.5">
                        <span className="font-extrabold text-[#091c47] tabular-nums">{rs(r.price)}</span>
                        {off > 0 && (
                          <span className="rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#1e8842]">
                            {off}% off
                          </span>
                        )}
                      </span>
                    </td>
                  )}
                  <td className="px-4 py-3.5 text-right">
                    {r.quantity === 0 ? (
                      <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700 ring-1 ring-red-200 whitespace-nowrap">
                        Out of stock
                      </span>
                    ) : (
                      <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-[#f4f8ff] px-2.5 py-0.5 text-xs font-bold text-[#091c47] tabular-nums">
                        {r.quantity ?? "—"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm font-medium text-[#556987]">
            No medicine matches {q ? <>&ldquo;{q}&rdquo;</> : `letter "${letter}"`}.
          </p>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#556987] tabular-nums">
            Page {safePage} of {totalPages}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#dce8f7] bg-white px-3 py-1.5 text-xs font-bold text-[#091c47] transition hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="size-3.5" /> Prev
            </button>
            {pageNumbers.map((n, idx) =>
              n === "..." ? (
                <span key={`e-${idx}`} className="px-2 text-xs text-[#6b7f9e]">…</span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-xl text-xs font-bold tabular-nums transition",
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
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#dce8f7] bg-white px-3 py-1.5 text-xs font-bold text-[#091c47] transition hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
