import type { Collection } from "mongodb";
import { requireAdmin } from "@/lib/auth";
import { getDbAndEnsureSeed } from "@/lib/db";
import { SITE_URL } from "@/lib/brand";
import { getSeoSettings, runSeoAudit } from "@/lib/seo";
import { AdminSeoClient } from "@/components/pp/admin-seo-client";

export const metadata = { title: "SEO Studio" };
export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  await requireAdmin();
  const [settings, audit, mdb] = await Promise.all([
    getSeoSettings(),
    runSeoAudit(),
    getDbAndEnsureSeed(),
  ]);

  const rawStores = await (mdb.collection("stores") as unknown as Collection<Record<string, unknown>>)
    .find({ status: "live" })
    .sort({ name: 1 })
    .limit(200)
    .toArray();

  const stores = rawStores.map((s) => ({
    id: Number(s._id),
    name: String(s.name ?? ""),
    slug: String(s.slug ?? ""),
    district: String(s.district ?? ""),
    state: String(s.state ?? ""),
    seo_title: String(s.seo_title ?? ""),
    seo_description: String(s.seo_description ?? ""),
    seo_keywords: String(s.seo_keywords ?? ""),
  }));

  return <AdminSeoClient initialSettings={settings} audit={audit} stores={stores} siteUrl={SITE_URL} />;
}
