import { SiteNav } from "@/components/pp/site-nav";
import { Logo } from "@/components/pp/logo";
import { getLang } from "@/app/get-lang";

export async function SiteHeader() {
  const lang = await getLang();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/85 backdrop-blur">
      <div className="container-pp flex h-16 items-center justify-between gap-4">
        <Logo />
        <SiteNav lang={lang} />
      </div>
    </header>
  );
}
