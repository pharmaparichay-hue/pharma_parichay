import { BRAND, SITE_URL } from "@/lib/brand";
import { getSeoSettings } from "@/lib/seo";
import { listBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

export async function GET() {
  const [settings, blogs] = await Promise.all([
    getSeoSettings(),
    listBlogs({ status: "published", limit: 20 }),
  ]);
  const base = SITE_URL.replace(/\/$/, "");

  const blogLines = blogs.map(
    (b) => `- [${b.title}](${base}/blog/${b.slug}): ${b.excerpt}`,
  );

  const body = `# ${BRAND.name} (${BRAND.domain})

> ${settings.llmsIntro}

## Key Public Pages
- [Home](${base}/): Platform overview and search
- [Uttar Pradesh All 75 Districts Coverage](${base}/up): Cheapest & easiest medical store website across all 75 UP districts, towns & villages
- [Find a Medical Store](${base}/stores): Directory of licensed pharmacies by state and district
- [Search Medicine Prices](${base}/search): Search brands, generic salts, MRP, and live pharmacy stock
- [For Store Owners](${base}/for-store-owners): Launch a compliant pharmacy website in 10 minutes
- [Plans & Pricing](${base}/plans): 1 Year Subdomain (₹${BRAND.priceHalfYearly}, ${BRAND.trialDays}-day free trial) & 1 Year Custom Domain (₹${BRAND.priceYearly}, no 7-day trial)
- [Partner & Agent Program](${base}/agent): Refer medical stores and earn ₹99–₹250 via UPI
- [Compliance & Pharmacy Blog](${base}/blog): Guides on UP FSDA rules, medicine salts, and local pharmacy SEO
- [Store Setup Guide](${base}/help/store-setup): Step-by-step setup documentation

## Full Knowledge Base
- [Full Live Directory & Blog Knowledge](${base}/llms-full.txt)
- [RSS Feed](${base}/blog/rss.xml)
- [XML Sitemap](${base}/sitemap.xml)

## Published Guides & Articles
${blogLines.length ? blogLines.join("\n") : "- No published articles yet."}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
