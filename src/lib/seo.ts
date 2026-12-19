import "server-only";
import crypto from "node:crypto";
import type { Collection, Db } from "mongodb";
import { getDbAndEnsureSeed } from "./db";
import { BRAND, SITE_URL } from "./brand";
import type { Store } from "./stores";

export type PageSeoConfig = {
  title: string;
  description: string;
  keywords: string;
};

export type SeoSettings = {
  globalTitleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string;
  ogImage: string;
  googleVerification: string;
  bingVerification: string;
  ga4Id: string;
  storeTitleTemplate: string;
  storeDescriptionTemplate: string;
  storeKeywordsTemplate: string;
  llmsIntro: string;
  indexNowKey: string;
  agentApiKeyHash: string;
  agentApiKeyPreview: string;
  pages: Record<string, PageSeoConfig>;
  updatedAt: string;
};

export const DEFAULT_SEO_PAGES: Record<string, PageSeoConfig> = {
  "/": {
    title: `${BRAND.name}: Medical Store Website & Weekly Stock Disclosure`,
    description:
      "Give your medical store its own website in 10 minutes: drug licence, registered pharmacist, weekly medicine stock & prices, and a counter QR code.",
    keywords: "medical store website, pharmacy stock list, UP FSDA compliance, medicine prices, Pharma Parichay",
  },
  "/stores": {
    title: "Find Licensed Medical Stores & Pharmacies · Pharma Parichay",
    description:
      "Browse verified medical stores and pharmacies by state and district with drug licence details, registered pharmacist info, and weekly medicine stock.",
    keywords: "find medical store, licensed pharmacy directory, chemist near me, Uttar Pradesh medical stores",
  },
  "/search": {
    title: "Search Medicine Prices & Live Pharmacy Stock · Pharma Parichay",
    description:
      "Search medicine brands, generic salts, MRP, and live availability across licensed medical stores near you.",
    keywords: "medicine price check, generic medicine salt search, pharmacy stock availability, MRP medicine search",
  },
  "/plans": {
    title: "Plans & Pricing for Medical Stores · Pharma Parichay",
    description:
      "Affordable 1-year medical store website plans: ₹499/year Subdomain Plan (with 7-day free trial) and ₹999/year Custom Domain Plan (no 7-day trial), SSL, QR code, and WhatsApp technical support.",
    keywords: "medical store website pricing, pharmacy software price India, Pharma Parichay plans",
  },
  "/for-store-owners": {
    title: "For Medical Store Owners: Go Online in 10 Minutes · Pharma Parichay",
    description:
      "Create your pharmacy website without coding. Display Form 20/21 drug licence, pharmacist details, weekly stock list, and counter QR code.",
    keywords: "medical store owner website, pharmacy digital presence, FSDA UP compliance website",
  },
  "/agent": {
    title: "Partner & Agent Refer & Earn Program · Pharma Parichay",
    description:
      "Earn ₹99 to ₹250 commission for every medical store you help register on Pharma Parichay with 24-hour UPI payouts.",
    keywords: "Pharma Parichay agent program, medical store referral earn, pharmacy field partner India",
  },
  "/blog": {
    title: "Pharmacy & UP FSDA Compliance Blog · Pharma Parichay",
    description:
      "Guides on UP FSDA compliance, weekly medicine stock disclosure, generic vs branded medicines, and growing your medical store online.",
    keywords: "UP FSDA guidelines, medical store blog, pharmacy compliance India, generic medicine guide",
  },
  "/help/store-setup": {
    title: "Store Setup Guide & FAQs · Pharma Parichay",
    description:
      "Step-by-step guide to setting up your Pharma Parichay store profile, uploading drug licence, pinning shop location, and publishing weekly stock.",
    keywords: "Pharma Parichay setup guide, how to upload medicine stock, medical store QR setup",
  },
};

const DEFAULT_LLMS_INTRO = `${BRAND.name} (${SITE_URL}) helps licensed retail medical stores and pharmacies across India — especially Uttar Pradesh — launch their own public transparency website in 10 minutes.
Every store page displays Form 20/21 drug licence details, registered pharmacist information, store timings, map location, a scannable counter QR code, and a weekly updated medicine stock & price disclosure (Brand, Generic/Salt, Manufacturer, Batch, Expiry, MRP, Selling Price, Quantity).`;

function generateRandomKey(prefix = ""): string {
  return prefix + crypto.randomBytes(16).toString("hex");
}

