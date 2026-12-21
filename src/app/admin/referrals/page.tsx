import type { Metadata } from "next";
import { Handshake, Search } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { adminListAgentGroups } from "@/lib/referrals";
import { AdminTabs } from "@/components/pp/admin-tabs";
import { AdminAgentCard } from "@/components/pp/admin-agent-card";

export const metadata: Metadata = { title: "Referrals" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All Agents" },
  { key: "joined", label: "Joined" },
  { key: "licence_verified", label: "Licence verified" },
  { key: "plan_paid", label: "Ready to pay" },
  { key: "paid", label: "Paid" },
  { key: "rejected", label: "Rejected" },
] as const;

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.key === sp.filter)?.key ?? "all";
  const q = sp.q?.trim() || "";
  const groups = await adminListAgentGroups(filter, q);

  const totalPendingWithdrawals = groups.reduce((s, g) => s + g.pendingWithdrawal, 0);
  const totalWithdrawn = groups.reduce((s, g) => s + g.totalWithdrawn, 0);
  const totalBalanceRemaining = groups.reduce((s, g) => s + g.availableBalance, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Agent Referrals &amp; Payouts</h1>
          <p className="text-sm text-muted-foreground">
            Click any agent to view registered stores, withdrawal requests, and wallet balance (₹{BRAND.agentCommissionHalfYearly} Subdomain / ₹{BRAND.agentCommissionYearly} Custom Domain).
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <div className="rounded-xl border border-border bg-white px-3.5 py-2">
            <span className="text-muted-foreground">Pending requests:</span>{" "}
            <strong className="text-amber-800">₹{totalPendingWithdrawals}</strong>
          </div>
          <div className="rounded-xl border border-border bg-white px-3.5 py-2">
            <span className="text-muted-foreground">Withdrawn:</span>{" "}
            <strong className="text-[oklch(0.42_0.13_145)]">₹{totalWithdrawn}</strong>
          </div>
          <div className="rounded-xl border border-border bg-white px-3.5 py-2">
            <span className="text-muted-foreground">Remaining balance:</span>{" "}
            <strong className="text-brand-deep">₹{totalBalanceRemaining}</strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          active={filter}
          tabs={FILTERS.map((f) => ({
            key: f.key,
            label: f.label,
            href: `/admin/referrals?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`,
          }))}
        />
        <form className="flex w-full gap-2 sm:w-auto" action="/admin/referrals">
          <input type="hidden" name="filter" value={filter} />
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input name="q" defaultValue={q} placeholder="Agent, code, UPI, store…" className="input-pp w-full py-2 pl-9 text-sm" />
          </div>
          <button type="submit" className="btn btn-outline px-3 py-2 text-xs">Search</button>
        </form>
      </div>

      {groups.length === 0 ? (
        <div className="card-pp p-10 text-center text-muted-foreground">
          <Handshake className="mx-auto size-8 text-muted-foreground/60" />
          <p className="mt-2 font-semibold">No agents match this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <AdminAgentCard key={g.agent.id} group={g} filter={filter} />
          ))}
        </div>
      )}
    </div>
  );
}
