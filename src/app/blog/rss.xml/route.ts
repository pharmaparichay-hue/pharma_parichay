import { BRAND, SITE_URL } from "@/lib/brand";
import { listBlogs } from "@/lib/blogs";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const blogs = await listBlogs({ status: "published", limit: 50 });
  const base = SITE_URL.replace(/\/$/, "");

  const items = blogs
    .map((b) => {
      const link = `${base}/blog/${b.slug}`;
      const pubDate = new Date(b.published_at || b.created_at).toUTCString();
      return `    <item>
      <title>${escapeXml(b.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(b.category)}</category>
      <description>${escapeXml(b.excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BRAND.name)} Blog</title>
    <link>${escapeXml(base)}/blog</link>
    <description>UP FSDA compliance, pharmacy growth, and medicine transparency guides from ${escapeXml(BRAND.name)}.</description>
    <language>en-in</language>
    <atom:link href="${escapeXml(base)}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
