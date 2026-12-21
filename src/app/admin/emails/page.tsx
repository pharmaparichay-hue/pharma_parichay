import Link from "next/link";
import type { Metadata } from "next";
import { Mail, Play, Search } from "lucide-react";
import { formatDate } from "@/lib/brand";
import { listEmailLogs, type EmailLogType } from "@/lib/notifications";
import { adminRunRemindersAction } from "@/app/superadmin-actions";
import { AdminTabs } from "@/components/pp/admin-tabs";

export const metadata: Metadata = { title: "Emails" };
export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<EmailLogType, { label: string; cls: string }> = {
  store_live: { label: "Store Live", cls: "chip-green" },
  payment_success: { label: "Payment Receipt", cls: "chip-green" },
  store_verified: { label: "Store Verified", cls: "chip-green" },
  draft_reminder: { label: "Setup Reminder", cls: "chip-amber" },
  trial_expiring: { label: "Trial Expiring", cls: "chip-amber" },
  plan_expiring: { label: "Plan Renewal", cls: "chip-amber" },
  weekly_stock_due: { label: "Weekly Stock Due", cls: "chip-grey" },
};

const FILTERS = [
  { key: "all", label: "All emails" },
  { key: "sent", label: "Sent" },
  { key: "failed", label: "Failed" },
  { key: "reminders", label: "Reminders" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default async function AdminEmailsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; sweep?: string }>;
}) {
  const sp = await searchParams;
  const filter: FilterKey =
    sp.filter === "sent" || sp.filter === "failed" || sp.filter === "reminders"
      ? sp.filter
      : "all";
  const q = sp.q?.trim() ?? "";

  const logs = await listEmailLogs({ filter, q, limit: 200 });
  const smtpReady = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  const resendReady = Boolean(process.env.RESEND_API_KEY?.trim());
  const sweepParts = sp.sweep ? sp.sweep.split(",").map(Number) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Email Logs &amp; Reminders</h1>
          <p className="text-sm text-muted-foreground">
            Track every welcome, payment, verification, and automated reminder email sent to store owners.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`chip ${smtpReady ? "chip-green" : resendReady ? "chip-amber" : "chip-red"}`}>
            {smtpReady ? "Gmail SMTP Ready" : resendReady ? "Resend Fallback" : "SMTP Not Configured"}
          </span>
          <form action={adminRunRemindersAction}>
            <button className="btn btn-primary text-xs">
              <Play className="size-3.5" /> Run Daily Reminders Now
            </button>
          </form>
        </div>
      </div>

      {sweepParts && sweepParts.length >= 3 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          Reminder sweep finished: checked {sweepParts[0]} store(s) · sent {sweepParts[1]} · failed {sweepParts[2]}.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          active={filter}
          tabs={FILTERS.map((f) => ({
            key: f.key,
            label: f.label,
            href: `/admin/emails?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`,
          }))}
        />
        <form className="flex w-full gap-2 sm:w-auto" action="/admin/emails">
          <input type="hidden" name="filter" value={filter} />
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search email, store, subject..."
              className="input-pp pl-9 text-sm"
            />
          </div>
          <button className="btn btn-outline">Search</button>
        </form>
      </div>

      {logs.length === 0 ? (
        <div className="card-pp p-12 text-center text-muted-foreground">
          <Mail className="mx-auto mb-2 size-8 opacity-40" />
          <p>No emails logged yet{q ? ` for "${q}"` : ""}.</p>
          {q && (
            <Link href="/admin/emails" className="btn btn-outline mt-4 text-xs">
              Clear search
            </Link>
          )}
        </div>
      ) : (
        <div className="card-pp overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Date</th>
                  <th className="px-3 py-3">Recipient</th>
                  <th className="px-3 py-3">Store</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Subject</th>
                  <th className="px-4 py-3 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => {
                  const meta = TYPE_LABEL[log.type] ?? { label: log.type, cls: "chip-grey" };
                  return (
                    <tr key={log.id} className="hover:bg-mint/40">
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {formatDate(log.sent_at)}
                      </td>
                      <td className="px-3 py-3 font-medium">{log.to}</td>
                      <td className="px-3 py-3 font-semibold">
                        {log.store_name ?? "—"}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className={`chip ${meta.cls}`}>{meta.label}</span>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-ink">{log.subject}</p>
                        {log.error && (
                          <p className="mt-0.5 text-[11px] text-red-600">{log.error}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`chip ${log.status === "sent" ? "chip-green" : "chip-red"}`}>
                          {log.status} ({log.provider})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
