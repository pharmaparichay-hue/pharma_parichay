import Link from "next/link";
import { BookOpen } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getStoreByOwner } from "@/lib/stores";
import { SETUP_STEPS, stepsDone } from "@/lib/setup";
import { SetupStepsNav } from "@/components/pp/setup/setup-steps-nav";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";

export default async function SetupLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  const done = [...stepsDone(store)];
  const live = store?.status === "live";
  const lang = await getLang();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-16 sm:gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:pb-0">
      <aside className="min-w-0 lg:sticky lg:top-6 lg:h-fit">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-brand">{t(live ? "Edit your store" : "Store setup", lang)}</p>
          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/help/store-setup" target="_blank" className="chip chip-grey text-xs">
              <BookOpen className="size-3.5" /> {t("Setup guide", lang)}
            </Link>
            {live && (
              <Link href="/dashboard" className="chip chip-green text-xs">
                ← {t("Dashboard", lang)}
              </Link>
            )}
          </div>
        </div>
        <SetupStepsNav steps={SETUP_STEPS.filter((s) => !live || s.key !== "publish").map((s) => ({ ...s }))} done={done} canOpen={!!store} lang={lang} />
        <Link href="/help/store-setup" target="_blank" className="mt-4 hidden items-center gap-2 rounded-xl bg-white p-3 text-sm font-semibold text-brand ring-1 ring-border hover:ring-brand lg:flex">
          <BookOpen className="size-4" /> {t("Setup guide", lang)}
        </Link>
        {live && <Link href="/dashboard" className="btn btn-outline mt-3 hidden w-full lg:flex">{t("Back to dashboard", lang)}</Link>}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
