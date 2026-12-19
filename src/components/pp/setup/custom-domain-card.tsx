"use client";

import { useActionState, useState } from "react";
import { Check, CheckCircle2, Copy, ExternalLink, Globe, ShieldCheck, Trash2, TriangleAlert } from "lucide-react";
import { removeCustomDomainAction, saveCustomDomainAction, verifyCustomDomainAction, type StepState } from "@/app/setup-actions";
import { dnsRecordsForDomain } from "@/lib/domains";
import { FormMessage } from "../form-message";
import { t, type Lang } from "@/lib/i18n";

function CopyChip({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="inline-flex items-center gap-1 rounded-md border border-border bg-white px-2 py-1 text-xs font-semibold text-ink hover:bg-muted"
      title="Copy"
    >
      {copied ? <><Check className="size-3 text-emerald-700" /> Copied</> : <><Copy className="size-3" /> Copy</>}
    </button>
  );
}

/** Vercel-style custom domain connector: save domain, display DNS records, verify DNS (or simulate locally). */
export function CustomDomainCard({
  domain,
  verified,
  txtToken,
  isDev,
  lang,
}: {
  domain: string | null;
  verified: boolean;
  txtToken: string | null;
  isDev: boolean;
  lang: Lang;
}) {
  const [saveState, saveAction, saving] = useActionState<StepState, FormData>(saveCustomDomainAction, {});
  const [verifyState, verifyAction, verifying] = useActionState<StepState, FormData>(verifyCustomDomainAction, {});
  const [removeState, removeAction, removing] = useActionState<StepState, FormData>(removeCustomDomainAction, {});
  const [input, setInput] = useState(domain ?? "");

  const records = domain && txtToken ? dnsRecordsForDomain(domain, txtToken) : [];

  return (
    <section id="custom-domain" className="mt-8 rounded-2xl border border-border bg-mint/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-brand uppercase">{t("Option 2 · Optional", lang)}</p>
          <h2 className="mt-1 flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <Globe className="size-5 text-brand" /> {t("Connect your own domain", lang)}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Already bought a domain from Namecheap, GoDaddy or Hostinger? Add it here to get your DNS records.", lang)}
          </p>
        </div>
        {domain && (
          verified ? (
            <span className="chip chip-green"><CheckCircle2 /> {t("Verified & active", lang)}</span>
          ) : (
            <span className="chip chip-saffron"><TriangleAlert /> {t("Pending DNS setup", lang)}</span>
          )
        )}
      </div>

      <form action={saveAction} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          name="custom_domain"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="www.nihalmedical.in or nihalmedical.com"
          className="input-pp flex-1 bg-white"
        />
        <button disabled={saving} className="btn btn-primary shrink-0">
          {saving ? t("Saving…", lang) : domain ? t("Update domain", lang) : t("Add domain", lang)}
        </button>
      </form>

      <div className="mt-3 space-y-2">
        <FormMessage error={saveState.error} ok={saveState.ok} />
        <FormMessage error={verifyState.error} ok={verifyState.ok} />
        <FormMessage error={removeState.error} ok={removeState.ok} />
      </div>

      {domain && (
        <div className="mt-5 space-y-4 rounded-xl border border-border bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="text-xs text-muted-foreground">{t("Configured domain", lang)}</p>
              <p className="font-mono text-base font-bold">{domain}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {verified && (
                <a
                  href={`/d/${encodeURIComponent(domain)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline px-3 py-1.5 text-xs"
                >
                  <ExternalLink /> {t("Open domain preview", lang)}
                </a>
              )}
              <form action={removeAction}>
                <button disabled={removing} className="btn btn-ghost px-3 py-1.5 text-xs text-red-700 hover:bg-red-50">
                  <Trash2 /> {removing ? t("Removing…", lang) : t("Remove", lang)}
                </button>
              </form>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold">{t("Add these DNS records at your registrar (Namecheap / GoDaddy / Hostinger):", lang)}</p>
            <div className="mt-2 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="bg-muted text-muted-foreground uppercase">
                  <tr>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Name / Host</th>
                    <th className="px-3 py-2">Value / Target</th>
                    <th className="px-3 py-2">Copy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {records.map((r) => (
                    <tr key={`${r.type}-${r.name}`}>
                      <td className="px-3 py-2.5"><span className="chip chip-grey font-mono">{r.type}</span></td>
                      <td className="px-3 py-2.5 font-mono font-semibold">{r.name}</td>
                      <td className="px-3 py-2.5 font-mono break-all text-muted-foreground">{r.value}</td>
                      <td className="px-3 py-2.5"><CopyChip value={r.value} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <form action={verifyAction}>
              <button disabled={verifying} className="btn btn-primary text-sm">
                <ShieldCheck /> {verifying ? t("Checking DNS…", lang) : t("Verify DNS", lang)}
              </button>
            </form>
            {isDev && !verified && (
              <form action={verifyAction}>
                <input type="hidden" name="simulate" value="1" />
                <button disabled={verifying} className="btn btn-outline text-sm">
                  {t("Simulate verify (Local test)", lang)}
                </button>
              </form>
            )}
          </div>

          {isDev && (
            <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
              <p className="font-bold">Local testing tip:</p>
              <p className="mt-1">
                In local mode, click <strong>Simulate verify (Local test)</strong> above, then open{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono">/d/{domain}</code> or test host routing with{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono">curl -H &quot;Host: {domain}&quot; http://localhost:3001</code>.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
