"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { BlogPost } from "@/lib/blogs";
import { deleteBlogAction, saveBlogAction } from "@/app/seo-actions";

export function AdminBlogsClient({ initialBlogs }: { initialBlogs: BlogPost[] }) {
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [toast, setToast] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  function openNew() {
    setEditing({
      title: "",
      slug: "",
      excerpt: "",
      content: "## Heading\n\nWrite your SEO article in Markdown...",
      category: "FSDA Compliance",
      tags: [],
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
      author: "Pharma Parichay Editorial",
      status: "published",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">SEO Blog Manager</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish guides for medical store owners &amp; patients. Published posts auto-update sitemap.xml, llms-full.txt, rss.xml, and ping IndexNow.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn btn-primary">
          <Plus className="size-4" /> New Blog Post
        </button>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          {toast}
        </div>
      )}

      {editing && (
        <form
          className="card space-y-4 p-5"
          action={(fd) =>
            startTransition(async () => {
              const res = await saveBlogAction(fd);
              if (res.ok && res.blog) {
                setBlogs((prev) => {
                  const idx = prev.findIndex((b) => b.id === res.blog!.id);
                  if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = res.blog!;
                    return copy;
                  }
                  return [res.blog!, ...prev];
                });
                setEditing(null);
              }
              setToast(res.message);
            })
          }
        >
          {editing.id && <input type="hidden" name="id" value={editing.id} />}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">{editing.id ? "Edit Blog Post" : "Create Blog Post"}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-xs font-semibold text-muted-foreground hover:text-ink">
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Title *</label>
              <input name="title" defaultValue={editing.title ?? ""} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">URL Slug (auto if blank)</label>
              <input name="slug" defaultValue={editing.slug ?? ""} placeholder="up-fsda-medical-store-guide" className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Category</label>
              <input name="category" defaultValue={editing.category ?? "Guides"} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Status</label>
              <select name="status" defaultValue={editing.status ?? "published"} className="input w-full">
                <option value="published">Published (Live + Sitemap + IndexNow)</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Excerpt / Summary</label>
              <textarea name="excerpt" rows={2} defaultValue={editing.excerpt ?? ""} className="input w-full" required />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Content (Markdown) *</label>
              <textarea name="content" rows={10} defaultValue={editing.content ?? ""} className="input w-full font-mono text-xs" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Tags (comma-separated)</label>
              <input name="tags" defaultValue={(editing.tags ?? []).join(", ")} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Author</label>
              <input name="author" defaultValue={editing.author ?? "Pharma Parichay Editorial"} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">SEO Title (optional)</label>
              <input name="seo_title" defaultValue={editing.seo_title ?? ""} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">SEO Keywords</label>
              <input name="seo_keywords" defaultValue={editing.seo_keywords ?? ""} className="input w-full" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">SEO Meta Description (optional)</label>
              <textarea name="seo_description" rows={2} defaultValue={editing.seo_description ?? ""} className="input w-full" />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="submit" disabled={isPending} className="btn btn-primary">
              Save Blog Post
            </button>
          </div>
        </form>
      )}

      <div className="card divide-y divide-border">
        {blogs.map((b) => (
          <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`chip ${b.status === "published" ? "chip-green" : "chip-grey"}`}>
                  {b.status}
                </span>
                <span className="text-xs font-semibold text-brand">{b.category}</span>
              </div>
              <p className="mt-1 font-bold text-ink">{b.title}</p>
              <p className="truncate text-xs text-muted-foreground">/blog/{b.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              {b.status === "published" && (
                <Link href={`/blog/${b.slug}`} target="_blank" className="btn btn-ghost px-2.5 py-1.5 text-xs">
                  <ExternalLink className="size-3.5" /> View
                </Link>
              )}
              <button
                type="button"
                onClick={() => setEditing(b)}
                className="btn btn-ghost px-2.5 py-1.5 text-xs"
              >
                <Pencil className="size-3.5" /> Edit
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await deleteBlogAction(b.id);
                    if (res.ok) setBlogs((prev) => prev.filter((x) => x.id !== b.id));
                    setToast(res.message);
                  })
                }
                className="btn btn-ghost px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 className="size-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
