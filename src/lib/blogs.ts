import "server-only";
import type { Collection, Db, Filter } from "mongodb";
import { getDbAndEnsureSeed } from "./db";
import { nextId } from "./mongodb";
import { BRAND } from "./brand";

export type BlogStatus = "draft" | "published";

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  cover_image: string;
  author: string;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type BlogDoc = {
  _id: number;
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  category?: string;
  tags?: string[];
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  cover_image?: string;
  author?: string;
  status?: string;
  published_at?: string | null;
  created_at?: string;
  updated_at?: string;
};

function blogsCol(mdb: Db): Collection<BlogDoc> {
  return mdb.collection<BlogDoc>("blogs");
}

function mapBlogDoc(doc: BlogDoc): BlogPost {
  const title = String(doc.title ?? "");
  const excerpt = String(doc.excerpt ?? "");
  return {
    id: Number(doc._id),
    slug: String(doc.slug ?? ""),
    title,
    excerpt,
    content: String(doc.content ?? ""),
    category: String(doc.category ?? "Guides"),
    tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
    seo_title: String(doc.seo_title || title),
    seo_description: String(doc.seo_description || excerpt),
    seo_keywords: String(doc.seo_keywords ?? ""),
    cover_image: String(doc.cover_image ?? ""),
    author: String(doc.author || `${BRAND.name} Editorial`),
    status: doc.status === "published" ? "published" : "draft",
    published_at: doc.published_at ? String(doc.published_at) : null,
    created_at: String(doc.created_at ?? new Date().toISOString()),
    updated_at: String(doc.updated_at ?? new Date().toISOString()),
  };
}

export function slugifyBlog(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || `post-${Date.now()}`;
}

