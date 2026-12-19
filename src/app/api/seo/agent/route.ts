import type { Collection } from "mongodb";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDbAndEnsureSeed } from "@/lib/db";
import {
  getSeoSettings,
  runSeoAudit,
  updatePageSeo,
  updateSeoSettings,
  updateStoreSeoOverride,
  verifyAgentApiKey,
} from "@/lib/seo";
import { deleteBlog, listBlogs, upsertBlog } from "@/lib/blogs";
import { pingIndexNow } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

async function authorize(req: Request): Promise<boolean> {
  const auth = req.headers.get("authorization") ?? "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  return verifyAgentApiKey(match[1]);
}

export async function GET(req: Request) {
  if (!(await authorize(req))) {
    return NextResponse.json({ error: "Unauthorized. Provide Bearer PP_SEO_API_KEY." }, { status: 401 });
  }
  const [settings, audit, mdb] = await Promise.all([
    getSeoSettings(),
    runSeoAudit(),
    getDbAndEnsureSeed(),
  ]);
  const stores = await (mdb.collection("stores") as unknown as Collection<Record<string, unknown>>)
    .find({ status: "live" }, { projection: { _id: 1, name: 1, slug: 1, district: 1, state: 1, seo_title: 1, seo_description: 1 } })
    .limit(200)
    .toArray();

  const safeSettings = { ...settings, agentApiKeyHash: undefined };
  return NextResponse.json({ ok: true, settings: safeSettings, audit, stores });
}

function optStr(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

export async function POST(req: Request) {
  if (!(await authorize(req))) {
    return NextResponse.json({ error: "Unauthorized. Provide Bearer PP_SEO_API_KEY." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const action = String(body.action ?? "");

  switch (action) {
    case "seo_audit": {
      const audit = await runSeoAudit();
      return NextResponse.json({ ok: true, audit });
    }

    case "update_global_seo": {
      const updated = await updateSeoSettings({
        defaultTitle: optStr(body.defaultTitle),
        globalTitleTemplate: optStr(body.globalTitleTemplate),
        defaultDescription: optStr(body.defaultDescription),
        defaultKeywords: optStr(body.defaultKeywords),
        ogImage: optStr(body.ogImage),
        googleVerification: optStr(body.googleVerification),
        bingVerification: optStr(body.bingVerification),
        ga4Id: optStr(body.ga4Id),
        storeTitleTemplate: optStr(body.storeTitleTemplate),
        storeDescriptionTemplate: optStr(body.storeDescriptionTemplate),
        storeKeywordsTemplate: optStr(body.storeKeywordsTemplate),
      });
      revalidatePath("/", "layout");
      const safe = { ...updated, agentApiKeyHash: undefined };
      return NextResponse.json({ ok: true, settings: safe });
    }

    case "update_page_seo": {
      const route = String(body.route ?? "").trim();
      if (!route) return NextResponse.json({ error: "route is required" }, { status: 400 });
      const updated = await updatePageSeo(route, {
        title: optStr(body.title),
        description: optStr(body.description),
        keywords: optStr(body.keywords),
      });
      revalidatePath(route);
      return NextResponse.json({ ok: true, route, page: updated.pages[route] });
    }

    case "update_store_seo": {
      const storeId = Number(body.storeId);
      if (!storeId) return NextResponse.json({ error: "storeId is required" }, { status: 400 });
      const ok = await updateStoreSeoOverride(storeId, {
        seo_title: optStr(body.seo_title),
        seo_description: optStr(body.seo_description),
        seo_keywords: optStr(body.seo_keywords),
      });
      if (!ok) return NextResponse.json({ error: "Store not found" }, { status: 404 });
      revalidatePath("/stores");
      return NextResponse.json({ ok: true, storeId });
    }

    case "update_llms_txt": {
      const llmsIntro = String(body.llmsIntro ?? "").trim();
      if (!llmsIntro) return NextResponse.json({ error: "llmsIntro is required" }, { status: 400 });
      await updateSeoSettings({ llmsIntro });
      return NextResponse.json({ ok: true, llmsIntro });
    }

    case "list_blog_posts": {
      const st = body.status === "published" || body.status === "draft" ? body.status : "all";
      const blogs = await listBlogs({ status: st, limit: Number(body.limit) || 50 });
      return NextResponse.json({ ok: true, blogs });
    }

    case "publish_blog_post": {
      if (!body.title || !body.content) {
        return NextResponse.json({ error: "title and content are required" }, { status: 400 });
      }
      const blog = await upsertBlog({
        id: body.id ? Number(body.id) : undefined,
        slug: optStr(body.slug),
        title: String(body.title),
        excerpt: String(body.excerpt || String(body.content).slice(0, 155)),
        content: String(body.content),
        category: body.category ? String(body.category) : "Guides",
        tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
        seo_title: body.seo_title ? String(body.seo_title) : undefined,
        seo_description: body.seo_description ? String(body.seo_description) : undefined,
        seo_keywords: body.seo_keywords ? String(body.seo_keywords) : undefined,
        author: body.author ? String(body.author) : undefined,
        status: body.status === "draft" ? "draft" : "published",
      });
      revalidatePath("/blog");
      revalidatePath(`/blog/${blog.slug}`);
      revalidatePath("/sitemap.xml");
      const indexNow = blog.status === "published" ? await pingIndexNow(["/blog", `/blog/${blog.slug}`]) : null;
      return NextResponse.json({ ok: true, blog, indexNow });
    }

    case "delete_blog_post": {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
      const ok = await deleteBlog(id);
      revalidatePath("/blog");
      return NextResponse.json({ ok });
    }

    case "ping_indexnow": {
      const urls = Array.isArray(body.urls) ? body.urls.map(String) : ["/", "/stores", "/blog", "/llms.txt"];
      const res = await pingIndexNow(urls);
      return NextResponse.json(res);
    }

    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  }
}
