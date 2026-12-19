import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Lang } from "@/lib/i18n";

export async function GET() {
  const jar = await cookies();
  const v = jar.get("pp_lang")?.value;
  // Hindi is the default. Only an explicit "en" cookie switches to English.
  const lang: Lang = v === "en" ? "en" : "hi";
  return NextResponse.json({ lang });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const lang: Lang = body.lang === "en" ? "en" : "hi";
  const jar = await cookies();
  jar.set("pp_lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return NextResponse.json({ lang });
}
