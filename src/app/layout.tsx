import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getSeoSettings } from "@/lib/seo";
import { getLang } from "@/app/get-lang";
import RootClient from "./root-client";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoSettings();
    const base = SITE_URL.replace(/\/$/, "");
    const ogImg = seo.ogImage.startsWith("http") ? seo.ogImage : `${base}${seo.ogImage}`;
    const other: Record<string, string> = {};
    if (seo.bingVerification) other["msvalidate.01"] = seo.bingVerification;

    return {
      metadataBase: new URL(base),
      icons: {
        icon: "/icon.png",
        shortcut: "/icon.png",
        apple: "/icon.png",
      },
      title: {
        default: seo.defaultTitle,
        template: seo.globalTitleTemplate || `%s · ${BRAND.name}`,
      },
      description: seo.defaultDescription,
      keywords: seo.defaultKeywords,
      verification: seo.googleVerification ? { google: seo.googleVerification } : undefined,
      other: Object.keys(other).length ? other : undefined,
      openGraph: {
        title: seo.defaultTitle,
        description: seo.defaultDescription,
        siteName: BRAND.name,
        type: "website",
        images: [{ url: ogImg }],
      },
    };
  } catch {
    return {
      title: {
        default: `${BRAND.name}: medical store website & weekly stock disclosure`,
        template: `%s · ${BRAND.name}`,
      },
      description:
        "Give your medical store its own website in 10 minutes: drug licence, registered pharmacist, weekly stock and prices, and a QR code for the counter.",
    };
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [lang, seo] = await Promise.all([
    getLang(),
    getSeoSettings().catch(() => null),
  ]);
  const ga4Id = seo?.ga4Id?.trim();

  return (
    <html lang={lang === "hi" ? "hi" : "en"} className={`${jakarta.variable} ${devanagari.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col overflow-x-hidden bg-white">
        {ga4Id && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
            <Script id="pp-ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4Id}');`}
            </Script>
          </>
        )}
        <RootClient>{children}</RootClient>
      </body>
    </html>
  );
}
