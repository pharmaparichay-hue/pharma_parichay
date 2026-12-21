"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  generateAgentApiKey,
  updatePageSeo,
  updateSeoSettings,
  updateStoreSeoOverride,
} from "@/lib/seo";
import { deleteBlog, getBlogById, listBlogs, upsertBlog } from "@/lib/blogs";
import { pingIndexNow } from "@/lib/indexnow";
import { UP_DISTRICTS } from "@/lib/up-districts";

function revalidateSeoRoutes() {
  revalidatePath("/", "layout");
  revalidatePath("/up");
  revalidatePath("/search");
  revalidatePath("/plans");
  revalidatePath("/for-store-owners");
  revalidatePath("/agent");
  revalidatePath("/blog");
  revalidatePath("/help/store-setup");
  revalidatePath("/admin/seo");
  revalidatePath("/admin/blogs");
}

export async function saveGlobalSeoAction(form: FormData) {
  await requireAdmin();
  await updateSeoSettings({
    defaultTitle: String(form.get("defaultTitle") ?? "").trim(),
    globalTitleTemplate: String(form.get("globalTitleTemplate") ?? "%s · Pharma Parichay").trim(),
    defaultDescription: String(form.get("defaultDescription") ?? "").trim(),
    defaultKeywords: String(form.get("defaultKeywords") ?? "").trim(),
    ogImage: String(form.get("ogImage") ?? "/icon.png").trim() || "/icon.png",
    googleVerification: String(form.get("googleVerification") ?? "").trim(),
    bingVerification: String(form.get("bingVerification") ?? "").trim(),
    ga4Id: String(form.get("ga4Id") ?? "").trim(),
  });
  revalidateSeoRoutes();
  return { ok: true, message: "Global SEO & verification settings saved." };
}

export async function savePageSeoAction(form: FormData) {
  await requireAdmin();
  const route = String(form.get("route") ?? "").trim();
  if (!route) return { ok: false, message: "Route is required." };
  await updatePageSeo(route, {
    title: String(form.get("title") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    keywords: String(form.get("keywords") ?? "").trim(),
  });
  revalidateSeoRoutes();
  return { ok: true, message: `SEO updated for ${route}` };
}

export async function saveStoreTemplateAction(form: FormData) {
  await requireAdmin();
  await updateSeoSettings({
    storeTitleTemplate: String(form.get("storeTitleTemplate") ?? "").trim(),
    storeDescriptionTemplate: String(form.get("storeDescriptionTemplate") ?? "").trim(),
    storeKeywordsTemplate: String(form.get("storeKeywordsTemplate") ?? "").trim(),
  });
  revalidateSeoRoutes();
  return { ok: true, message: "Store SEO templates updated." };
}

export async function saveStoreSeoOverrideAction(form: FormData) {
  await requireAdmin();
  const storeId = Number(form.get("storeId"));
  const slug = String(form.get("slug") ?? "").trim();
  if (!storeId) return { ok: false, message: "Select a valid store." };
  await updateStoreSeoOverride(storeId, {
    seo_title: String(form.get("seo_title") ?? ""),
    seo_description: String(form.get("seo_description") ?? ""),
    seo_keywords: String(form.get("seo_keywords") ?? ""),
  });
  if (slug) {
    revalidatePath(`/s/${slug}`);
    await pingIndexNow([`/s/${slug}`]);
  }
  revalidatePath("/admin/seo");
  return { ok: true, message: "Store SEO override saved & IndexNow notified." };
}

export async function saveLlmsIntroAction(form: FormData) {
  await requireAdmin();
  await updateSeoSettings({
    llmsIntro: String(form.get("llmsIntro") ?? "").trim(),
  });
  revalidateSeoRoutes();
  return { ok: true, message: "llms.txt intro updated." };
}

export async function generateAgentKeyAction() {
  await requireAdmin();
  const res = await generateAgentApiKey();
  revalidatePath("/admin/seo");
  return { ok: true, ...res };
}

export async function pingIndexNowAction(urlsCsv?: string) {
  await requireAdmin();
  if (urlsCsv && urlsCsv.trim()) {
    const custom = urlsCsv
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return pingIndexNow(custom);
  }

  const blogs = await listBlogs({ status: "published", limit: 200 });
  const urls = [
    "/",
    "/up",
    "/search",
    "/plans",
    "/for-store-owners",
    "/agent",
    "/blog",
    "/help/store-setup",
    "/about",
    "/contact",
    "/privacy",
    "/refund-policy",
    "/terms",
    "/llms.txt",
    "/llms-full.txt",
    ...UP_DISTRICTS.map((d) => `/up/${d.slug}`),
    ...blogs.map((b) => `/blog/${b.slug}`),
  ];
  return pingIndexNow(urls);
}

export async function saveBlogAction(form: FormData) {
  await requireAdmin();
  const idRaw = form.get("id");
  const id = idRaw ? Number(idRaw) : undefined;
  const title = String(form.get("title") ?? "").trim();
  const excerpt = String(form.get("excerpt") ?? "").trim();
  const content = String(form.get("content") ?? "").trim();
  if (!title || !content) {
    return { ok: false, message: "Title and Markdown content are required." };
  }
  const tags = String(form.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const status = String(form.get("status") ?? "draft") === "published" ? "published" : "draft";

  const saved = await upsertBlog({
    id,
    slug: String(form.get("slug") ?? "").trim(),
    title,
    excerpt: excerpt || content.slice(0, 155),
    content,
    category: String(form.get("category") ?? "Guides").trim(),
    tags,
    seo_title: String(form.get("seo_title") ?? "").trim(),
    seo_description: String(form.get("seo_description") ?? "").trim(),
    seo_keywords: String(form.get("seo_keywords") ?? "").trim(),
    cover_image: String(form.get("cover_image") ?? "").trim(),
    author: String(form.get("author") ?? "").trim(),
    status,
  });

  revalidatePath("/blog");
  revalidatePath(`/blog/${saved.slug}`);
  revalidatePath("/admin/blogs");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");

  if (saved.status === "published") {
    await pingIndexNow([`/blog`, `/blog/${saved.slug}`]);
  }
  return { ok: true, blog: saved, message: `Blog "${saved.title}" saved (${saved.status}).` };
}

export async function deleteBlogAction(id: number) {
  await requireAdmin();
  const existing = await getBlogById(id);
  const ok = await deleteBlog(id);
  revalidatePath("/blog");
  if (existing) revalidatePath(`/blog/${existing.slug}`);
  revalidatePath("/admin/blogs");
  return { ok, message: ok ? "Blog deleted." : "Blog not found." };
}
