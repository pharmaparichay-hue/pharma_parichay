import { getStoreBySlug } from "@/lib/stores";
import { storeUrl } from "@/lib/brand";
import { qrSvg } from "@/lib/qr";

/** The store's QR code alone, as a sharp SVG for boards, bills and visiting cards. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const store = await getStoreBySlug((await params).slug);
  if (!store) return new Response("Not found", { status: 404 });
  const svg = await qrSvg(storeUrl(store.slug, store.custom_domain, store.domain_verified));
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `attachment; filename="${store.slug}-qr.svg"`,
    },
  });
}
