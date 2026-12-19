import { getSeoSettings } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSeoSettings();
  return new Response(settings.indexNowKey, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
