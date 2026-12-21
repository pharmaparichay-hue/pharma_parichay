import type { Collection } from "mongodb";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { getDbAndEnsureSeed } from "@/lib/db";
import { listBlogs } from "@/lib/blogs";
import { UP_DISTRICTS } from "@/lib/up-districts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: Array<{ path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }> = [
    { path: "/", priority: 1.0, changeFrequency: "daily" },
    { path: "/up", priority: 0.9, changeFrequency: "weekly" },
    { path: "/search", priority: 0.9, changeFrequency: "daily" },
    { path: "/blog", priority: 0.85, changeFrequency: "daily" },
    { path: "/for-store-owners", priority: 0.85, changeFrequency: "weekly" },
    { path: "/plans", priority: 0.8, changeFrequency: "weekly" },
    { path: "/agent", priority: 0.75, changeFrequency: "weekly" },
    { path: "/help/store-setup", priority: 0.7, changeFrequency: "monthly" },
    { path: "/about", priority: 0.5, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
    { path: "/refund-policy", priority: 0.3, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticRoutes.map((r) => ({
      url: `${base}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...UP_DISTRICTS.map((d) => ({
      url: `${base}/up/${d.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];

  try {
    const mdb = await getDbAndEnsureSeed();
    const stores = await (mdb.collection("stores") as unknown as Collection<Record<string, unknown>>)
      .find({ status: "live" }, { projection: { slug: 1, published_at: 1, created_at: 1 } })
      .limit(5000)
      .toArray();

    for (const s of stores) {
      if (!s.slug) continue;
      entries.push({
        url: `${base}/s/${String(s.slug)}`,
        lastModified: typeof s.published_at === "string" ? new Date(s.published_at) : now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    const blogs = await listBlogs({ status: "published", limit: 1000 });
    for (const b of blogs) {
      entries.push({
        url: `${base}/blog/${b.slug}`,
        lastModified: new Date(b.updated_at || b.published_at || now),
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  } catch {
    // fallback to static routes if DB unavailable during build
  }

  return entries;
}
