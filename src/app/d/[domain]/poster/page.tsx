import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStoreByCustomDomain } from "@/lib/stores";
import { PosterView } from "@/components/pp/poster-view";

export const metadata: Metadata = { title: "Counter QR poster", robots: { index: false } };

export default async function CustomDomainPosterPage({
  params,
  searchParams,
}: {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ size?: string }>;
}) {
  const store = await getStoreByCustomDomain(decodeURIComponent((await params).domain));
  const a5 = (await searchParams).size === "a5";
  if (!store) notFound();

  return <PosterView store={store} a5={a5} />;
}
