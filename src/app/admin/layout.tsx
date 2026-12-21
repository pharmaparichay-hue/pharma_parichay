import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminOverview } from "@/lib/admin";
import { Logo } from "@/components/pp/logo";
import { AdminNav } from "@/components/pp/admin-nav";
import { LogoutButton } from "@/components/pp/logout-button";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Pharma Parichay" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const o = await adminOverview();
  return (
    <div className="flex min-h-screen flex-col bg-mint">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="chip chip-green hidden sm:inline-flex"><ShieldCheck /> Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn btn-ghost hidden px-3 sm:inline-flex"><ExternalLink /> Public site</Link>
            <span className="hidden text-sm text-muted-foreground md:block">{user.email}</span>
            <LogoutButton email={user.email} />
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:h-fit">
          <AdminNav
            items={[
              { href: "/admin", label: "Overview", icon: "overview" },
              { href: "/admin/users", label: "Users", icon: "userbase" },
              { href: "/admin/stores", label: "Stores", icon: "stores", badge: o.pendingVerification, badgeTone: "warn" },
              { href: "/admin/referrals", label: "Referrals", icon: "partners" },
              { href: "/admin/seo", label: "SEO Studio", icon: "seo" },
              { href: "/admin/blogs", label: "Blogs", icon: "blogs" },
              { href: "/admin/complaints", label: "Complaints", icon: "complaints", badge: o.openComplaints, badgeTone: "bad" },
              { href: "/admin/emails", label: "Emails", icon: "emails" },
              { href: "/admin/activity", label: "Activity", icon: "activity" },
              { href: "/admin/system", label: "System", icon: "system" },
            ]}
          />
        </aside>
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
