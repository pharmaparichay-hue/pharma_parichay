import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Lang } from "@/lib/i18n";

function parseLang(v: unknown, fallback: Lang = "en"): Lang {
  return v === "en" || v === "hi" || v === "mr" ? v : fallback;
}

export async function GET() {
  const jar = await cookies();
  const lang = parseLang(jar.get("pp_lang")?.value, "hi");
  return NextResponse.json({ lang });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const lang = parseLang(body.lang, "hi");
  const jar = await cookies();
  jar.set("pp_lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return NextResponse.json({ lang });
}