function defaultSeoSettings(): SeoSettings {
  return {
    globalTitleTemplate: `%s · ${BRAND.name}`,
    defaultTitle: DEFAULT_SEO_PAGES["/"].title,
    defaultDescription: DEFAULT_SEO_PAGES["/"].description,
    defaultKeywords: DEFAULT_SEO_PAGES["/"].keywords,
    ogImage: "/icon.png",
    googleVerification: "",
    bingVerification: "",
    ga4Id: "",
    storeTitleTemplate: `{store_name} · Licensed Medical Store in {district}, {state} · ${BRAND.name}`,
    storeDescriptionTemplate:
      "Check live medicine stock, prices, drug licence & registered pharmacist details for {store_name} at {address}, {district}, {state}.",
    storeKeywordsTemplate:
      "{store_name}, medical store in {district}, pharmacy {district}, medicine stock {district}, {state} pharmacy",
    llmsIntro: DEFAULT_LLMS_INTRO,
    indexNowKey: generateRandomKey(),
    agentApiKeyHash: "",
    agentApiKeyPreview: "",
    pages: { ...DEFAULT_SEO_PAGES },
    updatedAt: new Date().toISOString(),
  };
}

type StoreDoc = {
  _id: number;
  name?: string;
  slug?: string;
  seo_title?: string;
  seo_description?: string;
  store_photo?: string;
  hero_bg?: string;
  latitude?: number;
  longitude?: number;
  status?: string;
};

function seoCol(mdb: Db): Collection<{ _id: string } & Record<string, unknown>> {
  return mdb.collection<{ _id: string } & Record<string, unknown>>("seo_settings");
}

let cachedSeo: { value: SeoSettings; expiresAt: number } | null = null;

export async function getSeoSettings(): Promise<SeoSettings> {
  if (cachedSeo && Date.now() < cachedSeo.expiresAt) {
    return cachedSeo.value;
  }
  const mdb = await getDbAndEnsureSeed();
  const doc = await seoCol(mdb).findOne({ _id: "global" } as Record<string, unknown>);
  const base = defaultSeoSettings();
  if (!doc) {
    await seoCol(mdb).insertOne({ _id: "global", ...base });
    cachedSeo = { value: base, expiresAt: Date.now() + 30_000 };
    return base;
  }
  const mergedPages: Record<string, PageSeoConfig> = { ...DEFAULT_SEO_PAGES };
  if (doc.pages && typeof doc.pages === "object") {
    for (const [k, v] of Object.entries(doc.pages as Record<string, PageSeoConfig>)) {
      if (v && typeof v === "object") {
        mergedPages[k] = {
          title: v.title || mergedPages[k]?.title || base.defaultTitle,
          description: v.description || mergedPages[k]?.description || base.defaultDescription,
          keywords: v.keywords || mergedPages[k]?.keywords || base.defaultKeywords,
        };
      }
    }
  }
  const result = {
    ...base,
    ...(doc as Partial<SeoSettings>),
    indexNowKey: String(doc.indexNowKey || base.indexNowKey),
    pages: mergedPages,
  };
  cachedSeo = { value: result, expiresAt: Date.now() + 30_000 };
  return result;
}

export type SeoSettingsPatch = Partial<
  Omit<SeoSettings, "agentApiKeyHash" | "agentApiKeyPreview" | "updatedAt">
>;

export async function updateSeoSettings(patch: SeoSettingsPatch): Promise<SeoSettings> {
  const current = await getSeoSettings();
  const next: SeoSettings = {
    ...current,
    ...patch,
    pages: patch.pages ? { ...current.pages, ...patch.pages } : current.pages,
    updatedAt: new Date().toISOString(),
  };
  const mdb = await getDbAndEnsureSeed();
  await seoCol(mdb).updateOne(
    { _id: "global" } as Record<string, unknown>,
    { $set: { ...next } },
    { upsert: true },
  );
  cachedSeo = { value: next, expiresAt: Date.now() + 30_000 };
  return next;
}

export async function updatePageSeo(route: string, config: Partial<PageSeoConfig>): Promise<SeoSettings> {
  const current = await getSeoSettings();
  const existing = current.pages[route] ?? {
    title: current.defaultTitle,
    description: current.defaultDescription,
    keywords: current.defaultKeywords,
  };
  const updatedPage: PageSeoConfig = {
    title: config.title ?? existing.title,
    description: config.description ?? existing.description,
    keywords: config.keywords ?? existing.keywords,
  };
  return updateSeoSettings({
    pages: {
      ...current.pages,
      [route]: updatedPage,
    },
  });
}

export async function generateAgentApiKey(): Promise<{ rawKey: string; preview: string }> {
  const rawKey = `pp_seo_${crypto.randomBytes(20).toString("hex")}`;
  const hash = crypto.createHash("sha256").update(rawKey).digest("hex");
  const preview = `${rawKey.slice(0, 11)}...${rawKey.slice(-4)}`;
  const mdb = await getDbAndEnsureSeed();
  await getSeoSettings();
  await seoCol(mdb).updateOne(
    { _id: "global" } as Record<string, unknown>,
    { $set: { agentApiKeyHash: hash, agentApiKeyPreview: preview, updatedAt: new Date().toISOString() } },
  );
  return { rawKey, preview };
}

export async function verifyAgentApiKey(token: string | null | undefined): Promise<boolean> {
  if (!token) return false;
  const settings = await getSeoSettings();
  if (!settings.agentApiKeyHash) return false;
  const hash = crypto.createHash("sha256").update(token.trim()).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(settings.agentApiKeyHash), Buffer.from(hash));
  } catch {
    return false;
  }
}

