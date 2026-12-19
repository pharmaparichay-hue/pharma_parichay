import { getStoreByCustomDomain } from "@/lib/stores";
import { storeUrl } from "@/lib/brand";
import { qrSvg } from "@/lib/qr";

/** QR SVG download when accessed through a store's verified custom domain. */
export async function GET(_req: Request, { params }: { params: Promise<{ domain: string }> }) {
  const store = await getStoreByCustomDomain(decodeURIComponent((await params).domain));
  if (!store) return new Response("Not found", { status: 404 });
  const svg = await qrSvg(storeUrl(store.slug, store.custom_domain, store.domain_verified));
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `attachment; filename="${store.slug}-qr.svg"`,
    },
  });
}
