"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { Db } from "mongodb";
import { getDbAndEnsureSeed } from "@/lib/db";
import { nextId } from "@/lib/mongodb";
import { checkOtpRateLimit, createOtp, endSession, isAdminEmail, requireAdmin, requireUser, startSession, verifyOtp } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";
import { sendStoreVerifiedEmail } from "@/lib/notifications";
import { parseStockFile, STOCK_FIELDS, type ColumnMap, type ParsedStockRow } from "@/lib/stock-file";
import { parseStockColOrder, STOCK_DISPLAY_COLUMNS, type VisibleStockCols } from "@/lib/stock-fields";
import { getStoreByOwner, getStoreBySlug } from "@/lib/stores";

export type FormState = {
  error?: string; ok?: string; warn?: string; step?: "code"; email?: string; devCode?: string;
  headers?: string[]; usedMap?: ColumnMap;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

/** Loose collection handle so numeric surrogate ids type-check. */
function col(db: Db, name: string) {
  return db.collection(name) as unknown as import("mongodb").Collection<any>;
}

function field(form: FormData, key: string, max = 200): string {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

// ---------- Login ----------

export async function sendOtpAction(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid e-mail address." };
  const limit = await checkOtpRateLimit(email);
  if (!limit.ok) return { error: limit.error };
  const code = await createOtp(email);

  // Keep OTP local in development without calling Resend so test store/agent accounts work offline.
  if (process.env.NODE_ENV !== "production") {
    return {
      step: "code",
      email,
      ok: `Local mode: OTP for ${email} generated locally (Resend skipped).`,
      devCode: code,
    };
  }

  const delivery = await sendOtpEmail(email, code);

  if (delivery.ok) {
    return {
      step: "code",
      email,
      ok: `We sent a 6-digit OTP to ${email}. Check your inbox (and spam folder).`,
    };
  }

  return { error: "Could not send OTP email right now. Please try again in a moment." };
}

export async function verifyOtpAction(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, "email").toLowerCase();
  const code = field(form, "code", 6);
  const next = field(form, "next", 120);
  if (!await verifyOtp(email, code)) {
    return { step: "code", email, error: "That code is wrong or has expired. Check it, or ask for a new one." };
  }
  await startSession(email, form.get("remember") === "on");
  if (next.includes("ref=")) {
    const refMatch = next.match(/[?&]ref=([A-Za-z0-9_-]+)/);
    if (refMatch?.[1]) {
      const jar = await cookies();
      jar.set("pp_ref", refMatch[1].toUpperCase(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 86400 });
    }
  }
  if (isAdminEmail(email)) redirect("/admin");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  redirect(safeNext);
}

export async function logoutAction() {
  await endSession();
  return { ok: true };
}

// ---------- Store registration ----------

async function publishStock(db: Db, storeId: number, rows: ParsedStockRow[]) {
  // Delete previous stock items and old publications first so no stale data remains in DB.
  await Promise.all([
    col(db, "stock_items").deleteMany({ store_id: storeId }),
    col(db, "stock_publications").deleteMany({ store_id: storeId }),
  ]);

  if (rows.length === 0) return;

  const pubResult = await col(db, "stock_publications").insertOne({
    store_id: storeId,
    published_at: new Date().toISOString(),
    item_count: rows.length,
  });
  const pubId = pubResult.insertedId;
  const items = rows.map((r) => ({
    publication_id: pubId,
    store_id: storeId,
    medicine: r.medicine,
    form: r.form ?? null,
    strength: r.strength ?? null,
    pack: r.pack ?? null,
    generic_name: r.generic_name ?? null,
    manufacturer: r.manufacturer ?? null,
    batch: r.batch ?? null,
    expiry: r.expiry ?? null,
    mrp: r.mrp ?? null,
    ptr: r.ptr ?? null,
    price: r.price ?? null,
    quantity: r.quantity ?? null,
  }));
  await col(db, "stock_items").insertMany(items);
}

export async function uploadStockAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) redirect("/dashboard/setup");
  const file = form.get("stock");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose your stock file first." };
  if (file.size > 8 * 1024 * 1024) return { error: "The file is larger than 8 MB." };
  const picked: ColumnMap = {};
  for (const f of STOCK_FIELDS) {
    const v = field(form, `map_${f.key}`, 120);
    if (v) picked[f.key] = v;
  }
  let saved: ColumnMap | undefined;
  try { saved = store.column_map ? (JSON.parse(store.column_map) as ColumnMap) : undefined; } catch { saved = undefined; }
  const usePicked = !!picked.medicine;
  const parsed = await parseStockFile(file, usePicked ? picked : saved);
  if (!parsed.ok) return { error: parsed.error, headers: parsed.headers };
  const db = await getDbAndEnsureSeed();
  if (usePicked) {
    await col(db, "stores").updateOne({ _id: store.id }, { $set: { column_map: JSON.stringify(picked) } });
  }
  await publishStock(db, store.id, parsed.rows);
  revalidatePath("/dashboard");
  revalidatePath(`/s/${store.slug}`);
  const rep = parsed.report;
  const notes = [
    rep.expired && `${rep.expired} expired batches left out`,
    rep.totals && `${rep.totals} total rows left out`,
    rep.empty && `${rep.empty} empty rows skipped`,
    rep.negative && `${rep.negative} negative quantities set to 0`,
    rep.priceAboveMrp && `${rep.priceAboveMrp} prices above MRP lowered to MRP`,
    rep.noPrice && `${rep.noPrice} medicines have no price`,
    rep.badExpiry && `${rep.badExpiry} expiry dates could not be read`,
  ].filter(Boolean);
  return {
    ok: `Published ${parsed.rows.length} medicines.${notes.length ? ` ${notes.join("; ")}.` : ""}`,
    headers: parsed.headers,
    usedMap: parsed.usedMap,
  };
}

