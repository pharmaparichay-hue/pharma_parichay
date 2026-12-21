import "server-only";
import { getDbAndEnsureSeed } from "./db";
import type { StoreListItem } from "./stores";

export async function adminOverview() {
  const mdb = await getDbAndEnsureSeed();
  const storesCol = mdb.collection("stores");
  const pubsCol = mdb.collection("stock_publications");
  const complaintsCol = mdb.collection("complaints");

  const now = Date.now();
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
  const [stores, drafts, allLive] = await Promise.all([
    storesCol.countDocuments({ status: "live" }),
    storesCol.countDocuments({ status: "draft" }),
    storesCol.find({ status: "live" }).toArray(),
  ]);

  const storeIds = allLive.map((s: any) => Number(s._id));
  const latestPubs = storeIds.length
    ? await pubsCol
        .aggregate([
          { $match: { store_id: { $in: storeIds } } },
          { $sort: { published_at: -1, _id: -1 } },
          { $group: { _id: "$store_id", published_at: { $first: "$published_at" } } },
        ])
        .toArray()
    : [];
  const pubMap = new Map(latestPubs.map((p: any) => [Number(p._id), p.published_at]));
  const storesWithPub = allLive.map((s: any) => ({ ...s, last_published: pubMap.get(Number(s._id)) ?? null }));

  const fresh = storesWithPub.filter((s: any) => s.last_published && s.last_published >= weekAgo).length;
  const neverPublished = storesWithPub.filter((s: any) => !s.last_published).length;
  const pendingVerification = storesWithPub.filter((s: any) => s.licence_verified !== 1).length;
  const expiringLicences = storesWithPub.filter((s: any) => s.licence_valid_until && s.licence_valid_until <= new Date(now + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]).length;

  const openComplaints = await complaintsCol.countDocuments({ status: "open" });
  const departmentComplaints = await complaintsCol.countDocuments({ status: "open", to_department: 1 });
  const newStoresThisWeek = storesWithPub.filter((s: any) => s.published_at && s.published_at >= weekAgo).length;

  return {
    stores, drafts, fresh, neverPublished, pendingVerification,
    expiringLicences, openComplaints, departmentComplaints, newStoresThisWeek,
  };
}

export type DistrictRow = { state: string; district: string; label: string; total: number; fresh: number; verified: number };

