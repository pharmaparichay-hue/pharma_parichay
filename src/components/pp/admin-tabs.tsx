import Link from "next/link";
import { cn } from "@/lib/utils";

export function AdminTabs({ tabs, active }: { tabs: Array<{ key: string; label: string; href: string }>; active: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
            t.key === active ? "border-brand bg-brand text-white" : "border-border bg-white text-ink/75 hover:border-brand hover:text-brand",
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
