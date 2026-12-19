import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

/** Lightweight runtime health probe (reports env presence and MongoDB ping without exposing secrets). */
export async function GET() {
  const hasMongo = Boolean(process.env.MONGODB_URI?.trim());
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasCloudinary = Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim());

  if (!hasMongo) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI environment variable is missing.", env: { hasMongo, hasResend, hasCloudinary } },
      { status: 500 },
    );
  }

  const start = Date.now();
  try {
    await getDb().command({ ping: 1 });
    return NextResponse.json({
      ok: true,
      dbLatencyMs: Date.now() - start,
      env: { hasMongo, hasResend, hasCloudinary },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "MongoDB connection failed.";
    return NextResponse.json(
      { ok: false, error: msg, env: { hasMongo, hasResend, hasCloudinary } },
      { status: 500 },
    );
  }
}
