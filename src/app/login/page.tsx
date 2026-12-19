import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";
import { Logo } from "@/components/pp/logo";
import { LoginForm } from "@/components/pp/login-form";
import { STEPS } from "@/components/pp/marketing";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export const metadata: Metadata = { title: "Log in or register your store" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; ref?: string }>;
}) {
  const sp = await searchParams;
  const user = await getUser();
  const lang = await getLang();
  const nextPath = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "";
  if (user) redirect(nextPath || "/dashboard");
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-deep p-12 text-white lg:flex lg:flex-col">
        <div className="capsule-bg absolute inset-0 opacity-30" />
        <div className="absolute -bottom-24 -left-24 size-96 rounded-full bg-brand/50 blur-3xl" />
        <div className="relative"><Logo light /></div>
        <div className="relative mt-auto">
          <h2 className="text-3xl font-extrabold tracking-tight">{t("Your store's website in 4 easy steps", lang)}</h2>
          <ol className="mt-8 space-y-5">
            {STEPS.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/10"><s.Icon className="size-5" /></span>
                <div>
                  <p className="font-bold">{i + 1}. {t(s.title, lang)} <span className="ml-1 text-xs font-semibold text-saffron">{t(s.time, lang)}</span></p>
                  <p className="text-sm text-white/70">{t(s.text, lang)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="flex flex-col justify-center bg-mint px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-8 text-3xl font-extrabold tracking-tight lg:mt-0">{t("Log in or register", lang)}</h1>
          <p className="mt-2 text-muted-foreground">{t("New and existing store owners use the same screen. New here?", lang)} <Link href="/help/store-setup" className="font-semibold text-brand hover:underline">{t("See what to keep ready", lang)}</Link>.</p>
          <div className="card-pp mt-6 p-6"><LoginForm lang={lang} nextPath={nextPath || (sp.ref ? `/dashboard?ref=${encodeURIComponent(sp.ref)}` : "")} /></div>
          <p className="mt-4 text-xs text-muted-foreground">
            {t("By continuing you agree to our", lang)} <Link href="/terms" className="font-semibold text-brand">{t("terms", lang)}</Link> {t("and", lang)} <Link href="/privacy" className="font-semibold text-brand">{t("privacy policy", lang)}</Link>.
          </p>
          <p className="mt-6 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="size-4 shrink-0 text-amber-600" />
            {t("No", lang)} {BRAND.name} {t("employee will ask for your OTP or for money. Pay only online, inside your own login.", lang)}
          </p>
          <Link href="/" className="mt-6 block text-center text-sm font-semibold text-brand hover:underline">← {t("Back to home", lang)}</Link>
          <SociallyOwnedNotice className="mt-4 text-center" />
        </div>
      </div>
    </div>
  );
}
