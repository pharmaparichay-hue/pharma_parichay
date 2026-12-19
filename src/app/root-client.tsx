import { LanguageProvider } from "@/components/pp/language-provider";
import { getLang } from "@/app/get-lang";

export default async function RootClient({ children }: { children: React.ReactNode }) {
  const initial = await getLang();
  return <LanguageProvider initial={initial}>{children}</LanguageProvider>;
}
