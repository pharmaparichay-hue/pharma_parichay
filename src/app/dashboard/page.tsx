import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  BadgeCheck, CalendarClock, CheckCircle2, CreditCard, RotateCcw, ExternalLink, FileBadge, Globe, Inbox, PartyPopper, Printer, QrCode, RefreshCw, Share2, TriangleAlert,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { BRAND, displayUrl, formatDate, storeUrl } from "@/lib/brand";
import { getComplaints, getLatestStock, getLicences, getPublications, getStoreByOwner, hasActiveTrial, hasPaidPlan, isFresh, isTrialExpired } from "@/lib/stores";
import { SETUP_STEPS } from "@/lib/setup";
import { parseStockColOrder, parseVisibleStockCols, type ColumnMap } from "@/lib/stock-fields";
import { qrSvg } from "@/lib/qr";
import { ownerResolveComplaintAction, republishAction } from "@/app/actions";
import { QuickStockGrid } from "@/components/pp/quick-stock-grid";
import { StockDisplaySettings } from "@/components/pp/stock-display-settings";
import { MargExportGuide, StockUpload } from "@/components/pp/stock-upload";
import { Circle, PencilLine } from "lucide-react";
import { CopyLink } from "@/components/pp/copy-link";
import { WhatsAppSupportLink } from "@/components/pp/whatsapp-support";
import { getLang } from "@/app/get-lang";
import { pickLang, t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;

function daysFromNow(value: string): number {
  const normalized =
    value.length <= 10
      ? `${value}T00:00:00`
      : value.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(value)
        ? value
        : `${value.replace(" ", "T")}Z`;
  const ms = new Date(normalized).getTime();
  if (Number.isNaN(ms)) return 0;
  return Math.ceil((ms - Date.now()) / DAY);
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store || store.status !== "live") redirect("/dashboard/setup");
  const { welcome } = await searchParams;
  const lang = await getLang();

  const url = storeUrl(store.slug, store.custom_domain, store.domain_verified);
  const qr = await qrSvg(url);
  const pubs = await getPublications(store.id);
  const currentStock = await getLatestStock(store.id);
  const complaints = await getComplaints(store.id);
  const openComplaints = complaints.filter((c) => c.status === "open").length;

  const nextDue = store.last_published ? daysFromNow(store.last_published) + 7 : null;
  const licenceDays = daysFromNow(store.licence_valid_until);
  const planExpiresAt = store.plan_expires_at ?? null;
  const hasPaid = hasPaidPlan(store);
  const trialActive = !hasPaid && hasActiveTrial(store);
  const trialExpired = isTrialExpired(store);
  const trialDaysLeft = store.trial_ends_at ? Math.max(0, daysFromNow(store.trial_ends_at)) : 0;
  const planDays = planExpiresAt ? daysFromNow(planExpiresAt) : 0;
  const licences = await getLicences(store.id);
  let savedMap: ColumnMap | undefined;
  try { savedMap = store.column_map ? (JSON.parse(store.column_map) as ColumnMap) : undefined; } catch { savedMap = undefined; }
  const checks: Array<{ ok: boolean; text: string; href: string }> = [
    { ok: isFresh(store.last_published), text: t("Stock published in the last 7 days", lang), href: "#stock-upload" },
    { ok: licenceDays >= 0 && licences.length > 0, text: t("Drug licence valid", lang), href: "/dashboard/setup/licence" },
    { ok: store.licence_verified === 1, text: t("Licence verified by our team", lang), href: "/dashboard/setup/licence" },
    { ok: !!store.pharmacist_photo, text: t("Pharmacist photo on your website", lang), href: "/dashboard/setup/pharmacist" },
    { ok: !!(store.hero_card || store.store_photo), text: t("Store photo on your website", lang), href: "/dashboard/setup/branding" },
    { ok: !store.pharmacist_valid_until || daysFromNow(store.pharmacist_valid_until) >= 0, text: t("Pharmacist registration valid", lang), href: "/dashboard/setup/pharmacist" },
    { ok: store.latitude !== null, text: t("Shop pinned on the map", lang), href: "/dashboard/setup/location" },
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  const share = `https://wa.me/?text=${encodeURIComponent(`${store.name}: see our licence, pharmacist and this week's medicine prices: ${url}`)}`;

  return (
    <div className="space-y-6">
      {welcome && (
        <section className="relative overflow-hidden rounded-3xl bg-brand-deep p-6 text-white sm:p-8">
          <div className="capsule-bg absolute inset-0 opacity-30" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-saffron"><PartyPopper className="size-5" /> {t("Congratulations", lang)}</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{t("Your store website is live!", lang)}</h1>
              <p className="mt-2 break-all text-white/80">{displayUrl(store.slug, store.custom_domain, store.domain_verified)}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-saffron"><ExternalLink /> {t("Open my website", lang)}</a>
                <a href={share} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 text-white hover:bg-white/10"><Share2 /> {t("Share on WhatsApp", lang)}</a>
                <Link href={`/s/${store.slug}/poster`} className="btn border border-white/40 text-white hover:bg-white/10"><Printer /> {t("Print QR poster", lang)}</Link>
              </div>
            </div>
            <div className="w-36 shrink-0 rounded-2xl bg-white p-3 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          </div>
        </section>
      )}

      {!welcome && (
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-brand sm:text-sm">{t("Dashboard", lang)}</p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{store.name}</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {store.district}, {store.state}
              {hasPaid && planExpiresAt ? (
                <> · <span className="font-semibold text-ink">Plan active until {formatDate(planExpiresAt)}</span></>
              ) : trialActive && store.trial_ends_at ? (
                <> · <span className="font-semibold text-emerald-700">7-Day Free Trial until {formatDate(store.trial_ends_at)}</span></>
              ) : trialExpired ? (
                <> · <span className="font-semibold text-red-600">Trial expired — website paused</span></>
              ) : null}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-primary col-span-2 w-full justify-center sm:w-auto"><ExternalLink /> {t("View my website", lang)}</a>
            <Link href="/dashboard/setup/website#custom-domain" className="btn btn-outline justify-center px-3 text-xs sm:px-5 sm:text-sm">
              <Globe /> <span className="truncate">{store.custom_domain ? store.custom_domain : t("Custom domain", lang)}</span>
            </Link>
            <Link href="/dashboard/billing" className="btn btn-outline justify-center px-3 text-xs sm:px-5 sm:text-sm">
              <CreditCard /> Billing &amp; Plans
            </Link>
            <CopyLink url={url} lang={lang} className="btn btn-outline justify-center px-3 text-xs sm:px-5 sm:text-sm" />
            <WhatsAppSupportLink lang={lang} className="col-span-2 sm:col-span-1" />
          </div>
        </div>
      )}

      {trialExpired && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-950 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-red-600" />
            <div>
              <p className="font-extrabold">
                {pickLang(lang, {
                  en: "Your 7-day free trial has ended — your public website is paused.",
                  hi: "आपका 7-दिन का मुफ़्त ट्रायल समाप्त हो गया है — आपकी पब्लिक वेबसाइट अभी रुकी हुई है।",
                  mr: "तुमचा ७-दिवसांचा मोफत ट्रायल संपला आहे — तुमची सार्वजनिक वेबसाइट सध्या थांबवली आहे.",
                })}
              </p>
              <p className="mt-0.5 text-xs text-red-900/80">
                {pickLang(lang, {
                  en: "All your licences, stock, and QR code are safe. Choose a 1-year plan to reactivate immediately.",
                  hi: "आपका सारा डेटा, लाइसेंस और स्टॉक सुरक्षित है। तुरंत लाइव करने के लिए प्लान चुनें।",
                  mr: "तुमचे सर्व परवाने, स्टॉक आणि QR कोड सुरक्षित आहेत. लगेच पुन्हा सुरू करण्यासाठी १-वर्षाचा प्लॅन निवडा.",
                })}
              </p>
            </div>
          </div>
          <Link href="/dashboard/billing" className="btn btn-saffron shrink-0">
            <CreditCard /> {pickLang(lang, { en: "Pay Now to Reactivate", hi: "अभी पेमेंट करें", mr: "आत्ता पेमेंट करून सुरू करा" })}
          </Link>
        </div>
      )}

      {trialActive && store.trial_ends_at && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">
                {pickLang(lang, {
                  en: `7-Day Free Trial Active — ${trialDaysLeft} day(s) left (ends ${formatDate(store.trial_ends_at)})`,
                  hi: `7-दिन का मुफ़्त ट्रायल चालू है — ${trialDaysLeft} दिन शेष (${formatDate(store.trial_ends_at)} तक)`,
                  mr: `७-दिवसांचा मोफत ट्रायल सुरू आहे — ${trialDaysLeft} दिवस शिल्लक (${formatDate(store.trial_ends_at)} पर्यंत)`,
                })}
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                {pickLang(lang, {
                  en: `Upgrade anytime to ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/yr (Subdomain) or ₹${BRAND.priceYearly.toLocaleString("en-IN")}/yr (Custom Domain) to keep your store live without interruption.`,
                  hi: `ट्रायल के बाद वेबसाइट बिना रुके चालू रखने के लिए ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/साल (सबडोमेन) या ₹${BRAND.priceYearly.toLocaleString("en-IN")}/साल (कस्टम डोमेन) प्लान लें।`,
                  mr: `ट्रायलनंतर वेबसाइट अखंड सुरू ठेवण्यासाठी ₹${BRAND.priceHalfYearly.toLocaleString("en-IN")}/वर्ष (सबडोमेन) किंवा ₹${BRAND.priceYearly.toLocaleString("en-IN")}/वर्ष (कस्टम डोमेन) प्लॅनवर अपग्रेड करा.`,
                })}
              </p>
            </div>
          </div>
          <Link href="/dashboard/billing" className="btn btn-primary shrink-0">
            <CreditCard /> {pickLang(lang, { en: "Upgrade Plan", hi: "प्लान अपग्रेड करें", mr: "प्लॅन अपग्रेड करा" })}
          </Link>
        </div>
      )}

      {/* Compliance score */}
      <section className="card-pp grid gap-5 p-4 sm:p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="relative mx-auto size-24 sm:size-28">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--brand-soft)" strokeWidth="3.5" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke={score === 100 ? "var(--saffron)" : score >= 60 ? "#f59e0b" : "#dc2626"} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${score} 100`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold">{score}%</span>
            <span className="text-[10px] text-muted-foreground">{t("compliance", lang)}</span>
          </div>
        </div>
        <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {checks.map((c) => (
            <li key={c.text} className="flex items-center gap-2">
              {c.ok ? <BadgeCheck className="size-4 shrink-0 text-[oklch(0.42_0.13_145)]" /> : <Circle className="size-4 shrink-0 text-red-500" />}
              {c.ok ? <span>{c.text}</span> : <Link href={c.href} className="font-semibold text-red-700 hover:underline">{c.text}</Link>}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2.5 rounded-2xl border border-brand/20 bg-brand-soft/45 p-3.5 sm:p-4 md:min-w-64">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-brand-deep uppercase">
              <PencilLine className="size-3.5 text-brand" /> {t("Edit store details", lang)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{t("Click any button below to update", lang)}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SETUP_STEPS.filter((st) => st.key !== "publish").map((st) => (
              <Link
                key={st.key}
                href={`/dashboard/setup/${st.key}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand/20 bg-white px-3 py-2 text-xs font-bold text-brand-deep shadow-2xs transition hover:border-brand hover:bg-brand hover:text-white"
              >
                <PencilLine className="size-3.5 shrink-0" />
                <span className="truncate">{t(st.short, lang)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Status cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Status
          Icon={CalendarClock}
          title={t("Weekly stock", lang)}
          value={nextDue === null ? t("Not published", lang) : nextDue > 0 ? `${t("Due in", lang)} ${nextDue} ${t("days", lang)}` : t("Overdue", lang)}
          sub={store.last_published ? `${t("Last published", lang)} ${formatDate(store.last_published)}` : t("Upload your stock file below", lang)}
          tone={nextDue === null || nextDue <= 0 ? "bad" : nextDue <= 2 ? "warn" : "ok"}
        />
        <Status
          Icon={FileBadge}
          title={t("Drug licence", lang)}
          value={licenceDays < 0 ? t("Expired", lang) : licenceDays <= 60 ? `${t("Expires in", lang)} ${licenceDays} ${t("days", lang)}` : t("Valid", lang)}
          sub={`${t("Until", lang)} ${formatDate(store.licence_valid_until)}`}
          tone={licenceDays < 0 ? "bad" : licenceDays <= 60 ? "warn" : "ok"}
        />
        <Status
          Icon={BadgeCheck}
          title={t("Verification", lang)}
          value={store.licence_verified ? t("Licence verified", lang) : t("Check pending", lang)}
          sub={store.licence_verified ? t("Badge shown on your page", lang) : t("Our team will check your licence", lang)}
          tone={store.licence_verified ? "ok" : "warn"}
        />
        <Status
          Icon={CreditCard}
          title={pickLang(lang, { en: "Subscription", hi: "प्लान स्थिति", mr: "सबस्क्रिप्शन" })}
          value={planDays > 0 ? `${planDays} ${t("days left", lang)}` : pickLang(lang, { en: "Plan inactive", hi: "निष्क्रिय", mr: "प्लॅन निष्क्रिय" })}
          sub={planExpiresAt ? `${t("Until", lang)} ${formatDate(planExpiresAt)}` : "Activate in Billing & Plans"}
          tone={planDays > 14 ? "ok" : planDays > 0 ? "warn" : "bad"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <section className="card-pp scroll-mt-6 p-4 sm:p-6" id="stock-upload">
          <h2 className="text-lg font-bold sm:text-xl">{t("Publish this week's stock", lang)}</h2>
          <p className="mt-1 mb-4 text-xs text-muted-foreground sm:mb-5 sm:text-sm">{t("Upload the stock file from your billing software. It goes live on your website immediately and is saved with today's date.", lang)}</p>
          <StockUpload savedMap={savedMap} lang={lang} />
          {pubs.length > 0 && (
            <form action={republishAction} className="mt-5 flex flex-col gap-3 rounded-xl bg-muted p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <p className="text-xs sm:text-sm"><strong>{t("No change this week?", lang)}</strong> {t("Publish last week's list again with today's date.", lang)}</p>
              <button className="btn btn-outline w-full justify-center sm:w-auto"><RefreshCw /> {t("Republish same stock", lang)}</button>
            </form>
          )}
        </section>

        <section className="card-pp p-4 sm:p-6">
          <h2 className="text-lg font-bold sm:text-xl">{t("Publishing history", lang)}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("Each upload is a dated record of what you declared.", lang)}</p>
          {pubs.length === 0 ? (
            <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{t("No stock published yet. Upload your first file to show prices on your page.", lang)}</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {pubs.map((p, i) => (
                <li key={`${p.id ?? "pub"}-${i}`} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-semibold">{formatDate(p.published_at)}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {p.item_count} {t("items", lang)} {i === 0 && <span className="chip chip-green">{t("Live", lang)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <MargExportGuide lang={lang} />

      <StockDisplaySettings
        initialCols={parseVisibleStockCols(store.visible_stock_cols, store.show_selling_price)}
        initialOrder={parseStockColOrder(store.stock_col_order)}
        lang={lang}
      />

      <QuickStockGrid
        initialItems={currentStock}
        lang={lang}
        showPtr
        visibleCols={parseVisibleStockCols(store.visible_stock_cols, store.show_selling_price)}
        colOrder={parseStockColOrder(store.stock_col_order)}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="card-pp p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Inbox className="size-5 text-brand" /> {t("Enquiries & complaints", lang)}</h2>
            {openComplaints > 0 && <span className="chip chip-saffron">{openComplaints} {t("open", lang)}</span>}
          </div>
          {complaints.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">{t("Nothing yet. Messages that patients send from your website will appear here.", lang)}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {complaints.map((c) => (
                <li key={c.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{c.kind}</p>
                    <span className="text-xs text-muted-foreground">{formatDate(c.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm">{c.message}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {c.name} · <a href={`tel:${c.phone}`} className="font-semibold text-brand">{c.phone}</a>
                    {c.to_department === 1 && <span className="chip chip-red"><TriangleAlert /> {t("Escalated to Pharma Parichay", lang)}</span>}
                  </p>
                  <form action={ownerResolveComplaintAction} className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="status" value={c.status === "resolved" ? "open" : "resolved"} />
                    {c.status === "resolved" ? (
                      <>
                        <span className="chip chip-green"><CheckCircle2 /> {t("Resolved", lang)}</span>
                        <button className="btn btn-ghost px-3 py-1.5 text-xs"><RotateCcw /> {t("Reopen", lang)}</button>
                      </>
                    ) : (
                      <>
                        <span className="chip chip-amber">{t("Open", lang)}</span>
                        <button className="btn btn-outline px-3 py-1.5 text-xs"><CheckCircle2 /> {t("Mark resolved", lang)}</button>
                      </>
                    )}
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-pp p-6 text-center">
          <h2 className="flex items-center justify-center gap-2 text-xl font-bold"><QrCode className="size-5 text-brand" /> {t("Counter QR code", lang)}</h2>
          <div className="mx-auto mt-4 w-44 [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="mt-2 text-xs break-all text-muted-foreground">{displayUrl(store.slug, store.custom_domain, store.domain_verified)}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href={`/s/${store.slug}/poster`} className="btn btn-primary"><Printer /> {t("Print A4 poster", lang)}</Link>
            <a href={share} target="_blank" rel="noopener noreferrer" className="btn btn-outline"><Share2 /> WhatsApp</a>
          </div>
        </section>
      </div>
    </div>
  );
}

function Status({ Icon, title, value, sub, tone }: { Icon: typeof Inbox; title: string; value: string; sub: string; tone: "ok" | "warn" | "bad" }) {
  const toneCls = tone === "ok" ? "bg-brand-soft text-brand" : tone === "warn" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600";
  return (
    <div className="card-pp min-w-0 p-3.5 sm:p-5">
      <div className="flex items-center gap-2 sm:gap-3">
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-10 ${toneCls}`}><Icon className="size-4 sm:size-5" /></span>
        <p className="truncate text-xs font-semibold text-muted-foreground sm:text-sm">{title}</p>
      </div>
      <p className="mt-2.5 text-base font-extrabold leading-snug sm:mt-3 sm:text-xl">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-muted-foreground sm:text-xs">{sub}</p>
    </div>
  );
}
