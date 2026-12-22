import Link from "next/link";
import { Building2, Download, FileText, Globe, Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { storeUrl } from "@/lib/brand";
import { getStoreOwnerEmail, type StoreListItem } from "@/lib/stores";
import { qrSvg } from "@/lib/qr";
import { PrintButton } from "@/components/pp/print-button";

/** Shared counter QR poster rendered by both `/s/[slug]/poster` and `/d/[domain]/poster`. */
export async function PosterView({ store, a5 }: { store: StoreListItem; a5: boolean }) {
  const fullUrl = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const [qr, ownerEmail] = await Promise.all([
    qrSvg(fullUrl),
    getStoreOwnerEmail(store.owner_id),
  ]);

  const drugLicences = [store.licence_20, store.licence_21].filter(Boolean).join(", ");
  const firstLeftLabel = store.gstin ? "GST No." : "Pharmacist Reg. No.";
  const firstLeftValue = store.gstin || store.pharmacist_reg_no || "—";

  return (
    <div className="min-h-screen bg-muted py-8 print:bg-white print:py-0">
      <style>{`@page { size: ${a5 ? "A5" : "A4"}; margin: 0; }`}</style>
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-border">
          <Link href="?size=a4" className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", !a5 ? "bg-brand text-white" : "text-ink/70")}>A4</Link>
          <Link href="?size=a5" className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", a5 ? "bg-brand text-white" : "text-ink/70")}>A5</Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/s/${store.slug}/qr.svg`} className="btn btn-outline"><Download /> Download QR (SVG)</a>
          <PrintButton />
        </div>
        <p className="w-full text-sm text-muted-foreground">Print in colour, or choose &ldquo;Save as PDF&rdquo; in the print window. Put it at your counter, door or billing desk.</p>
      </div>

      <article
        style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
        className={cn(
          "mx-auto flex aspect-[210/297] w-full flex-col justify-between overflow-hidden bg-white p-5 shadow-xl print:shadow-none",
          a5 ? "max-w-[148mm] p-4 text-[0.76em]" : "max-w-[210mm] sm:p-7",
        )}
      >
        {/* Top Royal Blue Header Banner */}
        <header className="rounded-sm bg-gradient-to-r from-[#1748a8] via-[#1c56c4] to-[#1748a8] px-6 py-5 text-center text-white shadow-sm">
          <h1 className={cn("font-extrabold uppercase tracking-wide", a5 ? "text-2xl" : "text-3xl sm:text-4xl")}>
            {store.name}
          </h1>
          <div className="mx-auto my-2 h-px w-4/5 bg-white/30" />
          <p className={cn("font-bold text-white/95", a5 ? "text-sm" : "text-base sm:text-lg")}>
            दवाओं का स्टॉक, कीमत और लाइसेंस देखें
          </p>
          <p className={cn("mt-0.5 font-medium text-white/90", a5 ? "text-xs" : "text-sm sm:text-base")}>
            Scan to see medicine stock, prices &amp; licence
          </p>
        </header>

        {/* Middle QR & Website Section */}
        <div className="flex flex-1 flex-col items-center justify-center px-3 py-4">
          <div className="rounded-full bg-[#2452ad] px-7 py-2 text-center text-white shadow-sm">
            <span className={cn("font-bold tracking-wide", a5 ? "text-xs" : "text-sm sm:text-base")}>
              SCAN TO VIEW &nbsp;&bull;&nbsp; दवाओं की जानकारी के लिए स्कैन करें
            </span>
          </div>

          <div className="mt-5 rounded-2xl border-[3px] border-[#e86b43] bg-white p-3.5 shadow-sm sm:p-4">
            <div
              className={cn("[&_svg]:h-auto [&_svg]:w-full", a5 ? "w-44" : "w-64 sm:w-72")}
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          </div>

          <p className={cn("mt-4 text-center font-medium text-slate-700", a5 ? "text-xs" : "text-sm sm:text-base")}>
            Point any phone camera or scanner to scan &bull; किसी भी फ़ोन कैमरे से स्कैन करें
          </p>

          {/* Divider + Direct URL Pill */}
          <div className="mt-5 w-full max-w-xl">
            <div className="flex items-center gap-3 text-slate-700">
              <div className="h-px flex-1 bg-slate-300" />
              <span className={cn("font-medium", a5 ? "text-xs" : "text-sm")}>
                Or visit directly / या वेबसाइट पर जाएँ
              </span>
              <div className="h-px flex-1 bg-slate-300" />
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2.5 rounded-full border-2 border-[#3970db] bg-white px-5 py-2.5 shadow-xs">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-white">
                <Globe className="size-4" />
              </span>
              <span className={cn("break-all font-bold text-[#1444a3]", a5 ? "text-xs" : "text-sm sm:text-base")}>
                {fullUrl}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Store & Licensing Details Blue Card */}
        <footer className="rounded-2xl bg-gradient-to-b from-[#1a56c4] to-[#1243a1] px-6 py-5 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/25 pb-2.5">
            <span className={cn("font-extrabold uppercase tracking-wide", a5 ? "text-xs" : "text-sm sm:text-base")}>
              STORE &amp; LICENSING DETAILS
            </span>
            <span className="hidden text-white/45 sm:inline">|</span>
            <span className={cn("font-bold text-white/95", a5 ? "text-xs" : "text-sm sm:text-base")}>
              स्टोर एवं लाइसेंस विवरण
            </span>
          </div>

          <div className="mt-4 grid grid-cols-[0.82fr_1.18fr] gap-x-5">
            {/* Left Column */}
            <div className="space-y-3.5 border-r border-white/25 pr-4">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-white/15 text-white">
                  <Building2 className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.78em] font-medium text-white/80">{firstLeftLabel}</p>
                  <p className="break-words text-[0.95em] font-bold leading-snug text-white">{firstLeftValue}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-white/15 text-white">
                  <Phone className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.78em] font-medium text-white/80">Phone No.</p>
                  <p className="break-words text-[0.95em] font-bold leading-snug text-white">{store.phone || "—"}</p>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-3.5 pl-1">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-white/15 text-white">
                  <FileText className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.78em] font-medium text-white/80">Drug Lic. No.</p>
                  <p className="break-words text-[0.95em] font-bold leading-snug text-white">{drugLicences || "—"}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-white/15 text-white">
                  <Mail className="size-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.78em] font-medium text-white/80">Email ID</p>
                  <p className="break-words text-[0.95em] font-bold leading-snug text-white">{ownerEmail || "—"}</p>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </article>
    </div>
  );
}