export async function republishAction() {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) redirect("/dashboard/setup");
  const db = await getDbAndEnsureSeed();
  const pub = await col(db, "stock_publications")
    .find({ store_id: store.id })
    .sort({ published_at: -1, _id: -1 })
    .limit(1)
    .next();
  if (!pub) return;
  const items = await col(db, "stock_items")
    .find({ publication_id: pub._id })
    .sort({ medicine: 1, expiry: 1 })
    .toArray();
  const rows: ParsedStockRow[] = items.map((i: any) => ({
    medicine: i.medicine, form: i.form ?? null, strength: i.strength ?? null, pack: i.pack ?? null, generic_name: i.generic_name, manufacturer: i.manufacturer,
    batch: i.batch, expiry: i.expiry, mrp: i.mrp, ptr: i.ptr, price: i.price, quantity: i.quantity,
  }));
  await publishStock(db, store.id, rows);
  revalidatePath("/dashboard");
  revalidatePath(`/s/${store.slug}`);
}

export async function saveQuickStockAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) redirect("/dashboard/setup");

  const raw = form.get("items");
  if (typeof raw !== "string" || !raw.trim()) {
    return { error: "No stock items to save." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { error: "Invalid stock data submitted." };
  }
  if (!Array.isArray(parsed)) {
    return { error: "Invalid medicine list." };
  }

  const cleanNum = (v: unknown): number | null => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
  };
  const cleanQty = (v: unknown): number => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  };

  const rows: ParsedStockRow[] = [];
  for (const item of parsed.slice(0, 5000)) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const medicine = String(rec.medicine ?? "").trim().slice(0, 140);
    if (!medicine) continue;
    const mrp = cleanNum(rec.mrp);
    let price = cleanNum(rec.price);
    if (mrp !== null && price !== null && price > mrp) price = mrp;
    rows.push({
      medicine,
      form: String(rec.form ?? "").trim().slice(0, 40) || null,
      strength: String(rec.strength ?? "").trim().slice(0, 40) || null,
      pack: String(rec.pack ?? "").trim().slice(0, 40) || null,
      generic_name: String(rec.generic_name ?? "").trim().slice(0, 140) || null,
      manufacturer: String(rec.manufacturer ?? "").trim().slice(0, 100) || null,
      batch: String(rec.batch ?? "").trim().slice(0, 120) || null,
      expiry: String(rec.expiry ?? "").trim().slice(0, 20) || null,
      mrp,
      ptr: cleanNum(rec.ptr),
      price,
      quantity: cleanQty(rec.quantity),
    });
  }

  const db = await getDbAndEnsureSeed();
  await publishStock(db, store.id, rows);
  revalidatePath("/dashboard");
  revalidatePath(`/s/${store.slug}`);
  return {
    ok: rows.length === 0
      ? "All medicines removed from your store website."
      : `${rows.length} medicines saved & published live.`,
  };
}