const STARTER_BLOGS = [
  {
    slug: "up-fsda-medical-store-website-weekly-stock-guide",
    title: "UP FSDA Medical Store Website & Weekly Stock Disclosure Guide (2026)",
    excerpt:
      "Everything retail chemists and pharmacies in Uttar Pradesh need to display online: Form 20/21 drug licence, registered pharmacist, and weekly medicine stock with MRP and selling price.",
    category: "FSDA Compliance",
    tags: ["UP FSDA", "Medical Store Website", "Weekly Stock", "Form 20 21"],
    seo_title: "UP FSDA Medical Store Website & Weekly Stock Guide · Pharma Parichay",
    seo_description:
      "Complete guide for Uttar Pradesh medical stores on publishing Form 20/21 drug licence, pharmacist details, and weekly medicine stock online.",
    seo_keywords: "UP FSDA medical store website, weekly medicine stock disclosure, Form 20 21 pharmacy website",
    author: "Pharma Parichay Compliance Team",
    status: "published" as const,
    content: `## Why Medical Stores in Uttar Pradesh Need an Online Presence

Customers and regulators increasingly expect transparent information from local medical stores before visiting. A dedicated store page builds immediate trust and helps patients check availability without calling repeatedly.

### What Every Pharmacy Website Should Display

- **Form 20 & Form 21 Drug Licence Numbers** with validity date and licence holder name
- **Registered Pharmacist Details** including State Pharmacy Council registration number and photo
- **Weekly Medicine Stock Disclosure** showing Brand Name, Generic/Salt composition, Manufacturer, Batch, Expiry, MRP, Selling Price, and Quantity
- **Last Updated Timestamp** so visitors know the stock list is current
- **Scannable Counter QR Code** for walk-in patients to verify prices and store details on their phone

### How Pharma Parichay Helps in 10 Minutes

1. Sign in with your email OTP — no complex passwords required.
2. Complete the guided 6-step store setup (Business, Licence, Pharmacist, Location, Photos, Address).
3. Publish your weekly stock via Excel/CSV upload or the Quick Mobile Edit Grid.
4. Print your counter QR poster and share your store link on WhatsApp and Google Maps.`,
  },
  {
    slug: "generic-vs-branded-medicines-transparency-guide",
    title: "Generic Salt vs Branded Medicines: Helping Patients Compare Prices Transparently",
    excerpt:
      "How displaying both Brand Name and Generic/Salt composition in your pharmacy stock list builds patient confidence and boosts repeat visits.",
    category: "Medicine Guides",
    tags: ["Generic Medicines", "Salt Composition", "MRP Transparency", "Chemists"],
    seo_title: "Generic Salt vs Branded Medicines Transparency Guide · Pharma Parichay",
    seo_description:
      "Learn how showing generic salt names alongside brand names and selling prices helps medical stores build customer trust.",
    seo_keywords: "generic salt medicine comparison, pharmacy MRP selling price, medical store trust India",
    author: "Pharma Parichay Editorial",
    status: "published" as const,
    content: `## Why Salt Composition Matters to Patients

When a patient searches for **Paracetamol 650mg** or **Pantoprazole 40mg**, they often look by either the popular brand name or the active salt. Listing both fields makes your medical store discoverable on search engines and AI assistants.

### Benefits for Your Medical Store

- **Higher Search Visibility:** Patients searching either brand or salt find your local store.
- **Clear Price Comparison:** Showing MRP alongside your store's selling price highlights genuine savings.
- **Fewer Phone Calls:** Walk-in and regular customers check stock status ("In stock" / "Low stock" / "Out of stock") before travelling.

### Best Practices for Stock Updates

- Keep **Brand Name**, **Generic/Salt**, and **Manufacturer** accurate for every item.
- Update quantities weekly or whenever high-demand medicines go out of stock.`,
  },
  {
    slug: "how-to-launch-medical-store-website-in-10-minutes",
    title: "How to Launch Your Medical Store Website & Counter QR Code in 10 Minutes",
    excerpt:
      "A step-by-step walkthrough for pharmacy owners across Lucknow, Kanpur, Varanasi, Agra, and all Indian districts to get online without any technical skills.",
    category: "Pharmacy Growth",
    tags: ["Store Setup", "Counter QR", "Digital Pharmacy", "Local SEO"],
    seo_title: "Launch Your Medical Store Website in 10 Minutes · Pharma Parichay",
    seo_description:
      "Step-by-step guide for medical store owners to create a verified website, upload stock, and print a counter QR code in 10 minutes.",
    seo_keywords: "create medical store website, pharmacy counter QR code, online medical store India",
    author: "Pharma Parichay Onboarding Team",
    status: "published" as const,
    content: `## Go Digital Without Hiring a Web Developer

Most local pharmacies rely only on word-of-mouth. With **Pharma Parichay**, any licensed medical store gets a fast, mobile-friendly website with its own link and printable counter QR code.

### 4 Quick Steps to Go Live

1. **Register with Email OTP:** Enter your email and verify in seconds.
2. **Add Store & Licence Details:** Fill in your shop name, Form 20/21 licence, and registered pharmacist details.
3. **Pin Your Shop Location:** Drop your map pin so nearby patients can open Google Maps directions in one tap.
4. **Add Medicines & Print QR:** Upload your stock sheet or pick from 4,500+ pre-loaded Indian medicine suggestions, then print your A4 QR poster for the billing counter.

### Pro Tip for Local Ranking

Add your new Pharma Parichay website link to your **Google Business Profile** and **WhatsApp Business bio** to start getting local search traffic right away.`,
  },
];

let seededBlogsPromise: Promise<void> | null = null;

async function ensureStarterBlogs() {
  if (seededBlogsPromise) return seededBlogsPromise;
  seededBlogsPromise = (async () => {
    const mdb = await getDbAndEnsureSeed();
    const count = await blogsCol(mdb).countDocuments({});
    if (count > 0) return;
    const now = new Date().toISOString();
    for (const item of STARTER_BLOGS) {
      const id = await nextId("blogs");
      await blogsCol(mdb).insertOne({
        _id: id,
        ...item,
        cover_image: "",
        published_at: now,
        created_at: now,
        updated_at: now,
      });
    }
  })();
  return seededBlogsPromise;
}

