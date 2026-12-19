import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Collection } from "mongodb";
import { getDbAndEnsureSeed } from "./db";
import { getDb, nextId } from "./mongodb";

const SESSION_COOKIE = "pp_session";
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;
const OTP_WINDOW_MS = 15 * 60 * 1000;
const MAX_OTP_SENDS_PER_WINDOW = 5;

function hash(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/** Numeric-surrogate-id collections (users, sessions, otps). */
function usersCol(mdb: any): Collection<any> {
  return mdb.collection("users") as unknown as Collection<any>;
}
function sessionsCol(mdb: any): Collection<any> {
  return mdb.collection("sessions") as unknown as Collection<any>;
}
function otpsCol(mdb: any): Collection<any> {
  return mdb.collection("otps") as unknown as Collection<any>;
}

export type User = { id: number; email: string; role: string };

export async function checkOtpRateLimit(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const mdb = await getDbAndEnsureSeed();
  const row = await otpsCol(mdb).findOne({ email });
  if (!row) return { ok: true };
  const now = Date.now();
  if (typeof row.last_sent_at === "number" && now - row.last_sent_at < OTP_RESEND_COOLDOWN_MS) {
    const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - row.last_sent_at)) / 1000);
    return { ok: false, error: `Please wait ${waitSec} seconds before requesting another OTP.` };
  }
  if (
    typeof row.window_start === "number" &&
    now - row.window_start < OTP_WINDOW_MS &&
    Number(row.send_count ?? 0) >= MAX_OTP_SENDS_PER_WINDOW
  ) {
    return { ok: false, error: "Too many OTP requests for this email. Please try again after 15 minutes." };
  }
  return { ok: true };
}

export async function createOtp(email: string): Promise<string> {
  const code = String(crypto.randomInt(100000, 1000000));
  const mdb = await getDbAndEnsureSeed();
  const now = Date.now();
  const existing = await otpsCol(mdb).findOne({ email });
  const inWindow = existing && typeof existing.window_start === "number" && now - existing.window_start < OTP_WINDOW_MS;
  const sendCount = inWindow ? Number(existing.send_count ?? 0) + 1 : 1;
  const windowStart = inWindow ? existing.window_start : now;

  await otpsCol(mdb).updateOne(
    { email },
    {
      $set: {
        code_hash: hash(code),
        expires_at: now + OTP_TTL_MS,
        attempts: 0,
        last_sent_at: now,
        window_start: windowStart,
        send_count: sendCount,
      },
    },
    { upsert: true }
  );
  console.info(`[Pharma Parichay] OTP for ${email}: ${code}`);
  return code;
}

export async function verifyOtp(email: string, code: string): Promise<boolean> {
  const mdb = await getDbAndEnsureSeed();
  const row = await otpsCol(mdb).findOne({ email });
  if (!row || row.expires_at < Date.now() || row.attempts >= MAX_OTP_ATTEMPTS) return false;
  const ok = crypto.timingSafeEqual(Buffer.from(row.code_hash), Buffer.from(hash(code.trim())));
  if (!ok) {
    await otpsCol(mdb).updateOne({ email }, { $inc: { attempts: 1 } });
    return false;
  }
  await otpsCol(mdb).deleteOne({ email });
  return true;
}

export async function startSession(email: string, remember: boolean) {
  const mdb = await getDbAndEnsureSeed();
  let user = await usersCol(mdb).findOne({ email });
  if (!user) {
    const id = await nextId("users");
    user = await usersCol(mdb).findOneAndUpdate(
      { _id: id },
      { $set: { email, role: "owner", created_at: new Date().toISOString() } },
      { upsert: true, returnDocument: "after" },
    );
  }
  const token = crypto.randomBytes(32).toString("base64url");
  const days = remember ? 30 : 1;
  const expires = Date.now() + days * 24 * 60 * 60 * 1000;
  await sessionsCol(mdb).insertOne({ token_hash: hash(token), user_id: user._id, email, expires_at: expires });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const mdb = await getDbAndEnsureSeed();
  const session = await sessionsCol(mdb).findOne({ token_hash: hash(token), expires_at: { $gt: Date.now() } });
  if (!session) return null;
  const user = await usersCol(mdb).findOne({ _id: session.user_id });
  if (!user) return null;
  return { id: user._id, email: user.email, role: isAdminEmail(user.email) ? "admin" : "owner" };
}

export function isAdminEmail(email: string): boolean {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  jar.delete(SESSION_COOKIE);
  if (token) {
    // Delete session record in background so logout returns immediately
    void sessionsCol(getDb())
      .deleteOne({ token_hash: hash(token) })
      .catch(() => {});
  }
}
