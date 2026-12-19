"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  Globe,
  KeyRound,
  RefreshCw,
  Rocket,
  SearchCheck,
  Sparkles,
  Store,
} from "lucide-react";
import type { SeoAuditReport, SeoSettings } from "@/lib/seo";
import {
  generateAgentKeyAction,
  pingIndexNowAction,
  saveGlobalSeoAction,
  saveLlmsIntroAction,
  savePageSeoAction,
  saveStoreSeoOverrideAction,
  saveStoreTemplateAction,
} from "@/app/seo-actions";

type StoreSeoItem = {
  id: number;
  name: string;
  slug: string;
  district: string;
  state: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
};

type Props = {
  initialSettings: SeoSettings;
  audit: SeoAuditReport;
  stores: StoreSeoItem[];
  siteUrl: string;
};

type TabKey = "global" | "pages" | "stores" | "ai" | "agent";

export function AdminSeoClient({ initialSettings, audit, stores, siteUrl }: Props) {
  const [tab, setTab] = useState<TabKey>("global");
  const [settings, setSettings] = useState(initialSettings);
  const [selectedRoute, setSelectedRoute] = useState<string>(Object.keys(initialSettings.pages)[0] ?? "/");
  const [selectedStoreId, setSelectedStoreId] = useState<number>(stores[0]?.id ?? 0);
  const [storeOverrides, setStoreOverrides] = useState<Record<number, StoreSeoItem>>(() => {
    const map: Record<number, StoreSeoItem> = {};
    for (const s of stores) map[s.id] = s;
    return map;
  });
  const [toast, setToast] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [generatedKey, setGeneratedKey] = useState<string>("");
  const [copied, setCopied] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const currentPage = settings.pages[selectedRoute] ?? { title: "", description: "", keywords: "" };
  const currentStore = storeOverrides[selectedStoreId];

  function showToast(text: string, tone: "ok" | "err" = "ok") {
    setToast({ tone, text });
    setTimeout(() => setToast(null), 5000);
  }

  function copyText(label: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  }

  const mcpConfigJson = JSON.stringify(
    {
      mcpServers: {
        "pharma-parichay-seo": {
          command: "node",
          args: ["D:/medical/pharma-parichay/pharma-parichay/mcp/seo-server.mjs"],
          env: {
            PP_SITE_URL: siteUrl,
            PP_SEO_API_KEY: generatedKey || "<PASTE_GENERATED_API_KEY>",
          },
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">SEO &amp; AI Ranking Studio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Control Google/Bing meta tags, dynamic store SEO templates, llms.txt for AI chatbots, IndexNow, and autonomous MCP access.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-border bg-white px-3.5 py-2 text-sm">
            <span className="text-muted-foreground">SEO Score: </span>
            <span className={audit.score >= 80 ? "font-bold text-[#1e9e49]" : "font-bold text-amber-600"}>
              {audit.score}/100
            </span>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await pingIndexNowAction();
                showToast(res.message, res.ok ? "ok" : "err");
              })
            }
            className="btn btn-primary"
          >
            <Rocket className="size-4" /> Ping IndexNow
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.tone === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "global" as const, label: "Global & Verification", icon: Globe },
          { key: "pages" as const, label: "Page-by-Page SEO", icon: SearchCheck },
          { key: "stores" as const, label: "Store Templates & Overrides", icon: Store },
          { key: "ai" as const, label: "AI Chatbots (llms.txt & Feeds)", icon: Sparkles },
          { key: "agent" as const, label: "Claude / Antigravity MCP & Audit", icon: Bot },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "border-brand bg-brand text-white shadow-sm"
                  : "border-border bg-white text-ink/75 hover:border-brand hover:text-brand"
              }`}
            >
              <Icon className="size-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: GLOBAL & VERIFICATION */}
      {tab === "global" && (
        <form
          className="card space-y-4 p-5"
          action={(fd) =>
            startTransition(async () => {
              const res = await saveGlobalSeoAction(fd);
              setSettings((s) => ({
                ...s,
                defaultTitle: String(fd.get("defaultTitle") ?? s.defaultTitle),
                globalTitleTemplate: String(fd.get("globalTitleTemplate") ?? s.globalTitleTemplate),
                defaultDescription: String(fd.get("defaultDescription") ?? s.defaultDescription),
                defaultKeywords: String(fd.get("defaultKeywords") ?? s.defaultKeywords),
                ogImage: String(fd.get("ogImage") ?? s.ogImage),
                googleVerification: String(fd.get("googleVerification") ?? ""),
                bingVerification: String(fd.get("bingVerification") ?? ""),
                ga4Id: String(fd.get("ga4Id") ?? ""),
              }));
              showToast(res.message, res.ok ? "ok" : "err");
            })
          }
        >
          <h2 className="text-lg font-bold text-ink">Global Meta Tags &amp; Search Console Verification</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Default Site Title</label>
              <input name="defaultTitle" defaultValue={settings.defaultTitle} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Title Template (%s = page title)</label>
              <input name="globalTitleTemplate" defaultValue={settings.globalTitleTemplate} className="input w-full" required />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Default Meta Description</label>
              <textarea name="defaultDescription" rows={2} defaultValue={settings.defaultDescription} className="input w-full" required />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Default Keywords (comma-separated)</label>
              <input name="defaultKeywords" defaultValue={settings.defaultKeywords} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Default OG Image URL / Path</label>
              <input name="ogImage" defaultValue={settings.ogImage} className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Google Analytics 4 ID (optional, e.g. G-XXXX)</label>
              <input name="ga4Id" defaultValue={settings.ga4Id} placeholder="G-XXXXXXXXXX" className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Google Search Console Verification Code</label>
              <input name="googleVerification" defaultValue={settings.googleVerification} placeholder="google-site-verification token" className="input w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Bing Webmaster Verification Code</label>
              <input name="bingVerification" defaultValue={settings.bingVerification} placeholder="msvalidate.01 token" className="input w-full" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={isPending} className="btn btn-primary">
              Save Global SEO
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: PAGE-BY-PAGE SEO */}
      {tab === "pages" && (
        <div className="card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">Per-Page Meta Title, Description &amp; Keywords</h2>
            <select
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="input max-w-xs"
            >
              {Object.keys(settings.pages).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <form
            key={selectedRoute}
            className="space-y-4"
            action={(fd) =>
              startTransition(async () => {
                const res = await savePageSeoAction(fd);
                setSettings((s) => ({
                  ...s,
                  pages: {
                    ...s.pages,
                    [selectedRoute]: {
                      title: String(fd.get("title") ?? ""),
                      description: String(fd.get("description") ?? ""),
                      keywords: String(fd.get("keywords") ?? ""),
                    },
                  },
                }));
                showToast(res.message, res.ok ? "ok" : "err");
              })
            }
          >
            <input type="hidden" name="route" value={selectedRoute} />
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Page Title ({selectedRoute})</label>
              <input name="title" defaultValue={currentPage.title} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Meta Description</label>
              <textarea name="description" rows={3} defaultValue={currentPage.description} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Keywords</label>
              <input name="keywords" defaultValue={currentPage.keywords} className="input w-full" />
            </div>
            <div className="flex items-center justify-between">
              <Link href={selectedRoute} target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
                Open {selectedRoute} <ExternalLink className="size-3.5" />
              </Link>
              <button type="submit" disabled={isPending} className="btn btn-primary">
                Save Page SEO
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: STORE TEMPLATES & OVERRIDES */}
      {tab === "stores" && (
        <div className="space-y-6">
          <form
            className="card space-y-4 p-5"
            action={(fd) =>
              startTransition(async () => {
                const res = await saveStoreTemplateAction(fd);
                setSettings((s) => ({
                  ...s,
                  storeTitleTemplate: String(fd.get("storeTitleTemplate") ?? ""),
                  storeDescriptionTemplate: String(fd.get("storeDescriptionTemplate") ?? ""),
                  storeKeywordsTemplate: String(fd.get("storeKeywordsTemplate") ?? ""),
                }));
                showToast(res.message, res.ok ? "ok" : "err");
              })
            }
          >
            <div>
              <h2 className="text-lg font-bold text-ink">Dynamic Store SEO Templates</h2>
              <p className="text-xs text-muted-foreground">
                Available variables: <code>{"{store_name}"}</code>, <code>{"{district}"}</code>, <code>{"{state}"}</code>, <code>{"{address}"}</code>, <code>{"{pincode}"}</code>
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Store Title Template</label>
              <input name="storeTitleTemplate" defaultValue={settings.storeTitleTemplate} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Store Description Template</label>
              <textarea name="storeDescriptionTemplate" rows={2} defaultValue={settings.storeDescriptionTemplate} className="input w-full" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted-foreground">Store Keywords Template</label>
              <input name="storeKeywordsTemplate" defaultValue={settings.storeKeywordsTemplate} className="input w-full" />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={isPending} className="btn btn-primary">
                Save Store Templates
              </button>
            </div>
          </form>

          <div className="card space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">Per-Store Custom SEO Override</h2>
                <p className="text-xs text-muted-foreground">Leave blank to use the dynamic template above.</p>
              </div>
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(Number(e.target.value))}
                className="input max-w-xs"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.district})
                  </option>
                ))}
              </select>
            </div>

            {currentStore ? (
              <form
                key={currentStore.id}
                className="space-y-4"
                action={(fd) =>
                  startTransition(async () => {
                    const res = await saveStoreSeoOverrideAction(fd);
                    setStoreOverrides((prev) => ({
                      ...prev,
                      [currentStore.id]: {
                        ...currentStore,
                        seo_title: String(fd.get("seo_title") ?? ""),
                        seo_description: String(fd.get("seo_description") ?? ""),
                        seo_keywords: String(fd.get("seo_keywords") ?? ""),
                      },
                    }));
                    showToast(res.message, res.ok ? "ok" : "err");
                  })
                }
              >
                <input type="hidden" name="storeId" value={currentStore.id} />
                <input type="hidden" name="slug" value={currentStore.slug} />
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted-foreground">Custom SEO Title</label>
                  <input name="seo_title" defaultValue={currentStore.seo_title} placeholder="Optional custom title..." className="input w-full" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted-foreground">Custom Meta Description</label>
                  <textarea name="seo_description" rows={2} defaultValue={currentStore.seo_description} placeholder="Optional custom description..." className="input w-full" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted-foreground">Custom Keywords</label>
                  <input name="seo_keywords" defaultValue={currentStore.seo_keywords} placeholder="Optional custom keywords..." className="input w-full" />
                </div>
                <div className="flex items-center justify-between">
                  <Link href={`/s/${currentStore.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
                    Preview /s/{currentStore.slug} <ExternalLink className="size-3.5" />
                  </Link>
                  <button type="submit" disabled={isPending} className="btn btn-primary">
                    Save Store Override
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">No live stores available yet.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AI CHATBOTS & FEEDS */}
      {tab === "ai" && (
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="text-lg font-bold text-ink">Live Crawler, Sitemap, RSS &amp; AI Endpoints</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              All endpoints below are dynamically generated from MongoDB and explicitly allow Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, Google-Extended, and PerplexityBot.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "robots.txt (AI + Search)", href: "/robots.txt" },
                { label: "sitemap.xml (Stores + Blogs)", href: "/sitemap.xml" },
                { label: "llms.txt (AI Index)", href: "/llms.txt" },
                { label: "llms-full.txt (Full Knowledge)", href: "/llms-full.txt" },
                { label: "blog/rss.xml (RSS 2.0)", href: "/blog/rss.xml" },
                { label: "indexnow-key.txt", href: "/indexnow-key.txt" },
              ].map((ep) => (
                <Link
                  key={ep.href}
                  href={ep.href}
                  target="_blank"
                  className="flex items-center justify-between rounded-xl border border-border bg-mint/40 px-3.5 py-2.5 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
                >
                  <span>{ep.label}</span>
                  <ExternalLink className="size-4" />
                </Link>
              ))}
            </div>
          </div>

          <form
            className="card space-y-4 p-5"
            action={(fd) =>
              startTransition(async () => {
                const res = await saveLlmsIntroAction(fd);
                setSettings((s) => ({ ...s, llmsIntro: String(fd.get("llmsIntro") ?? "") }));
                showToast(res.message, res.ok ? "ok" : "err");
              })
            }
          >
            <h2 className="text-lg font-bold text-ink">Custom <code>/llms.txt</code> Intro Summary</h2>
            <textarea name="llmsIntro" rows={5} defaultValue={settings.llmsIntro} className="input w-full font-mono text-xs" />
            <div className="flex justify-end">
              <button type="submit" disabled={isPending} className="btn btn-primary">
                Save llms.txt Intro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: CLAUDE / ANTIGRAVITY MCP & AUDIT */}
      {tab === "agent" && (
        <div className="space-y-6">
          <div className="card space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">Connect Claude Desktop or Antigravity (MCP Server)</h2>
                <p className="text-xs text-muted-foreground">
                  Generate a secure Bearer API key so your AI agent can run SEO audits, update page/store meta tags, edit llms.txt, and publish SEO blogs automatically.
                </p>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await generateAgentKeyAction();
                    if (res.ok) {
                      setGeneratedKey(res.rawKey);
                      setSettings((s) => ({ ...s, agentApiKeyPreview: res.preview }));
                      showToast("New SEO Agent API key generated! Copy it now — it won't be shown again.");
                    }
                  })
                }
                className="btn btn-primary"
              >
                <KeyRound className="size-4" />
                {settings.agentApiKeyPreview ? "Regenerate API Key" : "Generate API Key"}
              </button>
            </div>

            {settings.agentApiKeyPreview && (
              <div className="rounded-xl border border-border bg-mint/50 p-3 text-sm">
                <span className="font-semibold text-ink">Active Key: </span>
                <code className="rounded bg-white px-2 py-0.5 text-xs">{settings.agentApiKeyPreview}</code>
                {generatedKey && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <code className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-900">{generatedKey}</code>
                    <button
                      type="button"
                      onClick={() => copyText("key", generatedKey)}
                      className="btn btn-ghost px-2.5 py-1 text-xs"
                    >
                      {copied === "key" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy Key
                    </button>
                  </div>
                )}
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Copy-Paste MCP Config JSON (Claude / Antigravity)</span>
                <button
                  type="button"
                  onClick={() => copyText("mcp", mcpConfigJson)}
                  className="btn btn-ghost px-2.5 py-1 text-xs"
                >
                  {copied === "mcp" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} Copy JSON
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-300">{mcpConfigJson}</pre>
            </div>
          </div>

          <div className="card space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Live SEO Audit ({audit.score}/100)</h2>
              <span className="text-xs text-muted-foreground">
                {audit.liveStoresCount} live stores · {audit.publishedBlogsCount} published blogs · {audit.storesWithCustomSeo} custom store SEO overrides
              </span>
            </div>
            {audit.issues.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
                All SEO checks look great!
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border">
                {audit.issues.map((issue, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                          issue.severity === "high"
                            ? "bg-red-100 text-red-700"
                            : issue.severity === "medium"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {issue.severity}
                      </span>
                      <span className="font-semibold text-ink">{issue.area}:</span>
                      <span className="text-muted-foreground">{issue.message}</span>
                    </div>
                    {issue.target && (
                      <Link href={issue.target} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                        Fix <RefreshCw className="size-3" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