export async function districtCompliance(): Promise<DistrictRow[]> {
  const mdb = await getDbAndEnsureSeed();
  const storesCol = mdb.collection("stores");
  const pubsCol = mdb.collection("stock_publications");

  const allLive = await storesCol.find({ status: "live" }).toArray();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const storeIds = allLive.map((s: any) => Number(s._id));
  const latestPubs = storeIds.length
    ? await pubsCol
        .aggregate([
          { $match: { store_id: { $in: storeIds } } },
          { $sort: { published_at: -1, _id: -1 } },
          { $group: { _id: "$store_id", published_at: { $first: "$published_at" } } },
        ])
        .toArray()
    : [];
  const pubMap = new Map(latestPubs.map((p: any) => [Number(p._id), p.published_at]));
  const enriched = allLive.map((s: any) => ({ ...s, last_published: pubMap.get(Number(s._id)) ?? null }));

  const map = new Map<string, { state: string; district: string; label: string; total: number; fresh: number; verified: number }>();
  for (const s of enriched) {
    const key = `${s.state}|${s.district}`;
    const existing = map.get(key);
    if (existing) {
      existing.total++;
      if (s.last_published && s.last_published >= weekAgo) existing.fresh++;
      if (s.licence_verified) existing.verified++;
    } else {
      map.set(key, {
        state: s.state, district: s.district.toLowerCase(), label: s.district,
        total: 1, fresh: s.last_published && s.last_published >= weekAgo ? 1 : 0, verified: s.licence_verified ? 1 : 0,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const pa = Math.round((a.fresh / a.total) * 100);
    const pb = Math.round((b.fresh / b.total) * 100);
    return pa - pb || a.district.localeCompare(b.district);
  });
}

export type AdminStoreFilter = "all" | "pending" | "overdue" | "expiring" | "draft";

export type AdminStorePaymentSummary = {
  total_amount: number;
  plan_type: string;
  razorpay_payment_id: string | null;
  paid_at: string | null;
  mode: string;
};

export type AdminStoreItem = StoreListItem & {
  owner_email: string | null;
  licence_expiring: number;
  paid_total: number;
  payment_count: number;
  latest_payment: AdminStorePaymentSummary | null;
};

export async function adminStores(filter: AdminStoreFilter, q?: string): Promise<AdminStoreItem[]> {
  const mdb = await getDbAndEnsureSeed();
  const storesCol = mdb.collection("stores");
  const usersCol = mdb.collection("users");
  const pubsCol = mdb.collection("stock_publications");
  const paymentsCol = mdb.collection("payments");

  const where: any = {};
  if (filter === "draft") where.status = "draft";
  else if (filter !== "all") where.status = "live";
  if (filter === "pending") where.licence_verified = { $ne: 1 };
  if (filter === "expiring") {
    where.licence_valid_until = { $lte: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] };
  }

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const all = await storesCol.find(where).sort({ created_at: -1 }).limit(300).toArray();

  const results = await Promise.all(all.map(async (s: any) => {
    const pub = await pubsCol.find({ store_id: s._id }).sort({ published_at: -1, _id: -1 }).limit(1).next();
    const last_published = pub?.published_at ?? null;
    const item_count = pub?.item_count ?? null;
    const user = s.owner_id ? await usersCol.findOne({ _id: s.owner_id }) : null;
    const paidPayments = await paymentsCol
      .find({ store_id: s._id, status: "paid" })
      .sort({ paid_at: -1, _id: -1 })
      .toArray();
    const paid_total = paidPayments.reduce((sum: number, p: any) => sum + (Number(p.total_amount) || 0), 0);
    const latest = paidPayments[0];
    const latest_payment: AdminStorePaymentSummary | null = latest
      ? {
          total_amount: Number(latest.total_amount) || 0,
          plan_type: String(latest.plan_type ?? ""),
          razorpay_payment_id: latest.razorpay_payment_id ? String(latest.razorpay_payment_id) : null,
          paid_at: latest.paid_at ? String(latest.paid_at) : (latest.created_at ? String(latest.created_at) : null),
          mode: String(latest.mode ?? "razorpay"),
        }
      : null;
    const licence_expiring = s.licence_valid_until ? (s.licence_valid_until <= new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] ? 1 : 0) : 0;

    let match = true;
    if (q) {
      const ql = q.toLowerCase();
      const hay = [
        s.name, s.slug, s.firm_name, s.district, s.state,
        s.licence_20, s.licence_21, s.licence_number,
        s.owner_name, s.phone, user?.email,
      ].filter(Boolean).join(" ").toLowerCase();
      match = hay.includes(ql);
    }
    if (filter === "pending" && s.licence_verified === 1) match = false;
    if (filter === "overdue" && last_published && last_published >= weekAgo) match = false;

    if (!match) return null;
    return {
      ...s, id: s._id, last_published, item_count,
      owner_email: user?.email ?? null,
      licence_expiring,
      paid_total,
      payment_count: paidPayments.length,
      latest_payment,
    };
  }));

  return results.filter(Boolean) as AdminStoreItem[];
}

export type AdminComplaint = {
  id: number; name: string; phone: string; kind: string; message: string; to_department: number;
  status: string; created_at: string; resolved_at: string | null; store_name: string; slug: string; district: string;
};

export async function adminComplaints(filter: "open" | "department" | "resolved" | "all"): Promise<AdminComplaint[]> {
  const mdb = await getDbAndEnsureSeed();
  const complaintsCol = mdb.collection("complaints");
  const storesCol = mdb.collection("stores");

  const where: any = {};
  if (filter === "open") where.status = "open";
  else if (filter === "department") { where.status = "open"; where.to_department = 1; }
  else if (filter === "resolved") where.status = "resolved";

  const rows = await complaintsCol.find(where).sort({ created_at: -1 }).limit(300).toArray();

  return Promise.all(rows.map(async (c: any) => {
    const store = (await storesCol.findOne({ _id: c.store_id })) as any;
    return {
      id: c._id, name: c.name, phone: c.phone, kind: c.kind, message: c.message,
      to_department: c.to_department, status: c.status, created_at: c.created_at,
      resolved_at: c.resolved_at ?? null, store_name: store?.name ?? "—", slug: store?.slug ?? "", district: store?.district ?? "",
    };
  }));
}
