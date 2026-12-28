"use client";

import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Minus,
  Package,
  PackageCheck,
  Pencil,
  Plus,
  PlusCircle,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { saveQuickStockAction, type FormState } from "@/app/actions";
import type { StockItem } from "@/lib/stores";
import { DEFAULT_STOCK_COL_ORDER, DEFAULT_VISIBLE_STOCK_COLS, type StockTableCol, type VisibleStockCols } from "@/lib/stock-fields";
import { pickLang, t, type Lang } from "@/lib/i18n";
import { FormMessage } from "./form-message";
import { cn } from "@/lib/utils";

type EditableRow = {
  key: string;
  medicine: string;
  form: string | null;
  strength: string | null;
  pack: string | null;
  generic_name: string | null;
  manufacturer: string | null;
  batch: string | null;
  expiry: string | null;
  mrp: number | null;
  ptr: number | null;
  price: number | null;
  quantity: number;
};

type StockFilter = "all" | "low" | "out";

const LOW_STOCK_LIMIT = 10;
const PAGE_SIZE = 10;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const FORM_OPTIONS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Injection",
  "Drops",
  "Cream",
  "Gel",
  "Ointment",
  "Powder",
  "Inhaler",
  "Suspension",
];

function toEditable(items: StockItem[]): EditableRow[] {
  return items.map((it, idx) => ({
    key: `${it.id}-${idx}`,
    medicine: it.medicine,
    form: it.form ?? null,
    strength: it.strength ?? null,
    pack: it.pack ?? null,
    generic_name: it.generic_name ?? null,
    manufacturer: it.manufacturer ?? null,
    batch: it.batch ?? null,
    expiry: it.expiry ?? null,
    mrp: it.mrp ?? null,
    ptr: it.ptr ?? null,
    price: it.price ?? it.mrp ?? null,
    quantity: it.quantity ?? 0,
  }));
}

