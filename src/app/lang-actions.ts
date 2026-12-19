"use server";

import { cookies } from "next/headers";

export async function setLangAction(lang: "en" | "hi") {
  const jar = await cookies();
  jar.set("pp_lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
