import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAnyStoreByCustomDomain, getStoreByCustomDomain } from "@/lib/stores";
import { getUser } from "@/lib/auth";
import { getLang } from "@/app/get-lang";
import { buildStoreJsonLd, buildStoreMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { StorePageView } from "@/components/pp/store-page-view";

export const dynamic = "force-dynamic";

type Params = Promise<{ domain: string }>;

async function resolveDomainStore(rawDomain: string) {
  const domain = decodeURIComponent(rawDomain);
  let store = await getStoreByCustomDomain(domain);
  let preview = false;
  if (!store) {
    const draft = await getAnyStoreByCustomDomain(domain);
    const user = draft ? await getUser() : null;
    if (draft && user && (user.role === "admin" || user.id === draft.owner_id)) {
      store = draft;
      preview = true;
    }
  }
  return { store, preview };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { store } = await resolveDomainStore((await params).domain);
  if (!store) return { title: "Store not found" };
  return buildStoreMetadata(store);
}

export default async function CustomDomainStorePage({ params }: { params: Params }) {
  const { store, preview } = await resolveDomainStore((await params).domain);
  if (!store) notFound();

  const lang = await getLang();
  return (
    <>
      <JsonLd data={buildStoreJsonLd(store)} />
      <StorePageView store={store} preview={preview} lang={lang} />
    </>
  );
}
