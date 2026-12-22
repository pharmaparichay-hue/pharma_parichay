"use client";

import { startTransition, useActionState, useState } from "react";
import { ChevronDown, Columns3, Download, FileSpreadsheet, UploadCloud } from "lucide-react";
import { uploadStockAction, type FormState } from "@/app/actions";
import { STOCK_FIELDS, type ColumnMap } from "@/lib/stock-fields";
import { pickLang, t, type Lang } from "@/lib/i18n";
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

export function MargExportGuide({ lang = "en" }: { lang?: Lang }) {
  return (
    <details className="card-pp bg-mint/40 px-4 py-3.5 text-xs text-ink/85 sm:px-6">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-ink">
        <span className="inline-flex items-center gap-2">
          <FileSpreadsheet className="size-4 text-brand" />
          {pickLang(lang, {
            en: "Using Marg ERP / GoFrugal / RetailGraph? (3-Step Export Guide)",
            hi: "Marg ERP / GoFrugal / RetailGraph से स्टॉक कैसे अपलोड करें? (3 आसान चरण)",
            mr: "Marg ERP / GoFrugal / RetailGraph मधून स्टॉक कसा अपलोड करावा? (३ सोपे टप्पे)",
          })}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </summary>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-border bg-white p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/guide/marg-step-1.jpg" alt="Step 1: Open Closing Stock in Marg ERP" className="aspect-video w-full rounded-lg border border-border/60 bg-white object-contain" />
          <p className="mt-3 text-sm font-bold text-ink">
            {pickLang(lang, { en: "1. Open Closing Stock", hi: "1. Closing Stock खोलें", mr: "१. Closing Stock उघडा" })}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {pickLang(lang, {
              en: "In Marg ERP, open Reports → Inventory / Stock Statement → Closing Stock.",
              hi: "Marg ERP में Reports → Inventory / Stock Statement → Closing Stock खोलें।",
              mr: "Marg ERP मध्ये Reports → Inventory / Stock Statement → Closing Stock उघडा.",
            })}
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-white p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/guide/marg-step-2.jpg" alt="Step 2: Export Excel or CSV from Marg ERP" className="aspect-video w-full rounded-lg border border-border/60 bg-white object-contain" />
          <p className="mt-3 text-sm font-bold text-ink">
            {pickLang(lang, { en: "2. Export Excel or CSV", hi: "2. Excel / CSV एक्सपोर्ट करें", mr: "२. Excel / CSV एक्सपोर्ट करा" })}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {pickLang(lang, {
              en: "Click Export → Excel (.xlsx) or CSV and save the file (title rows at top are auto-skipped).",
              hi: "Export → Excel (.xlsx) या CSV चुनें और फ़ाइल सेव करें (शीर्ष की टाइटल लाइनें अपने आप हट जाएँगी)।",
              mr: "Export → Excel (.xlsx) किंवा CSV निवडा आणि फाइल सेव्ह करा (वरच्या टायटल ओळी आपोआप वगळल्या जातील).",
            })}
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-white p-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/guide/marg-step-3.jpg" alt="Step 3: Upload and publish on Pharma Parichay" className="aspect-video w-full rounded-lg border border-border/60 bg-white object-contain" />
          <p className="mt-3 text-sm font-bold text-ink">
            {pickLang(lang, { en: "3. Upload & publish", hi: "3. अपलोड व पब्लिश करें", mr: "३. अपलोड आणि प्रकाशित करा" })}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {pickLang(lang, {
              en: "Select the file above and click Upload & publish — all Marg columns auto-match in one click!",
              hi: "ऊपर फ़ाइल चुनकर Upload & publish दबाएँ — Marg के सभी कॉलम 1 क्लिक में ऑटो-मैच हो जाएँगे!",
              mr: "वर फाइल निवडा आणि Upload & publish दाबा — Marg चे सर्व कॉलम एका क्लिकमध्ये आपोआप जुळतील!",
            })}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/70 pt-3">
        <a href="/sample-stock.csv" download className="btn btn-outline px-3 py-1.5 text-xs">
          <Download className="size-3.5" /> {t("Sample file", lang)}
        </a>
        <a href="/marg-sample-stock.csv" download className="btn btn-outline px-3 py-1.5 text-xs">
          <FileSpreadsheet className="size-3.5" /> {pickLang(lang, { en: "Marg ERP sample", hi: "Marg ERP सैंपल", mr: "Marg ERP नमुना" })}
        </a>
      </div>
    </details>
  );
}
