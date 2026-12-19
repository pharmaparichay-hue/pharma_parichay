"use client";

import { useActionState } from "react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { sendOtpAction, verifyOtpAction, type FormState } from "@/app/actions";
import { FormMessage } from "./form-message";
import { t, type Lang } from "@/lib/i18n";

export function LoginForm({ lang = "hi", nextPath = "" }: { lang?: Lang; nextPath?: string }) {
  const [sent, sendAction, sending] = useActionState<FormState, FormData>(sendOtpAction, {});
  const [verified, verifyAction, verifying] = useActionState<FormState, FormData>(verifyOtpAction, {});

  if (sent.step !== "code") {
    return (
      <form action={sendAction} className="space-y-4">
        <div>
          <label className="label-pp" htmlFor="email">{t("E-mail address", lang)}</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="name@example.com" className="input-pp py-3 pl-10" />
          </div>
          <p className="hint">{t("We will send you a one-time password. No password to remember.", lang)}</p>
        </div>
        <FormMessage error={sent.error} />
        <button disabled={sending} className="btn btn-lg btn-primary w-full">{sending ? t("Sending…", lang) : <>{t("Send OTP", lang)} <ArrowRight /></>}</button>
      </form>
    );
  }

  return (
    <form action={verifyAction} className="space-y-4">
      <FormMessage ok={verified.error ? undefined : sent.ok} error={verified.error} />
      {sent.warn && !verified.error && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          {sent.warn}
        </p>
      )}
      {sent.devCode && (
        <p className="rounded-xl border border-dashed border-amber-400 bg-amber-50 p-3 text-sm">
          <strong>{t("Local fallback OTP:", lang)}</strong> {t("Your code is", lang)} <strong className="font-mono text-base tracking-widest">{sent.devCode}</strong>
        </p>
      )}
      <input type="hidden" name="email" value={sent.email} />
      {nextPath && <input type="hidden" name="next" value={nextPath} />}
      <div>
        <label className="label-pp" htmlFor="code">{t("6-digit code", lang)}</label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input id="code" name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} autoFocus className="input-pp py-3 pl-10 font-mono text-lg tracking-[0.4em]" />
        </div>
      </div>
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" name="remember" className="mt-0.5 size-4 accent-[var(--brand)]" />
        <span>{t("Keep me signed in for 30 days", lang)}<span className="block text-xs text-muted-foreground">{t("Only on your own phone or computer.", lang)}</span></span>
      </label>
      <button disabled={verifying} className="btn btn-lg btn-primary w-full">{verifying ? t("Checking…", lang) : <>{t("Verify and continue", lang)} <ArrowRight /></>}</button>
      <button type="button" onClick={() => window.location.reload()} className="w-full text-center text-sm font-semibold text-brand hover:underline">{t("Use a different e-mail", lang)}</button>
    </form>
  );
}
