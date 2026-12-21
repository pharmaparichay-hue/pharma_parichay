import "server-only";
import { getDbAndEnsureSeed } from "./db";
import type { Db, Collection } from "mongodb";

/** Loose collection handle so numeric surrogate `_id`s type-check. */
function col(db: Db, name: string): Collection<any> {
  return db.collection(name) as unknown as Collection<any>;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const iso = (d: Date) => d.toISOString();

export type SuperStats = {
  users: number;
  owners: number;
  admins: number;
  activeSessions: number;
  stores: number;
  liveStores: number;
  draftStores: number;
  publishedThisWeek: number;
  newStores7d: number;
  newStores30d: number;
  newUsers7d: number;
  openComplaints: number;
  resolvedComplaints: number;
  pendingVerification: number;
  expiringLicences: number;
  growth: Array<{ label: string; value: number }>;
  compliancePct: number;
};

export async function superStats(): Promise<SuperStats> {
  const db = await getDbAndEnsureSeed();
  const usersCol = col(db, "users");
  const storesCol = col(db, "stores");
  const sessionsCol = col(db, "sessions");
  const pubsCol = col(db, "stock_publications");
  const complaintsCol = col(db, "complaints");

  const now = Date.now();
  const weekAgo = new Date(now - 7 * DAY_MS).toISOString();
  const monthAgo = new Date(now - 30 * DAY_MS).toISOString();

  const [
    users, owners, admins, activeSessions,
    stores, liveStores, draftStores,
    openComplaints, resolvedComplaints,
  ] = await Promise.all([
    usersCol.countDocuments({}),
    usersCol.countDocuments({ role: "owner" }),
    usersCol.countDocuments({ role: "admin" }),
    sessionsCol.countDocuments({ expires_at: { $gt: now } }),
    storesCol.countDocuments({}),
    storesCol.countDocuments({ status: "live" }),
    storesCol.countDocuments({ status: "draft" }),
    complaintsCol.countDocuments({ status: "open" }),
    complaintsCol.countDocuments({ status: "resolved" }),
  ]);

  const [newStores7d, newStores30d, newUsers7d, recentPubStoreIds, pendingVerification, expiringLicences] = await Promise.all([
    storesCol.countDocuments({ published_at: { $gte: weekAgo } }),
    storesCol.countDocuments({ published_at: { $gte: monthAgo } }),
    usersCol.countDocuments({ created_at: { $gte: weekAgo } }),
    pubsCol.distinct("store_id", { published_at: { $gte: weekAgo } }),
    storesCol.countDocuments({ status: "live", licence_verified: 0 }),
    storesCol.countDocuments({
      status: "live",
      licence_valid_until: { $lte: new Date(now + 60 * DAY_MS).toISOString().split("T")[0], $gt: "0000-00-00" },
    }),
  ]);

  const publishedThisWeek = recentPubStoreIds.length
    ? await storesCol.countDocuments({ _id: { $in: recentPubStoreIds }, status: "live" })
    : 0;
  const compliancePct = liveStores ? Math.min(100, Math.round((publishedThisWeek / liveStores) * 100)) : 0;

  // 14-day new-store growth (stores that went live per day).
  const growth: Array<{ label: string; value: number }> = [];
  const liveDocs = await storesCol.find({ status: "live" }).project({ published_at: 1 }).toArray();
  const byDay = new Map<string, number>();
  for (const d of liveDocs) {
    if (!d.published_at) continue;
    const day = d.published_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(now - i * DAY_MS);
    const key = dt.toISOString().slice(0, 10);
    growth.push({
      label: dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      value: byDay.get(key) ?? 0,
    });
  }

  return {
    users, owners, admins, activeSessions,
    stores, liveStores, draftStores,
    publishedThisWeek, newStores7d, newStores30d, newUsers7d,
    openComplaints, resolvedComplaints,
    pendingVerification, expiringLicences,
    growth, compliancePct,
  };
}

export type SuperUser = {
  id: number;
  email: string;
  role: string;
  isAgent: boolean;
  agentCode?: string;
  created_at: string;
  activeSessions: number;
  stores: number;
  liveStores: number;
  storeNames: string[];
};

export async function superUsers(q?: string): Promise<SuperUser[]> {
  const db = await getDbAndEnsureSeed();
  const usersCol = col(db, "users");
  const sessionsCol = col(db, "sessions");
  const storesCol = col(db, "stores");
  const agentsCol = col(db, "agents");

  const where: any = {};
  if (q) where.email = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const [users, agents] = await Promise.all([
    usersCol.find(where).sort({ created_at: -1 }).limit(500).toArray(),
    agentsCol.find({}).project({ user_id: 1, code: 1 }).toArray(),
  ]);
  const agentMap = new Map<number, string>(agents.map((a: any) => [Number(a.user_id), String(a.code ?? "")]));

  return Promise.all(users.map(async (u: any) => {
    const [activeSessions, stores] = await Promise.all([
      sessionsCol.countDocuments({ user_id: u._id, expires_at: { $gt: Date.now() } }),
      storesCol.find({ owner_id: u._id }).toArray(),
    ]);
    const storeNames = stores.map((s: any) => s.name).filter(Boolean);
    const agentCode = agentMap.get(Number(u._id));
    return {
      id: u._id,
      email: u.email,
      role: u.role ?? "owner",
      isAgent: Boolean(agentCode),
      agentCode,
      created_at: u.created_at ?? "",
      activeSessions,
      stores: stores.length,
      liveStores: stores.filter((s: any) => s.status === "live").length,
      storeNames,
    };
  }));
}

export type ActivityRow = {
  id: string;
  type: "store_live" | "complaint" | "signup" | "publication";
  text: string;
  at: string;
};

export async function superActivity(limit = 30): Promise<ActivityRow[]> {
  const db = await getDbAndEnsureSeed();
  const out: ActivityRow[] = [];

  const live = await col(db, "stores").find({ status: "live" }).sort({ published_at: -1 }).limit(limit).toArray();
  for (const s of live) out.push({ id: `s${s._id}`, type: "store_live", text: `${s.name} went live`, at: s.published_at ?? s.created_at });

  const complaints = await col(db, "complaints").find({}).sort({ created_at: -1 }).limit(limit).toArray();
  for (const c of complaints) out.push({ id: `c${c._id}`, type: "complaint", text: `${c.kind ?? "Complaint"} from ${c.name} (${c.district ?? c.store_id})`, at: c.created_at });

  const signups = await col(db, "users").find({ role: "owner" }).sort({ created_at: -1 }).limit(limit).toArray();
  for (const u of signups) out.push({ id: `u${u._id}`, type: "signup", text: `${u.email} signed up`, at: u.created_at });

  return out.filter((r) => r.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export type SystemHealth = {
  dbConnected: boolean;
  dbLatencyMs: number | null;
  collectionCounts: Record<string, number>;
  seeded: boolean;
  now: string;
};

export async function systemHealth(): Promise<SystemHealth> {
  const t0 = Date.now();
  try {
    const db = await getDbAndEnsureSeed();
    const collections = ["users", "stores", "licences", "stock_publications", "stock_items", "complaints", "sessions", "otps", "counters"];
    const collectionCounts = Object.fromEntries(await Promise.all(
      collections.map(async (c) => [c, (await (db.collection(c) as unknown as Collection<any>).countDocuments({}))]),
    ));
    return {
      dbConnected: true,
      dbLatencyMs: Date.now() - t0,
      collectionCounts,
      seeded: (collectionCounts.stores ?? 0) > 0,
      now: iso(new Date()),
    };
  } catch {
    return { dbConnected: false, dbLatencyMs: null, collectionCounts: {}, seeded: false, now: iso(new Date()) };
  }
}

/** Full store document + licence count + owner email, for the manage page. */
export type ManageStore = {
  id: number;
  name: string;
  slug: string;
  type: string;
  status: "live" | "draft";
  district: string;
  state: string;
  pincode: string;
  phone: string;
  licence_verified: number;
  licence_valid_until: string;
  published_at: string | null;
  last_published: string | null;
  owner_email: string | null;
  owner_name: string | null;
  owner_mobile: string | null;
  created_at: string;
};

export async function manageStores(q?: string, status?: string): Promise<ManageStore[]> {
  const db = await getDbAndEnsureSeed();
  const storesCol = col(db, "stores");
  const usersCol = col(db, "users");
  const pubsCol = col(db, "stock_publications");

  const where: any = {};
  if (status === "live" || status === "draft") where.status = status;
  if (q) {
    where.$or = [
      { name: { $regex: q, $options: "i" } },
      { slug: { $regex: q, $options: "i" } },
      { district: { $regex: q, $options: "i" } },
      { owner_email: { $regex: q, $options: "i" } },
    ];
  }
  const docs = await storesCol.find(where).sort({ created_at: -1 }).limit(400).toArray();

  return Promise.all(docs.map(async (s: any) => {
    const user = s.owner_id ? await usersCol.findOne({ _id: s.owner_id }) : null;
    const pub = await pubsCol.find({ store_id: s._id }).sort({ published_at: -1, _id: -1 }).limit(1).next();
    return {
      id: s._id,
      name: s.name,
      slug: s.slug,
      type: s.type,
      status: s.status,
      district: s.district,
      state: s.state,
      pincode: s.pincode,
      phone: s.phone,
      licence_verified: s.licence_verified ?? 0,
      licence_valid_until: s.licence_valid_until ?? "",
      published_at: s.published_at ?? null,
      last_published: pub?.published_at ?? null,
      owner_email: user?.email ?? s.owner_email ?? null,
      owner_name: s.owner_name ?? user?.name ?? null,
      owner_mobile: s.owner_mobile ?? null,
      created_at: s.created_at ?? "",
    };
  }));
}
