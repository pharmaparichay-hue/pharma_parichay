import Link from "next/link";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { BRAND, displayUrl, storeUrl } from "@/lib/brand";
import type { StoreListItem } from "@/lib/stores";
import { qrSvg } from "@/lib/qr";
import { LogoMark } from "@/components/pp/logo";
import { PrintButton } from "@/components/pp/print-button";

/** Shared counter QR poster rendered by both `/s/[slug]/poster` and `/d/[domain]/poster`. */
export async function PosterView({ store, a5 }: { store: StoreListItem; a5: boolean }) {
  const qr = await qrSvg(storeUrl(store.slug, store.custom_domain, store.domain_verified));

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
      <article className={cn("mx-auto flex aspect-[210/297] w-full flex-col overflow-hidden bg-white shadow-xl print:shadow-none", a5 ? "max-w-[148mm] text-[0.8em]" : "max-w-[210mm]")}>
        <header className="bg-brand px-10 py-8 text-center text-white">
          <p className="text-lg font-semibold text-white/85">इस स्टोर की जानकारी देखें · Check this store</p>
          <h1 className="mt-2 text-4xl font-extrabold">{store.name}</h1>
          <p className="mt-1 text-white/85">{store.address}, {store.district}</p>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-10">
          <div className="rounded-3xl border-4 border-brand p-5">
            <div className={cn("[&_svg]:h-auto [&_svg]:w-full", a5 ? "w-52" : "w-72")} dangerouslySetInnerHTML={{ __html: qr }} />
          </div>
          <p className="mt-5 text-center text-2xl font-bold">QR कोड स्कैन करें · Scan the QR code</p>
          <p className="mt-1 text-center text-lg text-muted-foreground">{displayUrl(store.slug, store.custom_domain, store.domain_verified)}</p>
          <div className="mt-8 grid w-full max-w-lg grid-cols-2 gap-3 text-center text-sm">
            {[
              ["ड्रग लाइसेंस", "Drug licence"],
              ["रजिस्टर्ड फ़ार्मासिस्ट", "Registered pharmacist"],
              ["इस हफ़्ते का स्टॉक और दाम", "This week's stock & prices"],
              ["शिकायत / सुझाव", "Complaint / feedback"],
            ].map(([hi, en]) => (
              <div key={en} className="rounded-xl bg-brand-soft px-3 py-3">
                <p className="font-bold text-brand-deep">{hi}</p>
                <p className="text-muted-foreground">{en}</p>
              </div>
            ))}
          </div>
        </div>
        <footer className="flex items-center justify-between border-t border-border px-10 py-4 text-sm">
          <span>Licence: <strong>{store.licence_20}</strong></span>
          <span className="flex items-center gap-2 font-semibold"><LogoMark className="size-7" /> {BRAND.name}</span>
        </footer>
      </article>
    </div>
  );
}
