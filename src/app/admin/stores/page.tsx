import Link from "next/link";
import type { Metadata } from "next";
import {
  BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, FileText, Globe, Image as ImageIcon, IndianRupee, Power, Search, Trash2, Undo2, UserPlus,
} from "lucide-react";
import { adminStores, type AdminStoreFilter } from "@/lib/admin";
import { formatDate } from "@/lib/brand";
import { getLicences, isFresh, type Licence } from "@/lib/stores";
import { fileUrl } from "@/lib/uploads";
import { adminVerifyStoreAction } from "@/app/actions";
import {
  adminDeleteStoreAction,
  adminReassignStoreOwnerAction,
  adminSetStoreStatusAction,
  adminToggleCustomDomainAction,
  adminToggleSellingPriceAction,
} from "@/app/superadmin-actions";
import { AdminTabs } from "@/components/pp/admin-tabs";
import { ConfirmButton } from "@/components/pp/confirm-button";
import { ExtendTrialControl } from "@/components/pp/extend-trial-control";

export const metadata: Metadata = { title: "Stores" };

const PAGE_SIZE = 10;

const FILTERS: Array<{ key: AdminStoreFilter; label: string }> = [
  { key: "pending", label: "To verify" },
  { key: "overdue", label: "Stock overdue" },
  { key: "expiring", label: "Licence expiring" },
  { key: "draft", label: "Setup not finished" },
  { key: "all", label: "All stores" },
];

