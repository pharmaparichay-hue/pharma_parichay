"use client";

import { startTransition, useActionState, useState } from "react";
import { Check, Eye, Lock, Save } from "lucide-react";
import { updateStockDisplayAction, type FormState } from "@/app/actions";
import { pickLang, type Lang } from "@/lib/i18n";
import { STOCK_DISPLAY_COLUMNS, type StockDisplayCol, type VisibleStockCols } from "@/lib/stock-fields";
import { FormMessage } from "./form-message";

export function StockDisplaySettings({
  initialCols,
  lang,
}: {
  initialCols: VisibleStockCols;
  lang: Lang;
}) {
  const [cols, setCols] = useState<VisibleStockCols>(initialCols);
  const [state, action, pending] = useActionState<FormState, FormData>(updateStockDisplayAction, {});

  const toggleCol = (key: StockDisplayCol) => {
    setCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAll = (val: boolean) => {
    const next = { ...cols };
    for (const c of STOCK_DISPLAY_COLUMNS) next[c.key] = val;
    setCols(next);
  };

  const enabledCount = 1 + STOCK_DISPLAY_COLUMNS.filter((c) => cols[c.key]).length;

  return (
    <section className="card-pp p-4 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Eye className="size-5 text-brand" />
            {pickLang(lang, {
              en: "Medicine Details Shown on Website",
              hi: "वेबसाइट पर दिखने वाली दवा की जानकारी",
              mr: "वेबसाइटवर दिसणारी औषधांची माहिती",
            })}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {pickLang(lang, {
              en: "Choose which medicine columns customers can see on your store website (works across all 3 templates).",
              hi: "चुनें कि आपकी स्टोर वेबसाइट पर ग्राहकों को दवा के कौन-कौन से कॉलम दिखेंगे (सभी 3 टेम्पलेट्स में लागू)।",
              mr: "तुमच्या स्टोअर वेबसाइटवर ग्राहकांना औषधाचे कोणते कॉलम दिसावेत ते निवडा (सर्व 3 टेम्पलेट्सवर लागू).",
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
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {/* Medicine name is always visible */}
          <div className="flex items-center gap-2 rounded-xl border border-brand/30 bg-brand-soft/60 px-3 py-2.5 text-xs font-bold text-brand-deep">
            <Lock className="size-3.5 shrink-0 text-brand" />
            <span className="truncate">
              {pickLang(lang, { en: "Medicine name", hi: "दवा का नाम", mr: "औषधाचे नाव" })}
            </span>
          </div>

          {STOCK_DISPLAY_COLUMNS.map((c) => {
            const checked = cols[c.key];
            return (
              <label
                key={c.key}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition select-none ${
                  checked
                    ? "border-brand bg-brand-soft/40 text-brand-deep shadow-2xs"
                    : "border-border bg-white text-muted-foreground hover:border-brand/40"
                }`}
              >
                <input
                  type="checkbox"
                  name={`col_${c.key}`}
                  checked={checked}
                  onChange={() => toggleCol(c.key)}
                  className="sr-only"
                />
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded border transition ${
                    checked ? "border-brand bg-brand text-white" : "border-slate-300 bg-white"
                  }`}
                >
                  {checked && <Check className="size-3 stroke-[3]" />}
                </span>
                <span className="truncate">{pickLang(lang, c)}</span>
              </label>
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
