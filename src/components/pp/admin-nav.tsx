"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, DatabaseBackup, Globe, Handshake, LayoutGrid, Mail, MessageSquareWarning, Store, UserCog, Users, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  overview: LayoutGrid,
  users: UserCog,
  userbase: Users,
  stores: Store,
  complaints: MessageSquareWarning,
  partners: Handshake,
  seo: Globe,
  blogs: BookOpen,
  emails: Mail,
  activity: Activity,
  system: DatabaseBackup,
};

export type AdminNavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number; badgeTone?: "default" | "warn" | "bad" };

export function AdminNav({ items }: { items: AdminNavItem[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin">
      {items.map((i) => {
        const Icon = ICONS[i.icon];
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        const badgeCls =
          i.badgeTone === "bad" ? "bg-red-50 text-red-700"
          : i.badgeTone === "warn" ? "bg-amber-50 text-amber-700"
          : "bg-saffron-soft text-[oklch(0.42_0.13_145)]";
        return (
          <Link
            key={i.href}
            href={i.href}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
              active ? "bg-brand text-white shadow-sm" : "text-ink/75 hover:bg-brand-soft hover:text-brand-deep",
            )}
          >
            <Icon className="size-4" />
            <span className="flex-1">{i.label}</span>
            {!!i.badge && (
              <span className={cn("rounded-full px-2 py-0.5 text-xs", active ? "bg-white/20 text-white" : badgeCls)}>
                {i.badge}
              </span>
            )}
          </Link>
        );
      })}
      <div className="mt-4 hidden rounded-xl bg-brand-deep p-3 text-white lg:block">
        <p className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-4" /> Super admin</p>
        <p className="mt-1 text-xs text-white/70">Full control over users, stores, data and the demo environment.</p>
      </div>
    </nav>
  );
}
