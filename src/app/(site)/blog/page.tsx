import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Calendar, Rss, Tag } from "lucide-react";
import { formatDate } from "@/lib/brand";
import { listBlogs } from "@/lib/blogs";
import { getLang } from "@/app/get-lang";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { CtaBand } from "@/components/pp/marketing";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/blog");
}

type SP = Promise<{ category?: string; q?: string }>;

export default async function BlogIndexPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const activeCat = sp.category?.trim() || "all";
  const q = sp.q?.trim() || "";

  const [lang, allPublished, filtered] = await Promise.all([
    getLang(),
    listBlogs({ status: "published", limit: 100 }),
    listBlogs({ status: "published", category: activeCat, q, limit: 100 }),
  ]);

  const categories = Array.from(new Set(allPublished.map((b) => b.category))).sort();

  return (
    <div className="bg-[#f8fbff] bg-linear-to-b from-[#f8fbff] via-white to-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip chip-green"><BookOpen className="size-3.5" /> Pharmacy &amp; FSDA Guides</span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Pharma Parichay Blog
            </h1>
            <p className="mt-2 max-w-2xl text-ink/75">
              Practical guides on UP FSDA compliance, weekly medicine stock disclosure, generic salt transparency, and growing your local pharmacy online.
            </p>
          </div>
          <Link href="/blog/rss.xml" target="_blank" className="btn btn-ghost text-sm">
            <Rss className="size-4" /> RSS Feed
          </Link>
        </div>

        {/* Category pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/blog"
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
              activeCat === "all" ? "border-brand bg-brand text-white" : "border-border bg-white text-ink/75 hover:border-brand"
            }`}
          >
            All ({allPublished.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/blog?category=${encodeURIComponent(cat)}`}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                activeCat === cat ? "border-brand bg-brand text-white" : "border-border bg-white text-ink/75 hover:border-brand"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card mt-8 p-10 text-center text-muted-foreground">
            No blog articles found in this category yet.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => (
              <article key={post.id} className="card flex flex-col justify-between p-5 transition hover:border-brand/50 hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-semibold text-brand">
                      <Tag className="size-3" /> {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3" /> {formatDate(post.published_at || post.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-ink">
                    <Link href={`/blog/${post.slug}`} className="hover:text-brand">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-ink/75">{post.excerpt}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground">{post.author}</span>
                  <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
                    Read article <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14">
          <CtaBand lang={lang} />
        </div>
      </div>
    </div>
  );
}
