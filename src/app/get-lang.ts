import { cookies } from "next/headers";
import type { Lang } from "@/lib/i18n";

export async function getLang(): Promise<Lang> {
  const jar = await cookies();
  // English is the default language. Only an explicit "hi" cookie switches to Hindi.
  const v = jar.get("pp_lang")?.value;
  return v === "hi" ? "hi" : "en";
}