export function QuickStockGrid({
  initialItems,
  lang = "en",
  showPtr = true,
  visibleCols,
  colOrder,
}: {
  initialItems: StockItem[];
  lang?: Lang;
  showPtr?: boolean;
  visibleCols?: VisibleStockCols;
  colOrder?: StockTableCol[];
}) {
  const cols: VisibleStockCols = visibleCols ?? { ...DEFAULT_VISIBLE_STOCK_COLS, ptr: showPtr };
  const orderedCols = (colOrder ?? DEFAULT_STOCK_COL_ORDER).filter((k) => k === "medicine" || cols[k]);
  const [rows, setRows] = useState<EditableRow[]>(() => toEditable(initialItems));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StockFilter>("all");
  const [letter, setLetter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [dirty, setDirty] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditableRow | null>(null);
  const [editMfrType, setEditMfrType] = useState<"manufacturer" | "brand">("manufacturer");
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  // Add 1 medicine quick state
  const [newMed, setNewMed] = useState("");
  const [newForm, setNewForm] = useState("");
  const [newStrength, setNewStrength] = useState("");
  const [newPack, setNewPack] = useState("");
  const [newSalt, setNewSalt] = useState("");
  const [newField3Type, setNewField3Type] = useState<"manufacturer" | "brand">("manufacturer");
  const [newField3Val, setNewField3Val] = useState("");
  const [newBatch, setNewBatch] = useState("");
  const [newExpiry, setNewExpiry] = useState("");
  const [newMrp, setNewMrp] = useState("");
  const [newPtr, setNewPtr] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newQty, setNewQty] = useState("10");
  const [activeSuggestField, setActiveSuggestField] = useState<"medicine" | "salt" | null>(null);
  const [suggestions, setSuggestions] = useState<Array<{
    medicine: string;
    generic_name: string;
    manufacturer: string;
    form?: string;
    strength?: string;
    pack?: string;
    batch?: string;
    expiry?: string;
    quantity?: number;
    mrp: number;
    ptr?: number;
    price?: number;
  }>>([]);

  useEffect(() => {
    if (!showAdd || !activeSuggestField) {
      return;
    }
    const term = (activeSuggestField === "medicine" ? newMed : newSalt).trim();
    if (term.length < 2) {
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/medicines/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: typeof suggestions };
        setSuggestions(data.suggestions ?? []);
      } catch {
        // ignore abort or transient fetch errors
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [showAdd, activeSuggestField, newMed, newSalt]);

  function pickSuggestion(s: (typeof suggestions)[number]) {
    setNewMed(s.medicine);
    setNewSalt(s.generic_name);
    setNewField3Type("manufacturer");
    setNewField3Val(s.manufacturer === "Generic" ? "" : s.manufacturer);
    if (s.form) setNewForm(s.form);
    if (s.strength) setNewStrength(s.strength);
    if (s.pack) setNewPack(s.pack);
    if (s.batch) setNewBatch(s.batch);
    if (s.expiry) setNewExpiry(s.expiry);
    if (s.quantity !== undefined) setNewQty(String(s.quantity));
    setNewMrp(String(s.mrp));
    setNewPtr(String(s.ptr ?? Math.round(s.mrp * 0.72 * 100) / 100));
    setNewPrice(String(s.price ?? Math.round(s.mrp * 0.9 * 100) / 100));
    setSuggestions([]);
    setActiveSuggestField(null);
  }

  const [state, action, pending] = useActionState<FormState, FormData>(saveQuickStockAction, {});

  const counts = useMemo(() => {
    let low = 0;
    let out = 0;
    const byLetter: Record<string, number> = {};
    for (const ch of ALPHABET) byLetter[ch] = 0;

    for (const r of rows) {
      if (r.quantity <= 0) out++;
      else if (r.quantity <= LOW_STOCK_LIMIT) low++;
      const first = r.medicine.trim().charAt(0).toUpperCase();
      if (byLetter[first] !== undefined) byLetter[first]++;
    }
    return { all: rows.length, low, out, byLetter };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "out" && r.quantity > 0) return false;
      if (filter === "low" && (r.quantity <= 0 || r.quantity > LOW_STOCK_LIMIT)) return false;
      if (letter !== "ALL" && r.medicine.trim().charAt(0).toUpperCase() !== letter) return false;
      if (!q) return true;
      return (
        r.medicine.toLowerCase().includes(q) ||
        (r.generic_name ?? "").toLowerCase().includes(q) ||
        (r.batch ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, query, filter, letter]);

  function updateRow(key: string, patch: Partial<EditableRow>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setDirty(true);
  }

  function removeRow(key: string) {
    const nextRows = rows.filter((r) => r.key !== key);
    setRows(nextRows);
    persistRows(nextRows);
  }

  function resetChanges() {
    setRows(toEditable(initialItems));
    setDirty(false);
    setEditingKey(null);
    setEditDraft(null);
  }

  function startEdit(r: EditableRow) {
    setEditingKey(r.key);
    setEditDraft({ ...r });
    setEditMfrType("manufacturer");
  }

  function cancelEdit() {
    setEditingKey(null);
    setEditDraft(null);
  }

  function applyEdit() {
    if (!editDraft || !editDraft.medicine.trim()) return;
    updateRow(editDraft.key, {
      ...editDraft,
      medicine: editDraft.medicine.trim(),
      form: editDraft.form?.trim() || null,
      strength: editDraft.strength?.trim() || null,
      pack: editDraft.pack?.trim() || null,
      generic_name: editDraft.generic_name?.trim() || null,
      manufacturer: editDraft.manufacturer?.trim() || null,
      batch: editDraft.batch?.trim() || null,
      expiry: editDraft.expiry?.trim() || null,
    });
    setEditingKey(null);
    setEditDraft(null);
  }

  function addMedicine(e: React.FormEvent) {
    e.preventDefault();
    const medicine = newMed.trim();
    if (!medicine) return;
    const formName = newForm.trim() || null;
    const strength = newStrength.trim() || null;
    const pack = newPack.trim() || null;
    const salt = newSalt.trim() || null;
    const manufacturer = newField3Val.trim() || null;

    const mrpVal = newMrp ? Number(newMrp) : null;
    const ptrVal = newPtr ? Number(newPtr) : null;
    const priceVal = newPrice ? Number(newPrice) : mrpVal;
    const qtyVal = Math.max(0, Math.floor(Number(newQty) || 0));
    const newKey = `new-${Date.now()}`;
    setRows((prev) => [
      {
        key: newKey,
        medicine,
        form: formName,
        strength,
        pack,
        generic_name: salt,
        manufacturer,
        batch: newBatch.trim() || null,
        expiry: newExpiry.trim() || null,
        mrp: mrpVal !== null && Number.isFinite(mrpVal) ? mrpVal : null,
        ptr: ptrVal !== null && Number.isFinite(ptrVal) ? ptrVal : null,
        price: priceVal !== null && Number.isFinite(priceVal) ? priceVal : null,
        quantity: qtyVal,
      },
      ...prev,
    ]);
    setNewMed("");
    setNewForm("");
    setNewStrength("");
    setNewPack("");
    setNewSalt("");
    setNewField3Val("");
    setNewBatch("");
    setNewExpiry("");
    setNewMrp("");
    setNewPtr("");
    setNewPrice("");
    setNewQty("10");
    setShowAdd(false);
    setDirty(true);
  }

  function persistRows(targetRows: EditableRow[]) {
    const fd = new FormData();
    fd.set(
      "items",
      JSON.stringify(
        targetRows.map((r) => ({
          medicine: r.medicine,
          form: r.form,
          strength: r.strength,
          pack: r.pack,
          generic_name: r.generic_name,
          manufacturer: r.manufacturer,
          batch: r.batch,
          expiry: r.expiry,
          mrp: r.mrp,
          ptr: r.ptr,
          price: r.price,
          quantity: r.quantity,
        }))
      )
    );
    startTransition(() => {
      action(fd);
      setDirty(false);
    });
  }

  function handleSave() {
    persistRows(rows);
  }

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

  return (
    <section className="card-pp p-5 sm:p-6" id="quick-stock-grid">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <PackageCheck className="size-5 text-brand" /> {t("Quick Mobile Edit Grid", lang)}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Manage your medicines directly from mobile or desktop — filter A–Z, update stock & price, add or delete any item.", lang)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {rows.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmDeleteAll((v) => !v)}
              className="btn border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 sm:text-sm"
            >
              <Trash2 className="size-4" /> {pickLang(lang, { en: "Delete all", hi: "सभी हटाएं", mr: "सर्व हटवा" })}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="btn btn-primary text-xs sm:text-sm"
          >
            {showAdd ? <X /> : <PlusCircle />} {showAdd ? t("Cancel", lang) : t("Add medicine", lang)}
          </button>
        </div>
      </div>

      {confirmDeleteAll && rows.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-900 sm:text-sm">
          <p className="font-semibold">
            {pickLang(lang, {
              en: `Delete all ${rows.length} medicines? (Click "Save & publish" afterwards to update your website.)`,
              hi: `क्या सभी ${rows.length} दवाइयां हटानी हैं? (वेबसाइट अपडेट करने के लिए इसके बाद "Save & publish" दबाएं।)`,
              mr: `सर्व ${rows.length} औषधे काढून टाकायची का? (वेबसाइट अपडेट करण्यासाठी नंतर "Save & publish" दाबा.)`,
            })}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRows([]);
                setEditingKey(null);
                setEditDraft(null);
                setConfirmDeleteKey(null);
                setConfirmDeleteAll(false);
                setPage(1);
                persistRows([]);
              }}
              className="btn bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
            >
              {pickLang(lang, { en: "Yes, delete all", hi: "हाँ, सभी हटाएं", mr: "होय, सर्व हटवा" })}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(false)}
              className="btn border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-900 hover:bg-red-100"
            >
              {t("Cancel", lang)}
            </button>
          </div>
        </div>
      )}

      {/* 3-Card Filter Bar (Placed ABOVE search bar) */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-3">
        <button
          type="button"
          onClick={() => { setFilter("all"); setPage(1); }}
          className={cn(
            "flex items-center gap-2.5 rounded-2xl border p-3 text-left transition sm:gap-3 sm:p-3.5",
            filter === "all"
              ? "border-brand bg-brand text-white shadow-md shadow-brand/20"
              : "border-border bg-white hover:border-brand/40 hover:bg-brand-soft/40"
          )}
        >
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-10", filter === "all" ? "bg-white/15 text-white" : "bg-brand-soft text-brand")}>
            <Package className="size-4 sm:size-5" />
          </span>
          <div className="min-w-0">
            <p className={cn("truncate text-[11px] font-semibold sm:text-xs", filter === "all" ? "text-white/80" : "text-muted-foreground")}>{t("All medicines", lang)}</p>
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">{counts.all}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setFilter("low"); setPage(1); }}
          className={cn(
            "flex items-center gap-2.5 rounded-2xl border p-3 text-left transition sm:gap-3 sm:p-3.5",
            filter === "low"
              ? "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-500/20"
              : "border-amber-200 bg-amber-50/50 hover:border-amber-400 hover:bg-amber-50"
          )}
        >
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-10", filter === "low" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-700")}>
            <AlertTriangle className="size-4 sm:size-5" />
          </span>
          <div className="min-w-0">
            <p className={cn("truncate text-[11px] font-semibold sm:text-xs", filter === "low" ? "text-white/90" : "text-amber-800")}>{t("Low stock", lang)}</p>
            <p className={cn("text-xl font-extrabold leading-tight sm:text-2xl", filter !== "low" && "text-amber-950")}>{counts.low}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => { setFilter("out"); setPage(1); }}
          className={cn(
            "relative flex items-center gap-2.5 rounded-2xl border p-3 text-left transition sm:gap-3 sm:p-3.5",
            filter === "out"
              ? "border-red-600 bg-red-600 text-white shadow-md shadow-red-600/25"
              : "border-red-300 bg-red-50/80 text-red-900 hover:border-red-500 hover:bg-red-100/80",
            counts.out > 0 && "ring-2 ring-red-400/60"
          )}
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-10",
              filter === "out" ? "bg-white/20 text-white" : "bg-red-600 text-white",
              counts.out > 0 && "animate-pulse"
            )}
          >
            <AlertOctagon className="size-4 sm:size-5" />
          </span>
          <div className="min-w-0">
            <p className={cn("flex items-center gap-1.5 truncate text-[11px] font-bold sm:text-xs", filter === "out" ? "text-white" : "text-red-700")}>
              {t("Out of stock", lang)}
              {counts.out > 0 && (
                <span className={cn("inline-block size-2 rounded-full animate-ping", filter === "out" ? "bg-white" : "bg-red-600")} />
              )}
            </p>
            <p className={cn("text-xl font-extrabold leading-tight sm:text-2xl", counts.out > 0 && "animate-pulse")}>
              {counts.out}
            </p>
          </div>
        </button>
      </div>

      {/* Add 1 medicine quick form */}
      <datalist id="pp-form-options">
        {FORM_OPTIONS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
      {showAdd && (
        <form onSubmit={addMedicine} className="mt-4 grid gap-3 rounded-2xl border border-brand/25 bg-brand-soft/40 p-4 sm:grid-cols-6">
          {orderedCols.map((key) => {
            switch (key) {
              case "medicine":
                return (
                  <div key={key} className="relative sm:col-span-2">
                    <label className="text-xs font-semibold text-ink">Medicine name *</label>
                    <input
                      value={newMed}
                      onFocus={() => setActiveSuggestField("medicine")}
                      onBlur={() => setTimeout(() => setActiveSuggestField((f) => (f === "medicine" ? null : f)), 150)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setActiveSuggestField(null);
                      }}
                      onChange={(e) => {
                        setNewMed(e.target.value);
                        setActiveSuggestField("medicine");
                        if (e.target.value.trim().length < 2) setSuggestions([]);
                      }}
                      required
                      autoComplete="off"
                      placeholder="Type medicine name…"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                    {activeSuggestField === "medicine" && newMed.trim().length >= 2 && suggestions.length > 0 && (
                      <ul className="absolute right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg">
                        {suggestions.map((s, idx) => (
                          <li key={`${s.medicine}-${idx}`}>
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                pickSuggestion(s);
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-brand-soft"
                            >
                              <span className="min-w-0">
                                <span className="block truncate font-bold text-ink">{s.medicine}</span>
                                <span className="block truncate text-[11px] text-muted-foreground">
                                  {s.generic_name} · {s.manufacturer}
                                </span>
                              </span>
                              <span className="shrink-0 rounded-md bg-mint px-1.5 py-0.5 font-semibold text-ink">
                                ₹{s.mrp}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              case "generic_name":
                return (
                  <div key={key} className="relative sm:col-span-2">
                    <label className="text-xs font-semibold text-ink">Generic / salt</label>
                    <input
                      value={newSalt}
                      onFocus={() => setActiveSuggestField("salt")}
                      onBlur={() => setTimeout(() => setActiveSuggestField((f) => (f === "salt" ? null : f)), 150)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setActiveSuggestField(null);
                      }}
                      onChange={(e) => {
                        setNewSalt(e.target.value);
                        setActiveSuggestField("salt");
                        if (e.target.value.trim().length < 2) setSuggestions([]);
                      }}
                      autoComplete="off"
                      placeholder="Type generic / salt…"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                    {activeSuggestField === "salt" && newSalt.trim().length >= 2 && suggestions.length > 0 && (
                      <ul className="absolute right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg">
                        {suggestions.map((s, idx) => (
                          <li key={`${s.medicine}-salt-${idx}`}>
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                pickSuggestion(s);
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-brand-soft"
                            >
                              <span className="min-w-0">
                                <span className="block truncate font-bold text-ink">{s.medicine}</span>
                                <span className="block truncate text-[11px] text-muted-foreground">
                                  {s.generic_name} · {s.manufacturer}
                                </span>
                              </span>
                              <span className="shrink-0 rounded-md bg-mint px-1.5 py-0.5 font-semibold text-ink">
                                ₹{s.mrp}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              case "manufacturer":
                return (
                  <div key={key} className="sm:col-span-2">
                    <div className="flex items-center justify-between gap-1">
                      <label className="truncate text-xs font-semibold text-ink">Manufacturer</label>
                      <select
                        aria-label="Manufacturer or brand type"
                        value={newField3Type}
                        onChange={(e) => setNewField3Type(e.target.value as "manufacturer" | "brand")}
                        className="rounded-lg border border-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink focus:border-brand focus:outline-none"
                      >
                        <option value="manufacturer">Company</option>
                        <option value="brand">Brand</option>
                      </select>
                    </div>
                    <input
                      value={newField3Val}
                      onChange={(e) => setNewField3Val(e.target.value)}
                      placeholder={newField3Type === "manufacturer" ? "Micro Labs" : "Dolo"}
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "strength":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">Strength</label>
                    <input
                      value={newStrength}
                      onChange={(e) => setNewStrength(e.target.value)}
                      placeholder="650 mg"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "form":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">Form</label>
                    <input
                      list="pp-form-options"
                      value={newForm}
                      onChange={(e) => setNewForm(e.target.value)}
                      placeholder="Tablet / Syrup…"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "pack":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">Pack</label>
                    <input
                      value={newPack}
                      onChange={(e) => setNewPack(e.target.value)}
                      placeholder="15s / 100 ml"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "batch":
                return (
                  <div key={key} className="sm:col-span-2">
                    <label className="text-xs font-semibold text-ink">Batch no.</label>
                    <input
                      value={newBatch}
                      onChange={(e) => setNewBatch(e.target.value)}
                      placeholder="B1024, B1025"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "expiry":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">Expiry (MM/YY)</label>
                    <input
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      placeholder="08/27"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "quantity":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "mrp":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">MRP (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newMrp}
                      onChange={(e) => setNewMrp(e.target.value)}
                      placeholder="35"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "ptr":
                return (
                  <div key={key}>
                    <label className="text-xs font-semibold text-ink">PTR (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newPtr}
                      onChange={(e) => setNewPtr(e.target.value)}
                      placeholder="24"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
              case "price":
                return (
                  <div key={key} className="sm:col-span-2">
                    <label className="text-xs font-semibold text-ink">Selling price (PTC) (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="31"
                      className="input-pp mt-1 py-2 text-sm"
                    />
                  </div>
                );
            }
          })}
          <div className="flex items-end justify-end sm:col-span-6">
            <button type="submit" className="btn btn-primary px-6 py-2 text-xs">
              Add
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder={t("Search medicine, generic or batch…", lang)}
            className="input-pp py-2.5 pl-10 text-sm"
          />
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {filtered.length === 0
            ? t("0 results", lang)
            : `${t("Showing", lang)} ${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} ${t("of", lang)} ${filtered.length}`}
        </span>
      </div>

      {/* A-Z Alphabet Counting Filter Bar BELOW Search Bar */}
      <div className="mt-3 rounded-2xl border border-border bg-mint/70 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setLetter("ALL"); setPage(1); }}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition",
              letter === "ALL"
                ? "bg-brand text-white shadow-xs"
                : "bg-white text-ink hover:bg-brand-soft"
            )}
          >
            {t("All", lang)} <span className="opacity-75">({rows.length})</span>
          </button>
          {ALPHABET.map((ch) => {
            const c = counts.byLetter[ch] ?? 0;
            const active = letter === ch;
            return (
              <button
                key={ch}
                type="button"
                disabled={c === 0}
                onClick={() => { setLetter(ch); setPage(1); }}
                title={`${ch}: ${c} medicines`}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition",
                  active
                    ? "bg-brand text-white shadow-xs"
                    : c > 0
                      ? "bg-white text-ink hover:bg-brand-soft hover:text-brand-deep"
                      : "cursor-not-allowed bg-transparent text-muted-foreground/40"
                )}
              >
                <span>{ch}</span>
                <span className={cn("text-[10px]", active ? "text-white/80" : "text-muted-foreground")}>{c}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Medicine List */}
      {rows.length === 0 ? (
        <p className="mt-5 rounded-xl bg-mint p-4 text-sm text-muted-foreground">
          No medicines in your list yet. Upload an Excel/CSV file above or click <strong>Add medicine</strong> to start.
        </p>
      ) : filtered.length === 0 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mint p-4 text-sm text-muted-foreground">
          <span>
            No matching medicine found{letter !== "ALL" ? ` starting with "${letter}"` : ""}{query ? ` for "${query}"` : ""}.
          </span>
          {(letter !== "ALL" || filter !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setLetter("ALL");
                setFilter("all");
                setQuery("");
              }}
              className="btn btn-outline text-xs"
            >
              Show all medicines
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
          {pageItems.map((r) => {
            const isOut = r.quantity <= 0;
            const isLow = r.quantity > 0 && r.quantity <= LOW_STOCK_LIMIT;
            const isEditing = editingKey === r.key && editDraft !== null;
            return (
              <li
                key={r.key}
                className={cn(
                  "p-3.5 transition",
                  isOut ? "bg-red-50/70" : "hover:bg-mint/40"
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-bold text-ink">{r.medicine}</p>
                      {isOut && (
                        <span className="chip animate-pulse bg-red-600 text-white shadow-xs">
                          {t("Out of stock", lang)}
                        </span>
                      )}
                      {isLow && <span className="chip chip-amber">{t("Low stock", lang)}</span>}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[
                        cols.generic_name ? r.generic_name : null,
                        cols.manufacturer ? r.manufacturer : null,
                        cols.strength ? r.strength : null,
                        cols.form ? r.form : null,
                        cols.pack ? r.pack : null,
                        cols.batch && r.batch ? `Batch: ${r.batch}` : null,
                        cols.expiry && r.expiry ? `Exp: ${r.expiry}` : null,
                        cols.quantity ? `Qty: ${r.quantity}` : null,
                        cols.mrp && r.mrp !== null ? `MRP ₹${r.mrp}` : null,
                        cols.price && r.price !== null ? `PTC ₹${r.price}` : null,
                        cols.ptr && r.ptr !== null ? `PTR ₹${r.ptr}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Manual entry"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-2.5">
                    {/* Outside: Decrease-only Qty */}
                    <div className={cn("flex items-center rounded-xl border bg-mint", isOut ? "border-red-300" : "border-input")}>
                      <button
                        type="button"
                        disabled={r.quantity <= 0}
                        aria-label="Decrease quantity"
                        onClick={() => updateRow(r.key, { quantity: Math.max(0, r.quantity - 1) })}
                        className="p-2 text-ink hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span
                        className={cn(
                          "min-w-9 px-2 text-center text-sm font-bold tabular-nums",
                          isOut ? "text-red-700" : "text-ink"
                        )}
                      >
                        {r.quantity}
                      </span>
                    </div>

                    {/* Pen icon -> open full edit */}
                    <button
                      type="button"
                      aria-label="Edit medicine details"
                      onClick={() => (isEditing ? cancelEdit() : startEdit(r))}
                      className={cn(
                        "rounded-xl p-2 transition",
                        isEditing
                          ? "bg-brand text-white"
                          : "text-muted-foreground hover:bg-brand-soft hover:text-brand"
                      )}
                    >
                      <Pencil className="size-4" />
                    </button>

                    {confirmDeleteKey === r.key ? (
                      <div className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2 py-1">
                        <span className="text-[11px] font-bold text-red-800">
                          {pickLang(lang, { en: "Delete?", hi: "हटाएं?", mr: "हटवायचे?" })}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removeRow(r.key);
                            setConfirmDeleteKey(null);
                          }}
                          className="rounded-lg bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-700"
                        >
                          {pickLang(lang, { en: "Yes", hi: "हाँ", mr: "होय" })}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-border hover:bg-muted"
                        >
                          {pickLang(lang, { en: "No", hi: "नहीं", mr: "नाही" })}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Remove medicine"
                        onClick={() => setConfirmDeleteKey(r.key)}
                        className="rounded-xl p-2 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Full inline edit panel (opened via Pen icon) */}
                {isEditing && editDraft && (
                  <div className="mt-3 grid gap-3 rounded-2xl border border-brand/25 bg-brand-soft/35 p-3.5 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-ink">Medicine name *</label>
                      <input
                        value={editDraft.medicine}
                        onChange={(e) => setEditDraft({ ...editDraft, medicine: e.target.value })}
                        className="input-pp mt-1 py-1.5 text-sm"
                      />
                    </div>
                    {cols.generic_name && (
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-ink">Generic / salt</label>
                        <input
                          value={editDraft.generic_name ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, generic_name: e.target.value })}
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}
                    {cols.manufacturer && (
                      <div className="sm:col-span-2">
                        <div className="flex items-center justify-between gap-1">
                          <label className="truncate text-xs font-semibold text-ink">Manufacturer</label>
                          <select
                            aria-label="Edit manufacturer or brand type"
                            value={editMfrType}
                            onChange={(e) => setEditMfrType(e.target.value as "manufacturer" | "brand")}
                            className="rounded-lg border border-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink focus:border-brand focus:outline-none"
                          >
                            <option value="manufacturer">Company</option>
                            <option value="brand">Brand</option>
                          </select>
                        </div>
                        <input
                          value={editDraft.manufacturer ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, manufacturer: e.target.value })}
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}

                    {cols.strength && (
                      <div>
                        <label className="text-xs font-semibold text-ink">Strength</label>
                        <input
                          value={editDraft.strength ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, strength: e.target.value })}
                          placeholder="650 mg"
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}
                    {cols.form && (
                      <div>
                        <label className="text-xs font-semibold text-ink">Form</label>
                        <input
                          list="pp-form-options"
                          value={editDraft.form ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, form: e.target.value })}
                          placeholder="Tablet / Syrup…"
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}
                    {cols.pack && (
                      <div>
                        <label className="text-xs font-semibold text-ink">Pack</label>
                        <input
                          value={editDraft.pack ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, pack: e.target.value })}
                          placeholder="15s / 100 ml"
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}

                    {cols.batch && (
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-ink">Batch no.</label>
                        <input
                          value={editDraft.batch ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, batch: e.target.value })}
                          placeholder="B1024, B1025"
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}
                    {cols.expiry && (
                      <div>
                        <label className="text-xs font-semibold text-ink">Expiry (MM/YY)</label>
                        <input
                          value={editDraft.expiry ?? ""}
                          onChange={(e) => setEditDraft({ ...editDraft, expiry: e.target.value })}
                          placeholder="08/27"
                          className="input-pp mt-1 py-1.5 text-sm"
                        />
                      </div>
                    )}

                    {cols.quantity && (
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-ink">Quantity</label>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex items-center rounded-xl border border-input bg-white">
                            <button
                              type="button"
                              aria-label="Decrease edit quantity"
                              onClick={() => setEditDraft({ ...editDraft, quantity: Math.max(0, editDraft.quantity - 1) })}
                              className="p-2 text-ink hover:text-brand"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <input
                              type="number"
                              min="0"
                              aria-label="Edit quantity"
                              value={editDraft.quantity}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  quantity: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                                })
                              }
                              className="w-14 bg-transparent text-center text-sm font-bold text-ink outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Increase edit quantity"
                              onClick={() => setEditDraft({ ...editDraft, quantity: editDraft.quantity + 1 })}
                              className="p-2 text-ink hover:text-brand"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {(cols.mrp || cols.ptr || cols.price) && (
                      <div className="grid grid-cols-2 gap-2 sm:col-span-4 sm:grid-cols-3">
                        {cols.mrp && (
                          <div>
                            <label className="text-xs font-semibold text-ink">MRP (₹)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editDraft.mrp ?? ""}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  mrp: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="input-pp mt-1 py-1.5 text-sm"
                            />
                          </div>
                        )}
                        {cols.ptr && (
                          <div>
                            <label className="text-xs font-semibold text-ink">PTR (₹)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editDraft.ptr ?? ""}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  ptr: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="input-pp mt-1 py-1.5 text-sm"
                            />
                          </div>
                        )}
                        {cols.price && (
                          <div>
                            <label className="text-xs font-semibold text-ink">Selling price (PTC) (₹)</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editDraft.price ?? ""}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  price: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="input-pp mt-1 py-1.5 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 sm:col-span-6">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="btn btn-outline px-4 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={applyEdit}
                        className="btn btn-primary px-4 py-1.5 text-xs"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-muted-foreground">
            {t("Page", lang)} {safePage} {t("of", lang)} {totalPages}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn btn-outline px-3 py-1.5 text-xs"
            >
              <ChevronLeft /> {t("Prev", lang)}
            </button>
            {pageNumbers.map((n, idx) =>
              n === "..." ? (
                <span key={`e-${idx}`} className="px-2 text-xs text-muted-foreground">…</span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-xl text-xs font-bold transition",
                    n === safePage
                      ? "bg-brand text-white shadow-xs"
                      : "border border-border bg-white text-ink hover:bg-brand-soft"
                  )}
                >
                  {n}
                </button>
              )
            )}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn btn-outline px-3 py-1.5 text-xs"
            >
              {t("Next", lang)} <ChevronRight />
            </button>
          </div>
        </div>
      )}

      {/* Save & Republish footer */}
      <div className="mt-4 space-y-3">
        <FormMessage error={state.error} ok={state.ok} />
        <div className="flex flex-col gap-3 rounded-2xl bg-mint p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            {dirty
              ? t("Unsaved changes. Press Save & Republish to push them live.", lang)
              : `${rows.length} ${t("medicines in list.", lang)}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {dirty && (
              <button
                type="button"
                disabled={pending}
                onClick={resetChanges}
                className="btn btn-outline flex-1 justify-center text-xs sm:flex-none"
              >
                <RotateCcw /> {t("Reset", lang)}
              </button>
            )}
            <button
              type="button"
              disabled={pending || (!dirty && rows.length === 0)}
              onClick={handleSave}
              className="btn btn-primary w-full justify-center sm:w-auto"
            >
              <Save /> {pending ? t("Saving…", lang) : t("Save & Republish", lang)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
