import type { Metadata } from "next";
import {
  DatabaseBackup, HardDrive, KeyRound, RefreshCw, ShieldCheck, Timer, Trash2, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/brand";
import { ROOT_DOMAIN, SUBDOMAINS_ENABLED } from "@/lib/domains";
import { systemHealth } from "@/lib/superadmin";
import { adminCleanupAuthAction, reseedDemoAction } from "@/app/superadmin-actions";
import { ConfirmButton } from "@/components/pp/confirm-button";

export const metadata: Metadata = { title: "System" };

export default async function AdminSystemPage() {
  const h = await systemHealth();
  const connected = h.dbConnected;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">System</h1>
        <p className="text-sm text-muted-foreground">Live status of the data layer, where images live, and environment tools.</p>
      </div>

      {/* DB status */}
      <section className={cn("card-pp flex flex-wrap items-center gap-4 p-6", !connected && "border-red-300")}>
        <span className={cn("flex size-14 items-center justify-center rounded-2xl", connected ? "bg-saffron-soft text-[oklch(0.42_0.13_145)]" : "bg-red-50 text-red-600")}>
          <DatabaseBackup className="size-7" />
        </span>
        <div className="flex-1">
          <p className="text-lg font-bold">{connected ? "MongoDB connected" : "MongoDB unreachable"}</p>
          <p className="text-sm text-muted-foreground">
            {connected
              ? <>Latency {h.dbLatencyMs} ms · checked {new Date(h.now).toLocaleString("en-IN")}</>
              : "Check the Atlas IP allow-list and network access, then reload this page."}
          </p>
        </div>
        <span className={cn("chip", connected ? "chip-green" : "chip-red")}>
          <Timer className="size-3.5" /> {connected ? "Healthy" : "Down"}
        </span>
      </section>

      {/* Collection sizes */}
      <section className="card-pp overflow-hidden">
        <header className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold"><HardDrive className="size-5 text-brand" /> Collections</h2>
          <p className="text-sm text-muted-foreground">Document counts in the live database.</p>
        </header>
        <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(h.collectionCounts).map(([k, v]) => (
            <div key={k} className="bg-white p-4">
              <p className="text-2xl font-extrabold">{v.toLocaleString("en-IN")}</p>
              <p className="font-mono text-xs text-muted-foreground">{k}</p>
            </div>
          ))}
        </dl>
      </section>

      {/* Where things live */}
      <section className="grid gap-4 sm:grid-cols-2">
        <InfoCard icon={<KeyRound />} title="Database" body="MongoDB Atlas — the whole app reads and writes here. Seeded with demo stores on first run." />
        <InfoCard icon={<Zap />} title="Images & files" body="Every upload (store photos, logos, licence copies) is hosted on Cloudinary. No local files are served." />
      </section>

      {/* Environment */}
      <section className="card-pp p-6">
        <h2 className="text-lg font-bold">Environment &amp; integrations</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <EnvRow k="Site URL" v={SITE_URL} />
          <EnvRow k="Root domain" v={ROOT_DOMAIN} />
          <EnvRow k="Wildcard subdomains" v={SUBDOMAINS_ENABLED ? "Enabled (Subdomains ON)" : "Path mode (/s/slug)"} />
          <EnvRow k="Cloudinary uploads" v={process.env.CLOUDINARY_CLOUD_NAME ? "Configured" : "Not configured"} />
          <EnvRow k="Resend OTP email" v={process.env.RESEND_API_KEY ? "Configured" : "Local fallback (shown on login)"} />
          <EnvRow k="Seeded demo data" v={h.seeded ? "Yes" : "No stores found"} />
        </dl>
        <form action={adminCleanupAuthAction} className="mt-4">
          <button className="btn btn-outline text-xs"><Trash2 /> Clean expired sessions &amp; OTPs</button>
        </form>
      </section>

      {/* Reset demo data */}
      <section className="card-pp border-amber-200 p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-amber-900"><ShieldCheck className="size-5" /> Reset demo data</h2>
        <p className="mt-1 text-sm text-amber-800">
          Clears all seed-owned stores, their stock, licences and complaints, then re-seeds a fresh set. Real owner accounts and their stores are untouched.
        </p>
        <div className="mt-4">
          <ConfirmButton
            action={reseedDemoAction}
            confirm="Reset the demo data? This rebuilds the seeded stores."
            btnClass="btn btn-saffron text-sm"
          ><RefreshCw /> Reset demo data</ConfirmButton>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="card-pp p-5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deep">{icon}</span>
      <p className="mt-3 font-bold">{title}</p>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function EnvRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-mint px-4 py-3">
      <dt className="shrink-0 text-muted-foreground">{k}</dt>
      <dd className="min-w-0 text-right font-semibold break-all">{v}</dd>
    </div>
  );
}
