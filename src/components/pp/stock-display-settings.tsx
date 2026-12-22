"use client";

import { startTransition, useActionState, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, GripVertical, Lock, RotateCcw, Save } from "lucide-react";
import { updateStockDisplayAction, type FormState } from "@/app/actions";
import { pickLang, type Lang } from "@/lib/i18n";
import {
  DEFAULT_STOCK_COL_ORDER,
  STOCK_ALL_COLUMNS,
  STOCK_DISPLAY_COLUMNS,
  type StockDisplayCol,
  type StockTableCol,
  type VisibleStockCols,
} from "@/lib/stock-fields";
import { FormMessage } from "./form-message";

const COL_META = new Map(STOCK_ALL_COLUMNS.map((c) => [c.key, c]));

export function StockDisplaySettings({
  initialCols,
  initialOrder,
  lang,
}: {
  initialCols: VisibleStockCols;
  initialOrder: StockTableCol[];
  lang: Lang;
}) {
  const [cols, setCols] = useState<VisibleStockCols>(initialCols);
  const [order, setOrder] = useState<StockTableCol[]>(initialOrder);
  const [dragKey, setDragKey] = useState<StockTableCol | null>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(updateStockDisplayAction, {});

  const toggleCol = (key: StockDisplayCol) => {
    setCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAll = (val: boolean) => {
    const next = { ...cols };
    for (const c of STOCK_DISPLAY_COLUMNS) next[c.key] = val;
    setCols(next);
  };

  const move = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
  };

  const onDropOn = (targetKey: StockTableCol) => {
    if (!dragKey || dragKey === targetKey) return;
    const from = order.indexOf(dragKey);
    const to = order.indexOf(targetKey);
    if (from < 0 || to < 0) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setOrder(next);
    setDragKey(null);
  };

  const enabledCount = 1 + STOCK_DISPLAY_COLUMNS.filter((c) => cols[c.key]).length;

  return (
    <section className="card-pp p-4 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Eye className="size-5 text-brand" />
            {pickLang(lang, {
              en: "Medicine Details & Order on Website",
              hi: "वेबसाइट पर दिखने वाली दवा की जानकारी और क्रम",
              mr: "वेबसाइटवर दिसणारी औषधांची माहिती व क्रम",
            })}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {pickLang(lang, {
              en: "Tick what to show (applies to your website & dashboard inputs) and use arrows or drag to set column order.",
              hi: "चुनें कि क्या दिखाना है (वेबसाइट और डैशबोर्ड दोनों में लागू) और तीर या ड्रैग से कॉलम का क्रम तय करें।",
              mr: "काय दाखवायचे ते निवडा (वेबसाइट व डॅशबोर्ड दोन्हीवर लागू) आणि बाण किंवा ड्रॅग करून क्रम ठरवा.",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">
            {enabledCount}/12 {pickLang(lang, { en: "visible", hi: "दिख रहे हैं", mr: "दिसत आहेत" })}
          </span>
          <button
            type="button"
            onClick={() => setAll(true)}
            className="btn btn-outline px-3 py-1.5 text-xs"
          >
            {pickLang(lang, { en: "Select all", hi: "सभी चुनें", mr: "सर्व निवडा" })}
          </button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="btn btn-ghost px-3 py-1.5 text-xs"
          >
            {pickLang(lang, { en: "Only name", hi: "केवल नाम", mr: "फक्त नाव" })}
          </button>
          <button
            type="button"
            onClick={() => setOrder(DEFAULT_STOCK_COL_ORDER)}
            className="btn btn-ghost px-3 py-1.5 text-xs"
          >
            <RotateCcw className="size-3.5" />
            {pickLang(lang, { en: "Reset order", hi: "क्रम रीसेट", mr: "क्रम रीसेट" })}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => action(fd));
        }}
        className="mt-4 space-y-4"
      >
        <input type="hidden" name="col_order" value={JSON.stringify(order)} />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {order.map((key, idx) => {
            const meta = COL_META.get(key);
            if (!meta) return null;
            const isRequired = Boolean(meta.required);
            const checked = isRequired ? true : cols[key as StockDisplayCol];

            return (
              <div
                key={key}
                draggable
                onDragStart={() => setDragKey(key)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDropOn(key)}
                onDragEnd={() => setDragKey(null)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
                  dragKey === key ? "opacity-50" : ""
                } ${
                  checked
                    ? "border-brand/40 bg-brand-soft/45 text-brand-deep shadow-2xs"
                    : "border-border bg-white text-muted-foreground"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <GripVertical className="size-3.5 shrink-0 cursor-grab text-muted-foreground/60" />
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-white text-[10px] font-extrabold text-brand-deep ring-1 ring-border tabular-nums">
                    {idx + 1}
                  </span>

                  {isRequired ? (
                    <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-brand-deep">
                      <Lock className="size-3.5 shrink-0 text-brand" />
                      <span className="truncate" title={pickLang(lang, meta)}>{pickLang(lang, meta)}</span>
                    </div>
                  ) : (
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs font-semibold select-none">
                      <input
                        type="checkbox"
                        name={`col_${key}`}
                        checked={checked}
                        onChange={() => toggleCol(key as StockDisplayCol)}
                        className="sr-only"
                      />
                      <span
                        className={`flex size-4 shrink-0 items-center justify-center rounded border transition ${
                          checked ? "border-brand bg-brand text-white" : "border-slate-300 bg-white"
                        }`}
                      >
                        {checked && <Check className="size-3 stroke-[3]" />}
                      </span>
                      <span className="truncate" title={pickLang(lang, meta)}>{pickLang(lang, meta)}</span>
                    </label>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    title={pickLang(lang, { en: "Move earlier", hi: "आगे लाएं", mr: "पुढे आणा" })}
                    className="flex size-6 items-center justify-center rounded-lg border border-border bg-white text-brand-deep transition hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowLeft className="size-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === order.length - 1}
                    onClick={() => move(idx, 1)}
                    title={pickLang(lang, { en: "Move later", hi: "पीछे करें", mr: "मागे न्या" })}
                    className="flex size-6 items-center justify-center rounded-lg border border-border bg-white text-brand-deep transition hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowRight className="size-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <FormMessage ok={state.ok} error={state.error} />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary shrink-0 px-5 py-2.5 text-xs font-bold sm:text-sm"
          >
            <Save className="size-4" />
            {pending
              ? pickLang(lang, { en: "Saving…", hi: "सहेजा जा रहा है…", mr: "जतन करत आहे…" })
              : pickLang(lang, { en: "Save display settings", hi: "सेटिंग्स सहेजें", mr: "सेटिंग्ज जतन करा" })}
          </button>
        </div>
      </form>
    </section>
  );
}
