import { NextResponse } from "next/server";
import { searchMedicineCatalog } from "@/lib/default-medicines";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const suggestions = searchMedicineCatalog(q, 12);
  return NextResponse.json({ suggestions });
}
