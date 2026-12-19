import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAnyStoreBySlug, getStoreBySlug } from "@/lib/stores";
import { getUser } from "@/lib/auth";
import { getLang } from "@/app/get-lang";
import { buildStoreJsonLd, buildStoreMetadata } from "@/lib/seo-metadata";
import { JsonLd } from "@/components/pp/json-ld";
import { StorePageView } from "@/components/pp/store-page-view";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const store = await getStoreBySlug((await params).slug);
  if (!store) return { title: "Store not found" };
  return buildStoreMetadata(store);
}

export default async function StorePage({ params }: { params: Params }) {
  const slug = (await params).slug;
  let store = await getStoreBySlug(slug);
  let preview = false;
  if (!store) {
    // An unpublished store can be previewed by its owner (and admins) only.
    const draft = await getAnyStoreBySlug(slug);
    const user = draft ? await getUser() : null;
    if (draft && user && (user.role === "admin" || user.id === draft.owner_id)) {
      store = draft;
      preview = true;
    }
  }
  if (!store) notFound();

  const lang = await getLang();
  return (
    <>
      <JsonLd data={buildStoreJsonLd(store)} />
      <StorePageView store={store} preview={preview} lang={lang} />
    </>
  );
}
