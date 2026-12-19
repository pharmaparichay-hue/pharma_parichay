import "server-only";
import type { Metadata } from "next";
import { BRAND, SITE_URL, storeUrl } from "./brand";
import { getSeoSettings, resolveStoreSeo, type StoreWithSeo } from "./seo";

export async function buildPageMetadata(
  route: string,
  overrides?: { title?: string; description?: string; keywords?: string },
): Promise<Metadata> {
  const settings = await getSeoSettings();
  const pageCfg = settings.pages[route];
  const base = SITE_URL.replace(/\/$/, "");
  const title = overrides?.title || pageCfg?.title || settings.defaultTitle;
  const description = overrides?.description || pageCfg?.description || settings.defaultDescription;
  const keywords = overrides?.keywords || pageCfg?.keywords || settings.defaultKeywords;
  const ogImg = settings.ogImage.startsWith("http") ? settings.ogImage : `${base}${settings.ogImage}`;

  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: `${base}${route}` },
    openGraph: {
      title,
      description,
      url: `${base}${route}`,
      siteName: BRAND.name,
      type: "website",
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export async function buildStoreMetadata(store: StoreWithSeo): Promise<Metadata> {
  const [settings, seo] = await Promise.all([getSeoSettings(), resolveStoreSeo(store)]);
  const canonical = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const base = SITE_URL.replace(/\/$/, "");
  const rawImg = store.store_photo || store.hero_bg || store.logo_file || settings.ogImage;
  const ogImg = rawImg.startsWith("http") ? rawImg : `${base}${rawImg.startsWith("/") ? rawImg : `/${rawImg}`}`;

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: canonical,
      siteName: BRAND.name,
      type: "website",
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [ogImg],
    },
  };
}

export function buildStoreJsonLd(store: StoreWithSeo) {
  const base = SITE_URL.replace(/\/$/, "");
  const canonical = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const image = store.store_photo || store.hero_bg || store.logo_file || "/icon.png";
  const imageUrl = image.startsWith("http") ? image : `${base}${image.startsWith("/") ? image : `/${image}`}`;

  const pharmacy: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: store.name,
    url: canonical,
    image: imageUrl,
    telephone: store.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: store.address,
      addressLocality: store.district,
      addressRegion: store.state,
      postalCode: store.pincode,
      addressCountry: "IN",
    },
    openingHoursSpecification: store.open_24h
      ? [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            opens: "00:00",
            closes: "23:59",
          },
        ]
      : [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: store.open_time || "09:00",
            closes: store.close_time || "21:00",
          },
        ],
  };

  if (store.latitude && store.longitude) {
    pharmacy.geo = {
      "@type": "GeoCoordinates",
      latitude: store.latitude,
      longitude: store.longitude,
    };
  }

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: base },
      { "@type": "ListItem", position: 2, name: "Stores", item: `${base}/stores` },
      { "@type": "ListItem", position: 3, name: store.district, item: `${base}/stores?district=${encodeURIComponent(store.district)}` },
      { "@type": "ListItem", position: 4, name: store.name, item: canonical },
    ],
  };

  return [pharmacy, breadcrumb];
}