export default async function AdminStoresPage({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const filter = (FILTERS.find((f) => f.key === sp.filter)?.key ?? "pending") as AdminStoreFilter;
  const q = sp.q?.trim() || undefined;
  const allStores = await adminStores(filter, q);
  const totalPages = Math.max(1, Math.ceil(allStores.length / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Number(sp.page) || 1));
  const startIdx = (page - 1) * PAGE_SIZE;
  const pageStores = allStores.slice(startIdx, startIdx + PAGE_SIZE);
  const withLicences = await Promise.all(
    pageStores.map(async (s) => ({ store: s, licences: ((await getLicences(s.id)) as Licence[]).filter((l) => l.file) })),
  );
  const pageHref = (p: number) =>
    `/admin/stores?filter=${filter}${q ? `&q=${encodeURIComponent(q)}` : ""}&page=${p}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Stores</h1>
        <p className="text-sm text-muted-foreground">Check each licence against the drug department&apos;s records before marking it verified.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs active={filter} tabs={FILTERS.map((f) => ({ key: f.key, label: f.label, href: `/admin/stores?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}` }))} />
        <form className="flex w-full gap-2 sm:w-auto" action="/admin/stores">
          <input type="hidden" name="filter" value="all" />
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input name="q" defaultValue={q} placeholder="Name, district, licence, e-mail" className="input-pp w-full py-2 pl-9 text-sm" />
          </div>
          <button type="submit" className="btn btn-outline px-3 py-2 text-xs">Search</button>
        </form>
      </div>

      {withLicences.length === 0 ? (
        <div className="card-pp p-10 text-center">
          <p className="text-lg font-bold">Nothing here</p>
          <p className="text-sm text-muted-foreground">No store matches this filter.</p>
          {q && filter !== "all" && (
            <Link href={`/admin/stores?filter=all&q=${encodeURIComponent(q)}`} className="btn btn-primary mt-4 text-xs">
              Search &ldquo;{q}&rdquo; in All stores
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-muted-foreground">
              Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, allStores.length)} of {allStores.length} stores
            </p>
            {totalPages > 1 && (
              <p className="text-xs font-semibold text-muted-foreground">Page {page} of {totalPages}</p>
            )}
          </div>
          {withLicences.map(({ store: s, licences }) => {
            const fresh = isFresh(s.last_published);
            const expiring = s.licence_expiring === 1;
            const showcaseUrl = fileUrl(s.hero_card || s.store_photo);
            const heroBgUrl = fileUrl(s.hero_bg);
            const logoUrl = fileUrl(s.logo_file);
            return (
              <article key={s.id} className="card-pp grid gap-4 p-5 lg:grid-cols-[1.2fr_1.3fr_auto] lg:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    {logoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoUrl}
                        alt={`${s.name} logo`}
                        className="size-10 shrink-0 rounded-xl border border-border bg-white object-contain p-1 shadow-xs"
                      />
                    )}
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <h2 className="truncate font-bold">{s.name}</h2>
                      {s.is_sample === 1 && <span className="chip chip-grey">Sample</span>}
                      {s.status === "draft" && <span className="chip chip-amber">Setup not finished</span>}
                      {s.is_sample !== 1 && (
                        s.paid_total > 0 ? (
                          <span className="chip chip-green">Paid ₹{s.paid_total.toLocaleString("en-IN")}</span>
                        ) : s.trial_ends_at ? (
                          <span className="chip chip-amber">Free Trial</span>
                        ) : (
                          <span className="chip chip-grey">Unpaid</span>
                        )
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {s.type}
                    {[s.district, s.state].filter(Boolean).length > 0 && ` · ${[s.district, s.state].filter(Boolean).join(", ")}`}
                  </p>
                  <p className="text-xs text-muted-foreground">Owner: {s.owner_name ? `${s.owner_name}, ` : ""}{s.owner_email ?? "—"} · {s.owner_mobile ?? s.phone} · joined {formatDate(s.created_at)}</p>
                  {s.firm_name && <p className="text-xs text-muted-foreground">Firm: {s.firm_name}{s.gstin ? ` · GSTIN ${s.gstin}` : ""}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {licences.map((l) => (
                      <a key={l.id} href={fileUrl(l.file)!} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><FileText /> Form {l.form} copy</a>
                    ))}
                    {s.pharmacist_cert && <a href={fileUrl(s.pharmacist_cert)!} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><FileText /> Pharmacist certificate</a>}
                    {s.pharmacist_photo && <a href={fileUrl(s.pharmacist_photo)!} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><FileText /> Pharmacist photo</a>}
                    {logoUrl && <a href={logoUrl} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><ImageIcon /> Store logo</a>}
                    {showcaseUrl && <a href={showcaseUrl} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><ImageIcon /> Hero showcase</a>}
                    {heroBgUrl && <a href={heroBgUrl} target="_blank" rel="noopener noreferrer" className="chip chip-grey hover:bg-brand-soft"><ImageIcon /> Hero backdrop</a>}
                  </div>
                </div>
                <dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
                  <dt className="text-muted-foreground">Form 20</dt><dd className="min-w-0 font-mono font-semibold break-all">{s.licence_20 || "—"}</dd>
                  {s.licence_21 && <><dt className="text-muted-foreground">Form 21</dt><dd className="min-w-0 font-mono font-semibold break-all">{s.licence_21}</dd></>}
                  <dt className="text-muted-foreground">Holder</dt><dd className="min-w-0 font-semibold break-words">{s.licence_holder || "—"}</dd>
                  <dt className="text-muted-foreground">Valid until</dt>
                  <dd className={expiring ? "font-semibold text-red-600" : "font-semibold"}>{formatDate(s.licence_valid_until)}</dd>
                  <dt className="text-muted-foreground">Pharmacist</dt><dd className="min-w-0 font-semibold break-words">{s.pharmacist_name}{s.pharmacist_reg_no ? `, ${s.pharmacist_reg_no}` : ""}</dd>
                  <dt className="text-muted-foreground">Stock</dt>
                  <dd className={fresh ? "font-semibold text-[oklch(0.42_0.13_145)]" : "font-semibold text-red-600"}>
                    {s.last_published ? `${formatDate(s.last_published)} · ${s.item_count} items` : "Never published"}
                  </dd>
                  <dt className="text-muted-foreground">Selling prices</dt>
                  <dd className="font-semibold">{s.show_selling_price === 1 ? "Visible on website" : "Hidden"}</dd>
                  <dt className="text-muted-foreground">Plan / Trial</dt>
                  <dd className="font-semibold">
                    {s.plan_expires_at
                      ? `Active until ${formatDate(s.plan_expires_at)}`
                      : s.trial_ends_at
                        ? `Trial ends ${formatDate(s.trial_ends_at)}`
                        : "Unpaid / Pending"}
                  </dd>
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd className={s.paid_total > 0 ? "font-semibold text-[oklch(0.42_0.13_145)]" : "font-semibold text-muted-foreground"}>
                    {s.paid_total > 0 && s.latest_payment ? (
                      <>
                        ₹{s.paid_total.toLocaleString("en-IN")} received (
                        {s.latest_payment.plan_type === "yearly" ? "1 Yr Custom Domain" : "1 Yr Subdomain"}
                        {s.latest_payment.paid_at ? ` · ${formatDate(s.latest_payment.paid_at)}` : ""}
                        {s.latest_payment.razorpay_payment_id ? ` · ${s.latest_payment.razorpay_payment_id}` : ""}
                        )
                      </>
                    ) : s.plan_expires_at ? (
                      "Active plan (no online payment record)"
                    ) : (
                      "₹0 (No payment yet)"
                    )}
                  </dd>
                  {s.custom_domain && (
                    <>
                      <dt className="text-muted-foreground">Domain</dt>
                      <dd className="min-w-0 font-mono font-semibold break-all">
                        {s.custom_domain} {s.domain_verified ? <span className="text-[oklch(0.42_0.13_145)]">(verified)</span> : <span className="text-amber-700">(pending)</span>}
                      </dd>
                    </>
                  )}
                </dl>
                <div className="flex min-w-0 flex-wrap gap-2 lg:w-52 lg:flex-col lg:items-stretch">
                  {s.licence_verified ? (
                    <form action={adminVerifyStoreAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="verified" value="0" />
                      <span className="chip chip-green mb-2 w-full justify-center"><BadgeCheck /> Verified</span>
                      <button className="btn btn-outline w-full text-xs"><Undo2 /> Remove badge</button>
                    </form>
                  ) : (
                    <form action={adminVerifyStoreAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="verified" value="1" />
                      <button className="btn btn-primary w-full"><BadgeCheck /> Mark verified</button>
                    </form>
                  )}
                  <form action={adminSetStoreStatusAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="status" value={s.status === "live" ? "draft" : "live"} />
                    <button className="btn btn-outline w-full px-2.5 text-xs" title={s.status === "live" ? "Move to draft (unpublish)" : "Publish now"}>
                      <Power /> {s.status === "live" ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <ExtendTrialControl storeId={s.id} />
                  <form action={adminToggleSellingPriceAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="show" value={s.show_selling_price === 1 ? "0" : "1"} />
                    <button className="btn btn-outline w-full text-xs">
                      <IndianRupee /> {s.show_selling_price === 1 ? "Hide prices" : "Show prices"}
                    </button>
                  </form>
                  {s.custom_domain && (
                    <form action={adminToggleCustomDomainAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="verified" value={s.domain_verified ? "0" : "1"} />
                      <button className="btn btn-outline w-full text-xs">
                        <Globe /> {s.domain_verified ? "Revoke domain" : "Verify domain"}
                      </button>
                    </form>
                  )}
                  <details className="rounded-xl border border-border bg-mint/70 p-2 text-xs">
                    <summary className="flex cursor-pointer items-center gap-1.5 font-semibold text-ink/80">
                      <UserPlus className="size-3.5 text-brand" /> Reassign owner
                    </summary>
                    <form action={adminReassignStoreOwnerAction} className="mt-2 flex gap-1.5">
                      <input type="hidden" name="id" value={s.id} />
                      <input type="email" name="email" required placeholder="new@email.com" className="input-pp min-w-0 flex-1 px-2 py-1 text-xs" />
                      <button className="btn btn-primary px-2.5 py-1 text-xs">Set</button>
                    </form>
                  </details>
                  <ConfirmButton
                    action={adminDeleteStoreAction}
                    confirm={`Delete "${s.name}" and all of its data? This cannot be undone.`}
                    inputs={[{ name: "id", value: String(s.id) }]}
                    btnClass="btn btn-outline w-full text-xs text-red-600 hover:bg-red-50"
                  ><Trash2 /> Delete store</ConfirmButton>
                  <Link href={`/s/${s.slug}`} target="_blank" className="btn btn-ghost text-xs"><ExternalLink /> Open page</Link>
                </div>
              </article>
            );
          })}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} className="btn btn-outline px-3 py-1.5 text-xs">
                    <ChevronLeft /> Prev
                  </Link>
                ) : (
                  <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45">
                    <ChevronLeft /> Prev
                  </span>
                )}
                {page < totalPages ? (
                  <Link href={pageHref(page + 1)} className="btn btn-outline px-3 py-1.5 text-xs">
                    Next <ChevronRight />
                  </Link>
                ) : (
                  <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45">
                    Next <ChevronRight />
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
