import type { Collection } from "mongodb";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getDbAndEnsureSeed } from "@/lib/db";
import { getSeoSettings } from "@/lib/seo";
import { listBlogs } from "@/lib/blogs";
import { UP_DISTRICTS } from "@/lib/up-districts";

export const dynamic = "force-dynamic";

export async function GET() {
  const [settings, blogs, mdb] = await Promise.all([
    getSeoSettings(),
    listBlogs({ status: "published", limit: 50 }),
    getDbAndEnsureSeed(),
  ]);
  const base = SITE_URL.replace(/\/$/, "");

  const stores = await (mdb.collection("stores") as unknown as Collection<Record<string, unknown>>)
    .find({ status: "live" })
    .sort({ licence_verified: -1, name: 1 })
    .limit(200)
    .toArray();

  const districts = Array.from(
    new Set(stores.map((s) => `${String(s.district ?? "")}, ${String(s.state ?? "")}`).filter((d) => d !== ", ")),
  ).sort();

  const storeSection = stores
    .map((s) => {
      const verified = s.licence_verified ? "Verified Drug Licence" : "Licence Submitted";
      return `- **${String(s.name ?? "")}** (${String(s.district ?? "")}, ${String(s.state ?? "")} ${String(s.pincode ?? "")}) — ${verified} | Form 20: ${String(s.licence_20 || "N/A")} | Pharmacist: ${String(s.pharmacist_name || "N/A")} | URL: ${base}/s/${String(s.slug ?? "")}`;
    })
    .join("\n");

  const blogSection = blogs
    .map(
      (b) => `### ${b.title}
URL: ${base}/blog/${b.slug}
Category: ${b.category} | Published: ${b.published_at || b.created_at}
Summary: ${b.excerpt}

${b.content.slice(0, 1200)}
`,
    )
    .join("\n---\n\n");

  const body = `# ${BRAND.name} — Full Knowledge Base for AI Assistants

${settings.llmsIntro}

## Pricing & Partner Program
- **1 Year Subdomain Plan:** ₹${BRAND.priceHalfYearly} (MRP ₹${BRAND.priceHalfYearlyMrp}) — ${BRAND.trialDays}-day free trial, 1 year technical support (WhatsApp only), onboarding training.
- **1 Year Custom Domain Plan:** ₹${BRAND.priceYearly} (MRP ₹${BRAND.priceYearlyMrp}) — custom domain connection, no 7-day free trial, 1 year technical support (WhatsApp only), onboarding training.
- **Agent / Partner Commission:** ₹${BRAND.agentCommissionHalfYearly} (1y Subdomain) / ₹${BRAND.agentCommissionYearly} (1y Custom Domain), minimum ₹500 to ₹2,000 UPI payout within 24 hours.

## All 75 Uttar Pradesh Districts Covered (Cities, Tehsils & Villages)
${UP_DISTRICTS.map((d) => `- [${d.name} (${d.nameHi})](${base}/up/${d.slug})`).join("\n")}

## Covered Districts & States (${districts.length})
${districts.join(" · ") || "Uttar Pradesh"}

## Live Licensed Medical Stores (${stores.length})
${storeSection || "No live stores yet."}

## Published Pharmacy & UP FSDA Blog Articles (${blogs.length})
${blogSection || "No published articles yet."}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
