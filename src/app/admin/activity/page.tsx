import type { Metadata } from "next";
import {
  CalendarClock, MessageSquareWarning, Plus, Store, UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/brand";
import { superActivity } from "@/lib/superadmin";

export const metadata: Metadata = { title: "Activity" };

const TYPE_META = {
  store_live: { icon: Store, cls: "bg-brand-soft text-brand-deep", label: "Store live" },
  complaint: { icon: MessageSquareWarning, cls: "bg-red-50 text-red-600", label: "Complaint" },
  signup: { icon: UserPlus, cls: "bg-brand-soft text-brand-deep", label: "Signup" },
  publication: { icon: Plus, cls: "bg-muted text-muted-foreground", label: "Publication" },
} as const;

export default async function AdminActivityPage() {
  const rows = await superActivity(40);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Activity</h1>
        <p className="text-sm text-muted-foreground">A rolling feed of what is happening across the platform — newest first.</p>
      </div>

      {rows.length === 0 ? (
        <div className="card-pp p-10 text-center">
          <p className="text-lg font-bold">No activity yet</p>
          <p className="text-sm text-muted-foreground">Events will appear here as stores go live, complaints arrive and stores publish stock.</p>
        </div>
      ) : (
        <ol className="card-pp divide-y divide-border overflow-hidden">
          {rows.map((r) => {
            const meta = TYPE_META[r.type as keyof typeof TYPE_META] ?? TYPE_META.publication;
            const Icon = meta.icon;
            return (
              <li key={r.id} className="flex items-start gap-4 p-4 transition hover:bg-mint">
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", meta.cls)}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.text}</p>
                  <p className="text-xs text-muted-foreground">{meta.label}</p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-muted-foreground">{formatDate(r.at)}</span>
              </li>
            );
          })}
        </ol>
      )}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarClock className="size-4" /> Shows up to the 40 most recent events across stores, complaints and signups.
      </p>
    </div>
  );
}