export async function listBlogs(opts?: {
  status?: BlogStatus | "all";
  category?: string;
  q?: string;
  limit?: number;
}): Promise<BlogPost[]> {
  await ensureStarterBlogs();
  const mdb = await getDbAndEnsureSeed();
  const where: Filter<BlogDoc> = {};
  if (opts?.status && opts.status !== "all") where.status = opts.status;
  if (opts?.category && opts.category !== "all") where.category = opts.category;
  if (opts?.q?.trim()) {
    const rx = new RegExp(opts.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    where.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }, { category: rx }];
  }
  const docs = await blogsCol(mdb)
    .find(where)
    .sort({ published_at: -1, created_at: -1 })
    .limit(opts?.limit ?? 100)
    .toArray();
  return docs.map(mapBlogDoc);
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  await ensureStarterBlogs();
  const mdb = await getDbAndEnsureSeed();
  const doc = await blogsCol(mdb).findOne({ slug });
  return doc ? mapBlogDoc(doc) : null;
}

export async function getBlogById(id: number): Promise<BlogPost | null> {
  await ensureStarterBlogs();
  const mdb = await getDbAndEnsureSeed();
  const doc = await blogsCol(mdb).findOne({ _id: id });
  return doc ? mapBlogDoc(doc) : null;
}

export type UpsertBlogInput = {
  id?: number;
  slug?: string;
  title: string;
  excerpt: string;
  content: string;
  category?: string;
  tags?: string[];
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  cover_image?: string;
  author?: string;
  status: BlogStatus;
};

export async function upsertBlog(input: UpsertBlogInput): Promise<BlogPost> {
  await ensureStarterBlogs();
  const mdb = await getDbAndEnsureSeed();
  const now = new Date().toISOString();
  const baseSlug = slugifyBlog(input.slug?.trim() || input.title);

  if (input.id) {
    const existing = await blogsCol(mdb).findOne({ _id: input.id });
    if (existing) {
      const published_at =
        input.status === "published" ? existing.published_at || now : null;
      await blogsCol(mdb).updateOne(
        { _id: input.id },
        {
          $set: {
            slug: baseSlug,
            title: input.title.trim(),
            excerpt: input.excerpt.trim(),
            content: input.content,
            category: (input.category || "Guides").trim(),
            tags: input.tags ?? [],
            seo_title: (input.seo_title || input.title).trim(),
            seo_description: (input.seo_description || input.excerpt).trim(),
            seo_keywords: (input.seo_keywords || "").trim(),
            cover_image: (input.cover_image || "").trim(),
            author: (input.author || `${BRAND.name} Editorial`).trim(),
            status: input.status,
            published_at,
            updated_at: now,
          },
        },
      );
      const updated = await blogsCol(mdb).findOne({ _id: input.id });
      if (updated) return mapBlogDoc(updated);
    }
  }

  let finalSlug = baseSlug;
  const dup = await blogsCol(mdb).findOne({ slug: finalSlug });
  if (dup) finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const id = await nextId("blogs");
  const doc = {
    _id: id,
    slug: finalSlug,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content,
    category: (input.category || "Guides").trim(),
    tags: input.tags ?? [],
    seo_title: (input.seo_title || input.title).trim(),
    seo_description: (input.seo_description || input.excerpt).trim(),
    seo_keywords: (input.seo_keywords || "").trim(),
    cover_image: (input.cover_image || "").trim(),
    author: (input.author || `${BRAND.name} Editorial`).trim(),
    status: input.status,
    published_at: input.status === "published" ? now : null,
    created_at: now,
    updated_at: now,
  };
  await blogsCol(mdb).insertOne(doc);
  return mapBlogDoc(doc);
}

export async function deleteBlog(id: number): Promise<boolean> {
  await ensureStarterBlogs();
  const mdb = await getDbAndEnsureSeed();
  const res = await blogsCol(mdb).deleteOne({ _id: id });
  return res.deletedCount > 0;
}
