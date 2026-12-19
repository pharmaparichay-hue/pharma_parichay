import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ChevronLeft, ChevronRight, Phone, RotateCcw, Search, TriangleAlert } from "lucide-react";
import { adminComplaints } from "@/lib/admin";
import { formatDate } from "@/lib/brand";
import { adminComplaintStatusAction } from "@/app/actions";
import { AdminTabs } from "@/components/pp/admin-tabs";

export const metadata: Metadata = { title: "Complaints" };

const PAGE_SIZE = 10;

const FILTERS = [
  { key: "open", label: "Open" },
  { key: "department", label: "Escalated" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;

type Filter = (typeof FILTERS)[number]["key"];

export default async function AdminComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const filter = (FILTERS.find((f) => f.key === sp.filter)?.key ?? "open") as Filter;
  const q = sp.q?.trim() || "";
  const allRows = await adminComplaints(filter);
  const filtered = q
    ? allRows.filter((c) => {
        const hay = `${c.name} ${c.phone} ${c.kind} ${c.message} ${c.store_name} ${c.district}`.toLowerCase();
        return hay.includes(q.toLowerCase());
      })
    : allRows;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Number(sp.page) || 1));
  const startIdx = (page - 1) * PAGE_SIZE;
  const rows = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const pageHref = (p: number) =>
    `/admin/complaints?filter=${filter}${q ? `&q=${encodeURIComponent(q)}` : ""}&page=${p}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Complaints &amp; enquiries</h1>
        <p className="text-sm text-muted-foreground">Messages patients sent from store pages. Stores see their own; you see all of them.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          active={filter}
          tabs={FILTERS.map((f) => ({
            key: f.key,
            label: f.label,
            href: `/admin/complaints?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`,
          }))}
        />
        <form className="flex w-full gap-2 sm:w-auto" action="/admin/complaints">
          <input type="hidden" name="filter" value="all" />
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input name="q" defaultValue={q} placeholder="Store, patient, phone…" className="input-pp w-full py-2 pl-9 text-sm" />
          </div>
          <button type="submit" className="btn btn-outline px-3 py-2 text-xs">Search</button>
        </form>
      </div>

      {rows.length === 0 ? (
        <div className="card-pp p-10 text-center">
          <p className="text-lg font-bold">No messages here</p>
          <p className="text-sm text-muted-foreground">New complaints appear as soon as a patient sends one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">
            Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filtered.length)} of {filtered.length} messages
          </p>
          <ul className="space-y-3">
            {rows.map((c) => (
              <li key={c.id} className="card-pp grid gap-4 p-5 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{c.kind}</span>
                    {c.to_department === 1 && <span className="chip chip-red"><TriangleAlert /> Escalated</span>}
                    {c.status === "resolved" ? (
                      <span className="chip chip-green"><CheckCircle2 /> Resolved {formatDate(c.resolved_at)}</span>
                    ) : (
                      <span className="chip chip-amber">Open</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm">{c.message}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{c.name}</span>
                    <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1 font-semibold text-brand"><Phone className="size-3" /> {c.phone}</a>
                    <span>·</span>
                    <Link href={`/s/${c.slug}`} target="_blank" className="font-semibold hover:text-brand">{c.store_name}</Link>
                    <span>{c.district}</span>
                    <span>· {formatDate(c.created_at)}</span>
                  </p>
                </div>
                <form action={adminComplaintStatusAction} className="md:self-center">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="status" value={c.status === "resolved" ? "open" : "resolved"} />
                  {c.status === "resolved" ? (
                    <button className="btn btn-outline text-xs"><RotateCcw /> Reopen</button>
                  ) : (
                    <button className="btn btn-primary"><CheckCircle2 /> Mark resolved</button>
                  )}
                </form>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs font-semibold text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} className="btn btn-outline px-3 py-1.5 text-xs"><ChevronLeft /> Prev</Link>
                ) : (
                  <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45"><ChevronLeft /> Prev</span>
                )}
                {page < totalPages ? (
                  <Link href={pageHref(page + 1)} className="btn btn-outline px-3 py-1.5 text-xs">Next <ChevronRight /></Link>
                ) : (
                  <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45">Next <ChevronRight /></span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
