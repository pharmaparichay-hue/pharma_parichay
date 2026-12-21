"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { logoutAction } from "@/app/actions";
import { t, type Lang } from "@/lib/i18n";

/** Log out button with a centred confirmation modal instead of a browser alert. */
export function LogoutButton({ email, lang = "en" }: { email?: string; lang?: Lang }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending]);

  async function handleConfirm() {
    if (pending) return;
    setPending(true);
    try {
      await logoutAction();
    } finally {
      setOpen(false);
      setPending(false);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-ghost px-3"
      >
        <LogOut /> <span className="hidden sm:inline">{t("Log out", lang)}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget && !pending) setOpen(false);
          }}
        >
          <div className="card-pp relative w-full max-w-sm p-6 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              disabled={pending}
              onClick={() => setOpen(false)}
              aria-label={t("Cancel", lang)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-ink disabled:opacity-50"
            >
              <X className="size-4" />
            </button>

            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <LogOut className="size-5" />
            </span>

            <h2 id="logout-dialog-title" className="mt-4 text-xl font-extrabold tracking-tight text-ink">
              {t("Are you sure you want to log out?", lang)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {email
                ? `${t("You are signed in as", lang)} ${email}. ${t("You will need an email OTP to sign back in.", lang)}`
                : t("You will need an email OTP to sign back in.", lang)}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="btn btn-outline flex-1"
              >
                {t("Cancel", lang)}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="btn w-full flex-1 bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
              >
                <LogOut />
                {pending ? t("Logging out…", lang) : t("Yes, log out", lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
