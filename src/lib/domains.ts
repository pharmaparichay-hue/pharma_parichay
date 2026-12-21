export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "pharmaparichay.com").trim().toLowerCase();
export const CNAME_TARGET = (process.env.NEXT_PUBLIC_CNAME_TARGET ?? `cname.${ROOT_DOMAIN}`).trim().toLowerCase();
export const SERVER_IP = (process.env.NEXT_PUBLIC_SERVER_IP ?? "").trim();
export const SUBDOMAINS_ENABLED = process.env.NEXT_PUBLIC_SUBDOMAINS !== "0";

const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

export type DnsRecord = {
  type: "A" | "CNAME" | "TXT";
  name: string;
  value: string;
  note: string;
};

export type HostKind =
  | { kind: "main" }
  | { kind: "subdomain"; slug: string }
  | { kind: "custom"; domain: string };

/** Extract `host` (without port) from a URL string. */
function urlHostname(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname.toLowerCase();
  } catch {
    return "localhost";
  }
}

/** Extract `port` (with colon, e.g. `:3001`) if non-standard. */
function urlPortSuffix(siteUrl: string): string {
  try {
    const u = new URL(siteUrl);
    return u.port ? `:${u.port}` : "";
  } catch {
    return "";
  }
}

/** Build the subdomain URL for a store slug (`nihal.localhost:3001` locally, `nihal.pharmaparichay.com` in prod). */
export function subdomainUrl(slug: string, siteUrl: string): string {
  const host = urlHostname(siteUrl);
  const port = urlPortSuffix(siteUrl);
  if (host === "localhost" || host === "127.0.0.1") {
    return `http://${slug}.localhost${port}`;
  }
  const base = host.startsWith("www.") ? host.slice(4) : host;
  const proto = siteUrl.startsWith("http://") ? "http://" : "https://";
  return `${proto}${slug}.${base}${port}`;
}

/** Build the public URL for a store's verified custom domain. */
export function customDomainUrl(domain: string, siteUrl: string): string {
  const clean = domain.toLowerCase();
  const isLocalTest = clean.endsWith(".local") || clean.endsWith(".test") || clean.endsWith(".localtest.me");
  if (isLocalTest && siteUrl.startsWith("http://")) {
    return `http://${clean}${urlPortSuffix(siteUrl)}`;
  }
  return `https://${clean}`;
}

/** Normalize and validate a user-supplied custom domain such as `www.nihalmedical.in`. */
export function cleanCustomDomain(raw: string): { domain: string; error?: string } {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .split(":")[0]
    .replace(/\.+$/, "");

  if (!cleaned) return { domain: "", error: "Enter a domain name, for example www.yourstore.in." };
  if (IPV4_RE.test(cleaned)) return { domain: cleaned, error: "Enter a domain name, not an IP address." };
  if (cleaned === "localhost" || cleaned.endsWith(".localhost")) {
    return { domain: cleaned, error: "Use your subdomain option for localhost addresses." };
  }
  if (cleaned === ROOT_DOMAIN || cleaned.endsWith(`.${ROOT_DOMAIN}`)) {
    return { domain: cleaned, error: `Do not enter a ${ROOT_DOMAIN} address here — choose it in the Subdomain section above.` };
  }
  if (!DOMAIN_RE.test(cleaned) || cleaned.length > 253) {
    return { domain: cleaned, error: "Enter a valid domain name like www.nihalmedical.in or nihalmedical.com." };
  }
  return { domain: cleaned };
}

/** DNS records a store owner adds at their registrar (Namecheap, GoDaddy, Hostinger, Cloudflare). */
export function dnsRecordsForDomain(domain: string, txtToken: string): DnsRecord[] {
  const parts = domain.split(".");
  const isApex = parts.length === 2;
  const records: DnsRecord[] = [];

  if (isApex) {
    records.push({
      type: "A",
      name: "@",
      value: SERVER_IP || "YOUR_SERVER_IP",
      note: "Points your root domain to Pharma Parichay.",
    });
    records.push({
      type: "CNAME",
      name: "www",
      value: CNAME_TARGET,
      note: "Optional: also makes www work.",
    });
  } else {
    records.push({
      type: "CNAME",
      name: parts[0],
      value: CNAME_TARGET,
      note: `Points ${domain} to Pharma Parichay.`,
    });
  }

  records.push({
    type: "TXT",
    name: isApex ? "_pharma-parichay" : `_pharma-parichay.${parts[0]}`,
    value: txtToken,
    note: "Verifies you own this domain.",
  });

  return records;
}

/** Classify an incoming HTTP Host header into main platform, store subdomain, or custom domain. */
export function classifyHost(rawHost: string, siteUrl: string): HostKind {
  const host = rawHost.trim().toLowerCase().split(":")[0];
  if (!host) return { kind: "main" };

  const configuredHost = urlHostname(siteUrl);
  const rootBase = configuredHost !== "localhost" && configuredHost !== "127.0.0.1"
    ? (configuredHost.startsWith("www.") ? configuredHost.slice(4) : configuredHost)
    : ROOT_DOMAIN;

  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]" ||
    IPV4_RE.test(host) ||
    host === rootBase ||
    host === `www.${rootBase}` ||
    host === ROOT_DOMAIN ||
    host === `www.${ROOT_DOMAIN}` ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".hostingersite.com")
  ) {
    return { kind: "main" };
  }

  if (host.endsWith(".localhost")) {
    const sub = host.slice(0, -".localhost".length);
    if (!sub || sub === "www" || sub.includes(".")) return { kind: "main" };
    return { kind: "subdomain", slug: sub };
  }

  if (host.endsWith(`.${rootBase}`)) {
    const sub = host.slice(0, -(`.${rootBase}`).length);
    if (!sub || sub === "www" || sub.includes(".")) return { kind: "main" };
    return { kind: "subdomain", slug: sub };
  }

  if (host.endsWith(`.${ROOT_DOMAIN}`)) {
    const sub = host.slice(0, -(`.${ROOT_DOMAIN}`).length);
    if (!sub || sub === "www" || sub.includes(".")) return { kind: "main" };
    return { kind: "subdomain", slug: sub };
  }

  return { kind: "custom", domain: host };
}