// ---------- Public forms ----------

export async function complaintAction(_: FormState, form: FormData): Promise<FormState> {
  const slug = field(form, "slug");
  const store = await getStoreBySlug(slug);
  if (!store) return { error: "Store not found." };
  const name = field(form, "name", 80);
  const phone = field(form, "phone", 10);
  const kind = field(form, "kind", 40) || "Feedback";
  const message = field(form, "message", 1000);
  if (!name || !message) return { error: "Please write your name and your message." };
  if (!PHONE_RE.test(phone)) return { error: "Enter a 10-digit mobile number so the store can reply." };
  const db = await getDbAndEnsureSeed();
  const id = await nextId("complaints");
  await col(db, "complaints").insertOne({
    _id: id,
    id,
    store_id: store.id,
    name, phone, kind, message,
    to_department: form.get("to_department") === "on" ? 1 : 0,
    status: "open",
    created_at: new Date().toISOString(),
  });
  return { ok: "Thank you. Your message has reached the store." };
}

// ---------- Owner: complaints ----------

export async function ownerResolveComplaintAction(form: FormData) {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) return;
  const id = Number(form.get("id"));
  const status = form.get("status") === "open" ? "open" : "resolved";
  const db = await getDbAndEnsureSeed();
  await col(db, "complaints").updateOne(
    { _id: id, store_id: store.id },
    { $set: { status, resolved_at: status === "resolved" ? new Date().toISOString() : null } }
  );
  revalidatePath("/dashboard");
}

export async function updateStockDisplayAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) return { error: "Store not found." };

  const cols = {} as VisibleStockCols;
  for (const colDef of STOCK_DISPLAY_COLUMNS) {
    cols[colDef.key] = form.get(`col_${colDef.key}`) === "on";
  }
  const rawOrder = form.get("col_order");
  const order = parseStockColOrder(typeof rawOrder === "string" ? rawOrder : null);

  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne(
    { _id: store.id },
    {
      $set: {
        visible_stock_cols: JSON.stringify(cols),
        stock_col_order: JSON.stringify(order),
        show_selling_price: cols.price ? 1 : 0,
      },
    },
  );
  revalidatePath("/dashboard");
  revalidatePath(`/s/${store.slug}`);
  return { ok: "Website medicine display settings saved!" };
}

// ---------- Admin ----------

export async function adminVerifyStoreAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const verified = form.get("verified") === "1" ? 1 : 0;
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne(
    { _id: id },
    { $set: { licence_verified: verified, verified_at: verified === 1 ? new Date().toISOString() : null } }
  );
  if (verified === 1) {
    const store = await col(db, "stores").findOne({ _id: id });
    const owner = store?.owner_id ? await col(db, "users").findOne({ _id: store.owner_id }) : null;
    if (store && owner?.email) {
      await sendStoreVerifiedEmail(
        {
          id,
          name: String(store.name ?? "Your Store"),
          slug: String(store.slug ?? ""),
          custom_domain: store.custom_domain ? String(store.custom_domain) : null,
          domain_verified: Number(store.domain_verified ?? 0),
        },
        String(owner.email),
      );
    }
  }
  revalidatePath("/admin", "layout");
}

export async function adminComplaintStatusAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = form.get("status") === "open" ? "open" : "resolved";
  const db = await getDbAndEnsureSeed();
  await col(db, "complaints").updateOne(
    { _id: id },
    { $set: { status, resolved_at: status === "resolved" ? new Date().toISOString() : null } }
  );
  revalidatePath("/admin", "layout");
}
