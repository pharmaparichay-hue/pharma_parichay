import { customDomainUrl, SUBDOMAINS_ENABLED, subdomainUrl } from "./domains";

export const BRAND = {
  name: "Pharma Parichay",
  nameHi: "फ़ार्मा परिचय",
  nameMr: "फार्मा परिचय",
  tagline: "Every medical store, online and transparent",
  domain: "pharmaparichay.com",
  taglineHi: "बनाइए अपने Medical Store का Online परिचय",
  taglineMr: "बनवा तुमच्या Medical Store चा Online परिचय",
  supportEmail: "support@pharmaparichay.com",
  priceYearly: 999,
  priceYearlyMrp: 4999,
  priceHalfYearly: 499,
  priceHalfYearlyMrp: 3999,
  referralYearly: 150,
  referralHalfYearly: 99,
  agentCommissionYearly: 250,
  agentCommissionHalfYearly: 99,
  gstRate: 0.18,
  trialDays: 7,
  offerActive: true,
  offerLimit: 100,
} as const;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Public address of a store's website (verified custom domain -> wildcard subdomain -> `/s/slug` fallback). */
export function storeUrl(slug: string, customDomain?: string | null, domainVerified?: boolean | number): string {
  if (customDomain && domainVerified) {
    return customDomainUrl(customDomain, SITE_URL);
  }
  if (SUBDOMAINS_ENABLED) {
    return subdomainUrl(slug, SITE_URL);
  }
  return `${SITE_URL}/s/${slug}`;
}

export function displayUrl(slug: string, customDomain?: string | null, domainVerified?: boolean | number): string {
  return storeUrl(slug, customDomain, domainVerified).replace(/^https?:\/\//, "");
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Not yet";
  const d = new Date(value.includes("T") || value.length <= 10 ? value : value.replace(" ", "T") + "Z");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTime(hhmm: string | null | undefined): string {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function rupees(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
