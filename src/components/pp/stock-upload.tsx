"use client";

import { startTransition, useActionState, useState } from "react";
import { Columns3, Download, UploadCloud } from "lucide-react";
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
          {headers.length > 0 && !state.error && (
            <button type="button" onClick={() => setShowMap((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              <Columns3 className="size-4" /> {showMap ? t("Hide columns", lang) : t("Columns wrong? Fix them", lang)}
            </button>
          )}
        </div>
        <button disabled={pending} className="btn btn-primary">{pending ? t("Publishing…", lang) : t("Upload & publish", lang)}</button>
      </div>
    </form>
  );
}