export type StoreWithSeo = Store & {
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
};

function interpolateStoreTemplate(tpl: string, store: Store): string {
  return tpl
    .replaceAll("{store_name}", store.name || "")
    .replaceAll("{district}", store.district || "")
    .replaceAll("{state}", store.state || "")
    .replaceAll("{address}", store.address || "")
    .replaceAll("{pincode}", store.pincode || "");
}

export async function resolveStoreSeo(store: StoreWithSeo): Promise<PageSeoConfig> {
  const settings = await getSeoSettings();
  return {
    title: store.seo_title?.trim() || interpolateStoreTemplate(settings.storeTitleTemplate, store),
    description: store.seo_description?.trim() || interpolateStoreTemplate(settings.storeDescriptionTemplate, store),
    keywords: store.seo_keywords?.trim() || interpolateStoreTemplate(settings.storeKeywordsTemplate, store),
  };
}

export async function updateStoreSeoOverride(
  storeId: number,
  data: { seo_title?: string; seo_description?: string; seo_keywords?: string },
): Promise<boolean> {
  const mdb = await getDbAndEnsureSeed();
  const res = await mdb.collection<StoreDoc>("stores").updateOne(
    { _id: storeId },
    {
      $set: {
        seo_title: (data.seo_title ?? "").trim(),
        seo_description: (data.seo_description ?? "").trim(),
        seo_keywords: (data.seo_keywords ?? "").trim(),
      },
    },
  );
  return res.matchedCount > 0;
}

export type SeoAuditIssue = {
  severity: "high" | "medium" | "low";
  area: string;
  message: string;
  target?: string;
};

export type SeoAuditReport = {
  score: number;
  liveStoresCount: number;
  publishedBlogsCount: number;
  storesWithCustomSeo: number;
  issues: SeoAuditIssue[];
  auditedAt: string;
};

export async function runSeoAudit(): Promise<SeoAuditReport> {
  const mdb = await getDbAndEnsureSeed();
  const settings = await getSeoSettings();
  const issues: SeoAuditIssue[] = [];

  if (!settings.googleVerification) {
    issues.push({
      severity: "medium",
      area: "Verification",
      message: "Google Search Console verification meta tag is not configured yet.",
      target: "/admin/seo",
    });
  }
  if (!settings.bingVerification && !settings.googleVerification) {
    issues.push({
      severity: "low",
      area: "Verification",
      message: "Bing Webmaster verification tag is empty (recommended for ChatGPT Search & Bing).",
      target: "/admin/seo",
    });
  }
  if (!settings.agentApiKeyHash) {
    issues.push({
      severity: "low",
      area: "Automation",
      message: "Agent MCP API key has not been generated yet.",
      target: "/admin/seo",
    });
  }

  for (const [route, cfg] of Object.entries(settings.pages)) {
    if (!cfg.title || cfg.title.length < 20) {
      issues.push({
        severity: "high",
        area: "Page SEO",
        message: `Page ${route} has a short or missing SEO title.`,
        target: route,
      });
    }
    if (!cfg.description || cfg.description.length < 50) {
      issues.push({
        severity: "medium",
        area: "Page SEO",
        message: `Page ${route} meta description is under 50 characters.`,
        target: route,
      });
    }
  }

  const liveStores = await mdb.collection<StoreDoc>("stores")
    .find({ status: "live" })
    .limit(200)
    .toArray();
  const publishedBlogsCount = await mdb.collection("blogs").countDocuments({ status: "published" });

  let storesWithCustomSeo = 0;
  for (const s of liveStores) {
    if (s.seo_title?.trim() || s.seo_description?.trim()) storesWithCustomSeo++;
    if (!s.store_photo && !s.hero_bg) {
      issues.push({
        severity: "low",
        area: "Store Rich Preview",
        message: `Store "${s.name}" (${s.slug}) is missing a store photo for social/OG previews.`,
        target: `/s/${s.slug}`,
      });
    }
    if (!s.latitude || !s.longitude) {
      issues.push({
        severity: "medium",
        area: "Local Geo Schema",
        message: `Store "${s.name}" (${s.slug}) is missing latitude/longitude for Pharmacy GeoCoordinates schema.`,
        target: `/s/${s.slug}`,
      });
    }
  }

  if (publishedBlogsCount < 3) {
    issues.push({
      severity: "medium",
      area: "Content SEO",
      message: `Only ${publishedBlogsCount} published blog(s) found. Publish at least 3–5 local & FSDA guides to rank faster.`,
      target: "/admin/blogs",
    });
  }

  const penalty = issues.reduce((acc, i) => acc + (i.severity === "high" ? 10 : i.severity === "medium" ? 5 : 2), 0);
  const score = Math.max(20, Math.min(100, 100 - penalty));

  return {
    score,
    liveStoresCount: liveStores.length,
    publishedBlogsCount,
    storesWithCustomSeo,
    issues: issues.slice(0, 25),
    auditedAt: new Date().toISOString(),
  };
}
