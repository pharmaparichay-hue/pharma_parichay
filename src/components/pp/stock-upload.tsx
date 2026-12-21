"use client";

import { startTransition, useActionState, useState } from "react";
import { ChevronDown, Columns3, Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import { uploadStockAction, type FormState } from "@/app/actions";
import { STOCK_FIELDS, type ColumnMap } from "@/lib/stock-fields";
import { t, type Lang } from "@/lib/i18n";
import { FormMessage } from "./form-message";
import { cn } from "@/lib/utils";

export function StockUpload({ savedMap, lang = "en" }: { savedMap?: ColumnMap; lang?: Lang }) {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadStockAction, {});
  const [fileName, setFileName] = useState("");
  const [showMap, setShowMap] = useState(false);
  const headers = state.headers ?? [];
  const current = state.usedMap ?? savedMap ?? {};
  const mapOpen = headers.length > 0 && (showMap || !!state.error);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <label className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition",
        fileName ? "border-brand bg-brand-soft" : "border-input hover:border-brand hover:bg-mint",
      )}>
        <UploadCloud className="size-9 text-brand" />
        <span className="mt-2 font-bold">{fileName || t("Choose this week's stock file", lang)}</span>
        <span className="mt-1 text-xs text-muted-foreground">{t("Excel (.xlsx) or CSV from your billing software · up to 8 MB", lang)}</span>
        <input type="file" name="stock" accept=".xlsx,.csv,.tsv,.txt" required className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
      </label>

      {mapOpen && (
        <div className="rounded-2xl border border-border bg-muted/60 p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><Columns3 className="size-4 text-brand" /> Which column is which?</p>
          <p className="mt-1 text-xs text-muted-foreground">We remember your choice for next week. Choose the file again, then upload.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {STOCK_FIELDS.map((f) => (
              <div key={f.key}>
                <label className="text-xs font-semibold" htmlFor={`map_${f.key}`}>{f.label}{f.required && " *"}</label>
                <select id={`map_${f.key}`} name={`map_${f.key}`} defaultValue={current[f.key] ?? ""} required={f.required} className="input-pp mt-1 py-1.5 text-sm">
                  <option value="">{f.required ? "Choose a column" : "Not in my file"}</option>
                  {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      <FormMessage error={state.error} ok={state.ok} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <a href="/sample-stock.csv" download className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><Download className="size-4" /> {t("Sample file", lang)}</a>
          <a href="/marg-sample-stock.csv" download className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><FileSpreadsheet className="size-4" /> {lang === "hi" ? "Marg ERP सैंपल" : "Marg ERP sample"}</a>
          {headers.length > 0 && !state.error && (
            <button type="button" onClick={() => setShowMap((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              <Columns3 className="size-4" /> {showMap ? t("Hide columns", lang) : t("Columns wrong? Fix them", lang)}
            </button>
          )}
        </div>
        <button disabled={pending} className="btn btn-primary">{pending ? t("Publishing…", lang) : t("Upload & publish", lang)}</button>
      </div>

      <details className="rounded-2xl border border-border bg-mint/40 px-4 py-3 text-xs text-ink/85">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold text-ink">
          <span className="inline-flex items-center gap-2">
            <FileSpreadsheet className="size-4 text-brand" />
            {lang === "hi"
              ? "Marg ERP / GoFrugal / RetailGraph से स्टॉक कैसे अपलोड करें? (3 आसान चरण)"
              : "Using Marg ERP / GoFrugal / RetailGraph? (3-Step Export Guide)"}
          </span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
          {lang === "hi" ? (
            <>
              <li>अपने <strong>Marg ERP</strong> में <strong>Reports → Inventory / Stock Statement → Closing Stock</strong> खोलें।</li>
              <li>ऊपर <strong>Export → Excel (.xlsx) या CSV</strong> पर क्लिक करके फ़ाइल सेव करें (ऊपर स्टोर नाम की लाइनें हों तो भी चलेगा)।</li>
              <li>यहाँ वही फ़ाइल चुनें और <strong>Upload &amp; publish</strong> दबाएँ — Marg के कॉलम (Item Description, Co.Name, Batch No., Exp. Date, M.R.P., S.Rate, Cl. Qty) अपने आप मैच हो जाएँगे!</li>
            </>
          ) : (
            <>
              <li>In <strong>Marg ERP</strong>, open <strong>Reports → Inventory / Stock Statement → Closing Stock</strong>.</li>
              <li>Click <strong>Export → Excel (.xlsx) or CSV</strong> and save the file (title rows at the top are automatically skipped).</li>
              <li>Select that file above and click <strong>Upload &amp; publish</strong> — Marg columns (Item Description, Co.Name, Batch No., Exp. Date, M.R.P., S.Rate, Cl. Qty) auto-match in one click!</li>
            </>
          )}
        </ol>
      </details>
    </form>
  );
}
