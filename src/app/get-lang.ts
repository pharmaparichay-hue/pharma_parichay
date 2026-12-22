import { cookies } from "next/headers";
import type { Lang } from "@/lib/i18n";

export async function getLang(): Promise<Lang> {
  const jar = await cookies();
  // English is the default language. Explicit "hi" or "mr" cookies switch to Hindi or Marathi.
  const v = jar.get("pp_lang")?.value;
  if (v === "hi" || v === "mr") return v;
  return "en";
}
