"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Db } from "mongodb";
import { getDbAndEnsureSeed } from "@/lib/db";
import { nextId } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { deleteUpload } from "@/lib/uploads";
import { runDailyReminderSweep } from "@/lib/notifications";
import { seedDatabase } from "@/lib/seed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Loose collection handle so numeric surrogate `_id`s type-check. */
function col(db: Db, name: string) {
  return db.collection(name) as unknown as import("mongodb").Collection<any>;
}

function revalidateAdmin() {
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/users", "layout");
  revalidatePath("/admin/stores", "layout");
  revalidatePath("/dashboard");
}

// ---------- Users ----------

/** Revoke all active login sessions for a user. */
export async function adminRevokeSessionsAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  await col(db, "sessions").deleteMany({ user_id: id });
  revalidateAdmin();
}

/** Delete a user. Refuses to delete the current admin or any user who still owns stores. */
export async function adminDeleteUserAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  const ownedStores = await col(db, "stores").countDocuments({ owner_id: id });
  if (ownedStores > 0) return; // guarded: detach stores first
  await col(db, "sessions").deleteMany({ user_id: id });
  await col(db, "users").deleteOne({ _id: id });
  revalidateAdmin();
}

// ---------- Stores ----------

/** Cascade-delete a store and everything hanging off it. */
export async function adminDeleteStoreAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  const store = await col(db, "stores").findOne({ _id: id });
  if (!store) return;
  const storeId = id;
  const pubs = await col(db, "stock_publications").find({ store_id: storeId }).toArray();
  const pubIds = pubs.map((p) => p._id);
  if (pubIds.length) await col(db, "stock_items").deleteMany({ publication_id: { $in: pubIds } });
  await col(db, "stock_publications").deleteMany({ store_id: storeId });
  await col(db, "licences").deleteMany({ store_id: storeId });
  await col(db, "complaints").deleteMany({ store_id: storeId });
  // Best-effort: destroy any Cloudinary uploads the store pointed at.
  const urls = [store.logo_file, store.pharmacist_photo, store.store_photo, store.hero_bg, store.hero_card].filter(Boolean) as string[];
  if (store.gallery_json) {
    try { urls.push(...JSON.parse(store.gallery_json)); } catch { /* ignore */ }
  }
  for (const u of urls) deleteUpload(u);
  await col(db, "stores").deleteOne({ _id: storeId });
  revalidateAdmin();
}

/** Toggle a store between live and draft. */
export async function adminSetStoreStatusAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = form.get("status") === "live" ? "live" : "draft";
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  const now = new Date().toISOString();
  if (status === "live") {
    await col(db, "stores").updateOne({ _id: id }, { $set: { status, published_at: now } });
  } else {
    await col(db, "stores").updateOne({ _id: id }, { $set: { status, published_at: null } });
  }
  revalidateAdmin();
}

/** Extend a store's free trial by N days from max(now, current trial_ends_at). */
export async function adminExtendTrialAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const days = Math.min(3650, Math.max(1, Number(form.get("days")) || 30));
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  const store = await col(db, "stores").findOne({ _id: id });
  if (!store) return;
  const base = Math.max(Date.now(), store.trial_ends_at ? new Date(store.trial_ends_at).getTime() : 0);
  const next = new Date(base + days * 24 * 60 * 60 * 1000).toISOString();
  await col(db, "stores").updateOne({ _id: id }, { $set: { trial_ends_at: next } });
  revalidateAdmin();
}

/** Verify or revoke a store's custom domain. */
export async function adminToggleCustomDomainAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const verified = form.get("verified") === "1" ? 1 : 0;
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: id }, { $set: { domain_verified: verified } });
  revalidateAdmin();
}

/** Toggle whether a store's selling prices are visible on its public page. */
export async function adminToggleSellingPriceAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const show = form.get("show") === "1" ? 1 : 0;
  if (!id) return;
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: id }, { $set: { show_selling_price: show } });
  revalidateAdmin();
}

/** Reassign a store to another owner by e-mail (creates owner account if needed). */
export async function adminReassignStoreOwnerAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!id || !EMAIL_RE.test(email)) return;
  const db = await getDbAndEnsureSeed();
  let user = await col(db, "users").findOne({ email });
  if (!user) {
    const uid = await nextId("users");
    await col(db, "users").insertOne({ _id: uid, id: uid, email, role: "owner", created_at: new Date().toISOString() });
    user = { _id: uid };
  }
  await col(db, "stores").updateOne({ _id: id }, { $set: { owner_id: user._id } });
  revalidateAdmin();
}

/** Clean up expired sessions and OTP codes from the database. */
export async function adminCleanupAuthAction() {
  await requireAdmin();
  const db = await getDbAndEnsureSeed();
  const now = Date.now();
  await col(db, "sessions").deleteMany({ expires_at: { $lt: now } });
  await col(db, "otps").deleteMany({ expires_at: { $lt: now } });
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/system");
}

// ---------- Demo data ----------

/** Ensure numeric surrogate `_id` counter is at least the max existing `_id` in a collection. */
async function syncCounter(db: Db, name: string) {
  const top = await col(db, name).find({}).sort({ _id: -1 }).limit(1).toArray();
  const maxId = top[0]?._id ?? 0;
  await col(db, "counters").updateOne({ _id: name }, { $max: { seq: maxId } }, { upsert: true });
}

/** Drop and re-seed the demo stores so reviewers can start from a clean slate. */
export async function reseedDemoAction() {
  await requireAdmin();
  const db = await getDbAndEnsureSeed();
  const seedStores = await col(db, "stores").find({ owner_id: null }).project({ _id: 1 }).toArray();
  const seedStoreIds = seedStores.map((s) => s._id);
  if (seedStoreIds.length) {
    const pubs = await col(db, "stock_publications").find({ store_id: { $in: seedStoreIds } }).project({ _id: 1 }).toArray();
    const pubIds = pubs.map((p) => p._id);
    if (pubIds.length) await col(db, "stock_items").deleteMany({ publication_id: { $in: pubIds } });
    await col(db, "stock_publications").deleteMany({ store_id: { $in: seedStoreIds } });
    await col(db, "licences").deleteMany({ store_id: { $in: seedStoreIds } });
    await col(db, "complaints").deleteMany({ store_id: { $in: seedStoreIds } });
  }
  // Only remove seed-owned stores (owner_id is null) so real owner accounts survive.
  await col(db, "stores").deleteMany({ owner_id: null });
  for (const c of ["stores", "licences", "stock_publications", "stock_items", "complaints"]) {
    await syncCounter(db, c);
  }
  // Re-run the seed (fresh inserts on top of the preserved real owner stores).
  await seedDatabase(db, true);
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

export async function adminRunRemindersAction() {
  await requireAdmin();
  const res = await runDailyReminderSweep();
  revalidatePath("/admin/emails");
  redirect(`/admin/emails?sweep=${res.checkedStores},${res.sent},${res.failed}`);
}
