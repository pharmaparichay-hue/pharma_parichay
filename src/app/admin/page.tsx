import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, BadgeCheck, CalendarClock, DatabaseBackup, FileWarning, MessageSquareWarning,
  ShieldCheck, Store, TrendingUp, TriangleAlert, UserCog, Users, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getUser } from "@/lib/auth";
import { superStats, systemHealth } from "@/lib/superadmin";

export const metadata: Metadata = { title: "Super admin" };

export default async function SuperAdminPage() {
  const s = await superStats();
  const health = await systemHealth();
  const me = await getUser();
  const pct = s.compliancePct;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex flex-wrap items-center gap-2 text-3xl font-extrabold tracking-tight">
          Super admin
          <span className="chip chip-saffron max-w-full break-all"><ShieldCheck /> {me?.email}</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">The full picture of the platform — users, stores, compliance and system health in one place.</p>
      </div>

      {/* System health strip */}
      <section className={cn(
        "flex flex-wrap items-center gap-4 rounded-2xl border p-4 text-sm",
        health.dbConnected ? "border-brand/20 bg-brand-soft" : "border-red-300 bg-red-50",
      )}>
        <span className={cn("flex size-10 items-center justify-center rounded-xl", health.dbConnected ? "bg-white text-brand-deep" : "bg-white text-red-600")}>
          <DatabaseBackup className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-bold">{health.dbConnected ? "Database connected" : "Database unreachable"}</p>
          <p className="text-xs text-muted-foreground">
            {health.dbConnected
              ? <>MongoDB · {health.collectionCounts.stores ?? 0} stores · {health.collectionCounts.users ?? 0} users · latency {health.dbLatencyMs} ms · {health.now.slice(0, 16).replace("T", " ")}</>
              : "Check the Atlas IP allow-list / network access, then reload."}
          </p>
        </div>
        <Link href="/admin/system" className="btn btn-outline text-xs">System details <ArrowRight /></Link>
      </section>

      {/* Compliance hero */}
      <section className="card-pp grid gap-6 p-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="relative mx-auto size-36">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--brand-soft)" strokeWidth="3.5" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--saffron)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${pct} 100`} />
          </svg>
          <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
            <span className="text-2xl leading-none font-extrabold sm:text-3xl">{pct}%</span>
            <span className="mt-1 max-w-[78px] text-[10px] leading-tight font-medium text-muted-foreground">
              published this week
            </span>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">{s.publishedThisWeek} of {s.liveStores} live stores published stock in the last 7 days</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {s.liveStores - s.publishedThisWeek} live stores are behind. {s.newStores7d} went live this week, {s.newStores30d} in the last month.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/stores?filter=overdue" className="btn btn-outline">See overdue stores <ArrowRight /></Link>
            <Link href="/admin/stores?filter=pending" className="btn btn-ghost">Verify licences <ArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi Icon={Users} label="Total users" value={s.users} sub={`${s.owners} owners · ${s.admins} admins`} href="/admin/users" />
        <Kpi Icon={Store} label="Total stores" value={s.stores} sub={`${s.liveStores} live · ${s.draftStores} draft`} href="/admin/stores?filter=all" />
        <Kpi Icon={TrendingUp} label="New signups (7d)" value={s.newUsers7d} sub={`${s.activeSessions} active sessions`} tone="ok" />
        <Kpi Icon={Zap} label="Complaints open" value={s.openComplaints} sub={`${s.resolvedComplaints} resolved`} tone={s.openComplaints ? "bad" : "ok"} href="/admin/complaints" />
      </div>

      {/* Growth chart */}
      <section className="card-pp p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold"><TrendingUp className="size-5 text-brand" /> Stores going live — last 14 days</h2>
            <p className="text-sm text-muted-foreground">Each bar is a store that reached &ldquo;live&rdquo; on that day.</p>
          </div>
          <span className="chip chip-saffron">{s.growth.reduce((a, b) => a + b.value, 0)} total</span>
        </div>
        <GrowthChart data={s.growth} />
      </section>

      {/* Quick actions + attention */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card-pp p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><UserCog className="size-5 text-brand" /> Needs your attention</h2>
          <div className="mt-4 space-y-2">
            <AttentionRow icon={BadgeCheck} text="Licences to verify" value={s.pendingVerification} href="/admin/stores?filter=pending" />
            <AttentionRow icon={FileWarning} text="Licences expiring in 60 days" value={s.expiringLicences} href="/admin/stores?filter=expiring" />
            <AttentionRow icon={MessageSquareWarning} text="Open complaints" value={s.openComplaints} href="/admin/complaints" />
          </div>
        </section>

        <section className="card-pp p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Store className="size-5 text-brand" /> Platform totals</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <TotalsCell label="Users on record" value={s.users} />
            <TotalsCell label="Live stores" value={s.liveStores} />
            <TotalsCell label="Draft (unfinished) stores" value={s.draftStores} />
            <TotalsCell label="Went live this week" value={s.newStores7d} />
          </dl>
          <Link href="/admin/activity" className="btn btn-outline mt-5 w-full text-xs"><CalendarClock /> Recent activity <ArrowRight /></Link>
        </section>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <TriangleAlert className="size-4" /> Numbers recompute on every page load from the live database.
      </p>
    </div>
  );
}

function Kpi({ Icon, label, value, sub, tone = "neutral", href }: {
  Icon: typeof Store; label: string; value: number; sub?: string; tone?: "neutral" | "ok" | "bad"; href?: string;
}) {
  const toneCls =
    tone === "ok" ? "bg-saffron-soft text-[oklch(0.42_0.13_145)]"
    : tone === "bad" ? "bg-red-50 text-red-600"
    : "bg-brand-soft text-brand-deep";
  const inner = (
    <>
      <span className={cn("flex size-10 items-center justify-center rounded-xl", toneCls)}><Icon className="size-5" /></span>
      <p className="mt-3 text-3xl font-extrabold">{value.toLocaleString("en-IN")}</p>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </>
  );
  return href ? <Link href={href} className="card-pp block p-5 transition hover:-translate-y-0.5 hover:border-brand/40">{inner}</Link> : <div className="card-pp p-5">{inner}</div>;
}

function AttentionRow({ icon: Icon, text, value, href }: { icon: typeof Store; text: string; value: number; href: string }) {
  return (
    <Link href={href} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm transition hover:border-brand hover:bg-mint">
      <span className="flex items-center gap-3"><Icon className="size-4 text-brand" /> {text}</span>
      <span className={cn("font-bold", value ? "text-red-600" : "text-[oklch(0.42_0.13_145)]")}>{value}</span>
    </Link>
  );
}

function TotalsCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-mint p-4">
      <p className="text-2xl font-extrabold">{value.toLocaleString("en-IN")}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function GrowthChart({ data }: { data: Array<{ label: string; value: number }> }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex h-40 min-w-[480px] items-end gap-2">
        {data.map((d, i) => {
          const h = Math.round((d.value / max) * 100);
          const last = i === data.length - 1;
          return (
            <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-muted-foreground">{d.value > 0 ? d.value : ""}</span>
              <div className="flex w-full items-end" style={{ height: 96 }}>
                <div
                  className={cn("w-full rounded-t-lg transition-all", last ? "bg-saffron" : "bg-brand/70 hover:bg-brand")}
                  style={{ height: `${Math.max(4, h)}%` }}
                  title={`${d.label}: ${d.value}`}
                />
              </div>
              <span className="whitespace-nowrap text-[10px] text-muted-foreground">{d.label.split(" ")[0]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
