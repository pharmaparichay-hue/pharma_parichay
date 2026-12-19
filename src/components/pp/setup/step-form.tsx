"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import type { StepState } from "@/app/setup-actions";
import { FormMessage } from "../form-message";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";

type Action = (state: StepState, form: FormData) => Promise<StepState>;

/** Wraps a setup step: keeps typed values on error, shows the message, and the Back / Save buttons. */
export function StepForm({
  action, children, live, backHref, submitLabel, className, lang,
}: {
  action: Action;
  children: React.ReactNode;
  live: boolean;
  backHref?: string;
  submitLabel?: string;
  className?: string;
  lang: Lang;
}) {
  const [state, run, pending] = useActionState<StepState, FormData>(action, {});
  return (
    <form
      className={className ?? "space-y-5"}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      {children}
      <FormMessage error={state.error} ok={state.ok} />
      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        {backHref ? <Link href={backHref} className="btn btn-outline w-full justify-center sm:w-auto"><ArrowLeft /> {t("Back", lang)}</Link> : <span className="hidden sm:block" />}
        <button disabled={pending} className="btn btn-lg btn-primary w-full justify-center sm:w-auto">
          {pending ? t("Saving…", lang) : live ? <><Save /> {t("Save & update website", lang)}</> : <>{submitLabel ? t(submitLabel, lang) : t("Save & continue", lang)} <ArrowRight /></>}
        </button>
      </div>
    </form>
  );
}

export function Field({ label, name, hint, required = true, ...rest }: { label: string; name: string; hint?: React.ReactNode; required?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label-pp" htmlFor={name}>{label}{required && " *"}</label>
      <input id={name} name={name} required={required} className="input-pp" {...rest} />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
