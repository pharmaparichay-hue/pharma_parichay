import { Search } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";

export function MedicineSearchBar({ defaultValue = "", compact = false, lang = "en" }: { defaultValue?: string; compact?: boolean; lang?: Lang }) {
  return (
    <form action="/search" className="flex w-full min-w-0 flex-1 flex-col gap-2.5 sm:flex-row lg:min-w-[360px] xl:min-w-[440px]" role="search">
      <label className="relative flex-1">
        <span className="sr-only">{t("Medicine name", lang)}</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={defaultValue}
          placeholder={t("Search medicine, e.g. Paracetamol 650", lang)}
          className={`input-pp rounded-full pl-11 ${compact ? "py-2.5" : "py-3.5 shadow-xs"}`}
          required
          minLength={2}
        />
      </label>
      <button className={`btn shrink-0 bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] text-white shadow-[0_10px_24px_-10px_rgba(13,60,145,0.6)] hover:brightness-105 ${compact ? "" : "btn-lg"}`}>{t("Search prices", lang)}</button>
    </form>
  );
}
