import { SiteHeader } from "@/components/pp/site-header";
import { SiteFooter } from "@/components/pp/site-footer";
import { LangToggle } from "@/components/pp/lang-toggle";
import { getLang } from "@/app/get-lang";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter lang={lang} />
      <LangToggle lang={lang} />
    </>
  );
}
