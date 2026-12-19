import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Tag, User } from "lucide-react";
import { BRAND, SITE_URL, formatDate } from "@/lib/brand";
import { getBlogBySlug } from "@/lib/blogs";
import { getLang } from "@/app/get-lang";
import { JsonLd } from "@/components/pp/json-ld";
import { MarkdownView } from "@/components/pp/markdown-view";
import { CtaBand } from "@/components/pp/marketing";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await getBlogBySlug((await params).slug);
  if (!post || post.status !== "published") return { title: "Article not found" };
  const base = SITE_URL.replace(/\/$/, "");
  const canonical = `${base}/blog/${post.slug}`;
  const rawTitle = (post.seo_title || post.title).replace(/\s*·\s*Pharma Parichay$/i, "");
  return {
    title: rawTitle,
    description: post.seo_description || post.excerpt,
    keywords: post.seo_keywords || post.tags.join(", "),
    alternates: { canonical },
    openGraph: {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      url: canonical,
      type: "article",
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
      siteName: BRAND.name,
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Params }) {
  const [post, lang] = await Promise.all([
    getBlogBySlug((await params).slug),
    getLang(),
  ]);
  if (!post || post.status !== "published") notFound();

  const base = SITE_URL.replace(/\/$/, "");
  const canonical = `${base}/blog/${post.slug}`;

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.seo_description || post.excerpt,
      datePublished: post.published_at || post.created_at,
      dateModified: post.updated_at,
      author: { "@type": "Organization", name: post.author || BRAND.name },
      publisher: {
        "@type": "Organization",
        name: BRAND.name,
        logo: { "@type": "ImageObject", url: `${base}/icon.png` },
      },
      mainEntityOfPage: canonical,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: base },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${base}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: canonical },
      ],
    },
  ];

  return (
    <div className="bg-white">
      <JsonLd data={schemas} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft className="size-4" /> Back to all articles
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="chip chip-green"><Tag className="size-3" /> {post.category}</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="size-3.5" /> {formatDate(post.published_at || post.created_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <User className="size-3.5" /> {post.author}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-lg text-ink/75">{post.excerpt}</p>

        <hr className="my-8 border-border" />

        <MarkdownView content={post.content} />

        {post.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-6">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-ink/75">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-12">
          <CtaBand lang={lang} />
        </div>
      </article>
    </div>
  );
}
