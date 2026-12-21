import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Logo } from "@/components/pp/logo";
import { LangToggle } from "@/components/pp/lang-toggle";
import { LogoutButton } from "@/components/pp/logout-button";
import { WhatsAppSupportLink, SUPPORT_WHATSAPP_NUMBER, SUPPORT_WHATSAPP_URL } from "@/components/pp/whatsapp-support";
import { getLang } from "@/app/get-lang";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const lang = await getLang();
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-mint">
      <header className="border-b border-border bg-white">
        <div className="container-pp flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-4">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <WhatsAppSupportLink lang={lang} compact />
            <span className="hidden text-sm text-muted-foreground md:block">{user.email}</span>
            <LogoutButton email={user.email} lang={lang} />
          </div>
        </div>
      </header>
      <main id="main" className="container-pp flex-1 py-5 sm:py-8">{children}</main>
      <footer className="space-y-1.5 py-6 text-center text-xs text-muted-foreground">
        <p>
          Need help?{" "}
          <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#15803d] hover:underline">
            WhatsApp {SUPPORT_WHATSAPP_NUMBER}
          </a>{" "}
          · <Link href="/contact" className="font-semibold text-brand hover:underline">Contact support</Link> ·{" "}
          <Link href="/terms" className="font-semibold text-brand hover:underline">Terms &amp; Conditions</Link> ·{" "}
          <Link href="/privacy" className="font-semibold text-brand hover:underline">Privacy Policy</Link>
        </p>
        <SociallyOwnedNotice />
      </footer>
      <LangToggle lang={lang} />
    </div>
  );
}
