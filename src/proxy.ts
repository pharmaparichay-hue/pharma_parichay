import { NextResponse, type NextRequest } from "next/server";
import { classifyHost } from "@/lib/domains";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const STORE_PATHS = new Set(["/", "/poster", "/qr.svg"]);

/** Route store subdomains (`<slug>.pharmaparichay.com` / `<slug>.localhost`) and custom domains. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/files") ||
    pathname.startsWith("/s/") ||
    pathname.startsWith("/d/")
  ) {
    return NextResponse.next();
  }

  if (pathname !== "/qr.svg" && /\.[a-z0-9]+$/i.test(pathname)) {
    return NextResponse.next();
  }

  const rawHost = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const classified = classifyHost(rawHost, SITE_URL);

  if (classified.kind === "main") {
    return NextResponse.next();
  }

  if (!STORE_PATHS.has(pathname)) {
    const targetBase = SITE_URL.includes("localhost") && !rawHost.includes("localhost")
      ? request.nextUrl.origin
      : SITE_URL;
    return NextResponse.redirect(new URL(pathname + request.nextUrl.search, targetBase));
  }

  const suffix = pathname === "/" ? "" : pathname;
  const url = request.nextUrl.clone();
  url.pathname = classified.kind === "subdomain"
    ? `/s/${classified.slug}${suffix}`
    : `/d/${encodeURIComponent(classified.domain)}${suffix}`;

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
