import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";

const AI_AND_SEARCH_AGENTS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "PerplexityBot",
];

export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL.replace(/\/$/, "");
  const disallow = ["/admin", "/admin/", "/dashboard", "/dashboard/", "/api/", "/login"];
  const allow = ["/", "/up", "/up/", "/search", "/plans", "/for-store-owners", "/agent", "/blog", "/contact", "/s/", "/d/", "/llms.txt", "/llms-full.txt"];

  return {
    rules: [
      ...AI_AND_SEARCH_AGENTS.map((userAgent) => ({
        userAgent,
        allow,
        disallow,
      })),
      {
        userAgent: "*",
        allow,
        disallow,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
