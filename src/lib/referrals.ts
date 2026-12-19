import "server-only";
import crypto from "crypto";
import type { Collection, Db } from "mongodb";
import { getDbAndEnsureSeed } from "./db";
import { nextId } from "./mongodb";

type Doc = { _id: number } & Record<string, unknown>;

function col(db: Db, name: string): Collection<Doc> {
  return db.collection<Doc>(name);
}

export type AgentProfile = {
  id: number;
  user_id: number;
  name: string;
  phone: string;
  city: string;
  upi_id: string;
  code: string;
  created_at: string;
};

export type ReferralStatus = "joined" | "licence_verified" | "plan_paid" | "paid" | "rejected";
export type ReferralPlanType = "half_yearly" | "yearly" | null;

export type ReferralRow = {
  id: number;
  agent_id: number;
  agent_code: string;
  store_id: number;
  store_name: string;
  store_slug: string;
  district: string;
  plan_type: ReferralPlanType;
  commission: number;
  status: ReferralStatus;
  utr: string | null;
  paid_at: string | null;
  created_at: string;
};

export type AdminReferralRow = ReferralRow & {
  agent_name: string;
  agent_phone: string;
  agent_upi: string;
  licence_verified: number;
};

function generateAgentCode(name: string): string {
  const prefix = name
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 4)
    .padEnd(2, "P");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `AG-${prefix}${rand}`;
}

export async function getAgentByUser(userId: number): Promise<AgentProfile | null> {
  const db = await getDbAndEnsureSeed();
  const doc = await col(db, "agents").findOne({ user_id: userId });
  if (!doc) return null;
  return { ...(doc as unknown as AgentProfile), id: doc._id };
}

export async function getAgentByCode(code: string): Promise<AgentProfile | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const db = await getDbAndEnsureSeed();
  const doc = await col(db, "agents").findOne({ code: normalized });
  if (!doc) return null;
  return { ...(doc as unknown as AgentProfile), id: doc._id };
}

export async function upsertAgentProfile(
  userId: number,
  input: { name: string; phone: string; city: string; upiId: string },
): Promise<AgentProfile> {
  const db = await getDbAndEnsureSeed();
  const existing = await col(db, "agents").findOne({ user_id: userId });
  if (existing) {
    await col(db, "agents").updateOne(
      { _id: existing._id },
      {
        $set: {
          name: input.name,
          phone: input.phone,
          city: input.city,
          upi_id: input.upiId,
        },
      },
    );
    return { ...(existing as unknown as AgentProfile), ...input, upi_id: input.upiId, id: existing._id };
  }

  let code = generateAgentCode(input.name);
  for (let i = 0; i < 5; i++) {
    const clash = await col(db, "agents").findOne({ code });
    if (!clash) break;
    code = generateAgentCode(input.name);
  }

  const id = await nextId("agents");
  const doc = {
    _id: id,
    id,
    user_id: userId,
    name: input.name,
    phone: input.phone,
    city: input.city,
    upi_id: input.upiId,
    code,
    created_at: new Date().toISOString(),
  };
  await col(db, "agents").insertOne(doc);
  return doc;
}

export async function getStoreReferral(storeId: number): Promise<ReferralRow | null> {
  const db = await getDbAndEnsureSeed();
  const ref = await col(db, "referrals").findOne({ store_id: storeId });
  if (!ref) return null;
  const store = await col(db, "stores").findOne({ _id: storeId });
  return {
    id: ref._id,
    agent_id: Number(ref.agent_id),
    agent_code: String(ref.agent_code ?? ""),
    store_id: Number(ref.store_id),
    store_name: String(store?.name ?? ref.store_name ?? "Store"),
    store_slug: String(store?.slug ?? ""),
    district: String(store?.district ?? ref.district ?? ""),
    plan_type: (ref.plan_type as ReferralPlanType) ?? null,
    commission: Number(ref.commission ?? 0),
    status: (ref.status as ReferralStatus) ?? "joined",
    utr: (ref.utr as string | null) ?? null,
    paid_at: (ref.paid_at as string | null) ?? null,
    created_at: String(ref.created_at ?? ""),
  };
}

export async function linkStoreToAgentCode(
  storeId: number,
  ownerUserId: number,
  rawCode: string,
): Promise<{ ok?: string; error?: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { error: "Enter a valid agent referral code." };

  const agent = await getAgentByCode(code);
  if (!agent) return { error: "Agent referral code not found. Check and try again." };
  if (agent.user_id === ownerUserId) return { error: "You cannot use your own agent referral code." };

  const db = await getDbAndEnsureSeed();
  const existing = await col(db, "referrals").findOne({ store_id: storeId });
  if (existing) return { error: "This store is already linked to a referral code." };

  const store = await col(db, "stores").findOne({ _id: storeId });
  if (!store) return { error: "Store not found." };

  const id = await nextId("referrals");
  const status: ReferralStatus = store.licence_verified === 1 ? "licence_verified" : "joined";
  await col(db, "referrals").insertOne({
    _id: id,
    id,
    agent_id: agent.id,
    agent_code: agent.code,
    store_id: storeId,
    store_name: store.name,
    district: store.district ?? "",
    plan_type: null,
    commission: 0,
    status,
    utr: null,
    paid_at: null,
    created_at: new Date().toISOString(),
  });

  return { ok: `Linked to agent ${agent.name} (${agent.code}).` };
}

export async function getAgentReferrals(agentId: number): Promise<ReferralRow[]> {
  const db = await getDbAndEnsureSeed();
  const docs = await col(db, "referrals").find({ agent_id: agentId }).sort({ created_at: -1 }).toArray();
  if (docs.length === 0) return [];

  const storeIds = docs.map((d) => Number(d.store_id));
  const stores = await col(db, "stores").find({ _id: { $in: storeIds } }).toArray();
  const storeMap = new Map<number, Doc>(stores.map((s) => [s._id, s]));

  const out: ReferralRow[] = [];
  for (const d of docs) {
    const st = storeMap.get(Number(d.store_id));
    let status: ReferralStatus = (d.status as ReferralStatus) ?? "joined";
    if (status === "joined" && st?.licence_verified === 1) {
      status = "licence_verified";
      await col(db, "referrals").updateOne({ _id: d._id }, { $set: { status: "licence_verified" } });
    }
    out.push({
      id: d._id,
      agent_id: Number(d.agent_id),
      agent_code: String(d.agent_code ?? ""),
      store_id: Number(d.store_id),
      store_name: String(st?.name ?? d.store_name ?? "Store"),
      store_slug: String(st?.slug ?? ""),
      district: String(st?.district ?? d.district ?? ""),
      plan_type: (d.plan_type as ReferralPlanType) ?? null,
      commission: Number(d.commission ?? 0),
      status,
      utr: (d.utr as string | null) ?? null,
      paid_at: (d.paid_at as string | null) ?? null,
      created_at: String(d.created_at ?? ""),
    });
  }
  return out;
}

export async function adminListReferrals(filter = "all", q?: string): Promise<AdminReferralRow[]> {
  const db = await getDbAndEnsureSeed();
  const where: Record<string, unknown> = {};
  if (filter !== "all") where.status = filter;
  const docs = await col(db, "referrals").find(where).sort({ created_at: -1 }).limit(300).toArray();
  if (docs.length === 0) return [];

  const agentIds = [...new Set(docs.map((d) => Number(d.agent_id)))];
  const storeIds = [...new Set(docs.map((d) => Number(d.store_id)))];
  const [agents, stores] = await Promise.all([
    col(db, "agents").find({ _id: { $in: agentIds } }).toArray(),
    col(db, "stores").find({ _id: { $in: storeIds } }).toArray(),
  ]);
  const agentMap = new Map<number, Doc>(agents.map((a) => [a._id, a]));
  const storeMap = new Map<number, Doc>(stores.map((s) => [s._id, s]));

  let rows: AdminReferralRow[] = docs.map((d) => {
    const ag = agentMap.get(Number(d.agent_id));
    const st = storeMap.get(Number(d.store_id));
    let status: ReferralStatus = (d.status as ReferralStatus) ?? "joined";
    if (status === "joined" && st?.licence_verified === 1) status = "licence_verified";
    return {
      id: d._id,
      agent_id: Number(d.agent_id),
      agent_code: String(d.agent_code ?? ""),
      store_id: Number(d.store_id),
      store_name: String(st?.name ?? d.store_name ?? "Store"),
      store_slug: String(st?.slug ?? ""),
      district: String(st?.district ?? d.district ?? ""),
      plan_type: (d.plan_type as ReferralPlanType) ?? null,
      commission: Number(d.commission ?? 0),
      status,
      utr: (d.utr as string | null) ?? null,
      paid_at: (d.paid_at as string | null) ?? null,
      created_at: String(d.created_at ?? ""),
      agent_name: String(ag?.name ?? "Agent"),
      agent_phone: String(ag?.phone ?? "—"),
      agent_upi: String(ag?.upi_id ?? "—"),
      licence_verified: st?.licence_verified === 1 ? 1 : 0,
    };
  });

  if (q) {
    const term = q.trim().toLowerCase();
    rows = rows.filter((r) =>
      `${r.store_name} ${r.district} ${r.agent_name} ${r.agent_code} ${r.agent_upi}`.toLowerCase().includes(term),
    );
  }
  return rows;
}

export const MIN_WITHDRAWAL = 500;
export const MAX_WITHDRAWAL = 2000;

export type WithdrawalStatus = "pending" | "paid" | "rejected";

export type WithdrawalRow = {
  id: number;
  agent_id: number;
  agent_code: string;
  agent_name: string;
  upi_id: string;
  amount: number;
  status: WithdrawalStatus;
  utr: string | null;
  created_at: string;
  paid_at: string | null;
};

export async function getAgentWithdrawals(agentId: number): Promise<WithdrawalRow[]> {
  const db = await getDbAndEnsureSeed();
  const docs = await col(db, "withdrawals").find({ agent_id: agentId }).sort({ created_at: -1 }).toArray();
  return docs.map((d) => ({
    id: d._id,
    agent_id: Number(d.agent_id),
    agent_code: String(d.agent_code ?? ""),
    agent_name: String(d.agent_name ?? ""),
    upi_id: String(d.upi_id ?? ""),
    amount: Number(d.amount ?? 0),
    status: (d.status as WithdrawalStatus) ?? "pending",
    utr: (d.utr as string | null) ?? null,
    created_at: String(d.created_at ?? ""),
    paid_at: (d.paid_at as string | null) ?? null,
  }));
}

export async function getAgentWallet(agentId: number) {
  const [referrals, withdrawals] = await Promise.all([
    getAgentReferrals(agentId),
    getAgentWithdrawals(agentId),
  ]);
  const totalEarned = referrals
    .filter((r) => r.status === "plan_paid" || r.status === "paid")
    .reduce((sum, r) => sum + r.commission, 0);
  const withdrawnOrPending = withdrawals
    .filter((w) => w.status === "pending" || w.status === "paid")
    .reduce((sum, w) => sum + w.amount, 0);
  const pendingWithdrawal = withdrawals
    .filter((w) => w.status === "pending")
    .reduce((sum, w) => sum + w.amount, 0);
  const availableBalance = Math.max(0, totalEarned - withdrawnOrPending);

  return { referrals, withdrawals, totalEarned, pendingWithdrawal, availableBalance };
}

export async function createWithdrawalRequest(
  agent: AgentProfile,
  amount: number,
): Promise<{ ok?: string; error?: string }> {
  const cleanAmount = Math.floor(amount);
  if (!Number.isFinite(cleanAmount) || cleanAmount < MIN_WITHDRAWAL) {
    return { error: `Minimum withdrawal amount is ₹${MIN_WITHDRAWAL}.` };
  }
  if (cleanAmount > MAX_WITHDRAWAL) {
    return { error: `Maximum withdrawal amount is ₹${MAX_WITHDRAWAL.toLocaleString("en-IN")} per request.` };
  }

  const wallet = await getAgentWallet(agent.id);
  if (wallet.availableBalance < MIN_WITHDRAWAL) {
    return {
      error: `Available balance is ₹${wallet.availableBalance}. You need at least ₹${MIN_WITHDRAWAL} to withdraw.`,
    };
  }
  if (cleanAmount > wallet.availableBalance) {
    return {
      error: `You can withdraw up to ₹${wallet.availableBalance}.`,
    };
  }

  const db = await getDbAndEnsureSeed();
  const id = await nextId("withdrawals");
  await col(db, "withdrawals").insertOne({
    _id: id,
    id,
    agent_id: agent.id,
    agent_code: agent.code,
    agent_name: agent.name,
    upi_id: agent.upi_id,
    amount: cleanAmount,
    status: "pending",
    utr: null,
    created_at: new Date().toISOString(),
    paid_at: null,
  });

  return {
    ok: `Withdrawal request for ₹${cleanAmount} submitted! You will receive it in ${agent.upi_id} within 24 hours.`,
  };
}

export async function adminListWithdrawals(): Promise<WithdrawalRow[]> {
  const db = await getDbAndEnsureSeed();
  const docs = await col(db, "withdrawals").find({}).sort({ created_at: -1 }).limit(200).toArray();
  return docs.map((d) => ({
    id: d._id,
    agent_id: Number(d.agent_id),
    agent_code: String(d.agent_code ?? ""),
    agent_name: String(d.agent_name ?? ""),
    upi_id: String(d.upi_id ?? ""),
    amount: Number(d.amount ?? 0),
    status: (d.status as WithdrawalStatus) ?? "pending",
    utr: (d.utr as string | null) ?? null,
    created_at: String(d.created_at ?? ""),
    paid_at: (d.paid_at as string | null) ?? null,
  }));
}

export type AdminAgentGroup = {
  agent: {
    id: number;
    name: string;
    code: string;
    phone: string;
    city: string;
    upi_id: string;
    created_at: string;
  };
  referrals: AdminReferralRow[];
  withdrawals: WithdrawalRow[];
  totalStores: number;
  totalEarned: number;
  totalWithdrawn: number;
  pendingWithdrawal: number;
  availableBalance: number;
};

export async function adminListAgentGroups(filter = "all", q?: string): Promise<AdminAgentGroup[]> {
  const db = await getDbAndEnsureSeed();
  const [agentDocs, allReferrals, allWithdrawals] = await Promise.all([
    col(db, "agents").find({}).sort({ created_at: -1 }).limit(300).toArray(),
    adminListReferrals("all"),
    adminListWithdrawals(),
  ]);

  const refByAgent = new Map<number, AdminReferralRow[]>();
  for (const r of allReferrals) {
    const arr = refByAgent.get(r.agent_id) ?? [];
    arr.push(r);
    refByAgent.set(r.agent_id, arr);
  }

  const wdByAgent = new Map<number, WithdrawalRow[]>();
  for (const w of allWithdrawals) {
    const arr = wdByAgent.get(w.agent_id) ?? [];
    arr.push(w);
    wdByAgent.set(w.agent_id, arr);
  }

  let groups: AdminAgentGroup[] = agentDocs.map((a) => {
    const id = Number(a._id);
    const referrals = refByAgent.get(id) ?? [];
    const withdrawals = wdByAgent.get(id) ?? [];
    const totalEarned = referrals
      .filter((r) => r.status === "plan_paid" || r.status === "paid")
      .reduce((sum, r) => sum + r.commission, 0);
    const totalWithdrawn = withdrawals
      .filter((w) => w.status === "paid")
      .reduce((sum, w) => sum + w.amount, 0);
    const pendingWithdrawal = withdrawals
      .filter((w) => w.status === "pending")
      .reduce((sum, w) => sum + w.amount, 0);
    const availableBalance = Math.max(0, totalEarned - totalWithdrawn - pendingWithdrawal);

    return {
      agent: {
        id,
        name: String(a.name ?? "Agent"),
        code: String(a.code ?? ""),
        phone: String(a.phone ?? "—"),
        city: String(a.city ?? "—"),
        upi_id: String(a.upi_id ?? "—"),
        created_at: String(a.created_at ?? ""),
      },
      referrals,
      withdrawals,
      totalStores: referrals.length,
      totalEarned,
      totalWithdrawn,
      pendingWithdrawal,
      availableBalance,
    };
  });

  if (filter !== "all") {
    groups = groups.filter((g) => g.referrals.some((r) => r.status === filter));
  }

  if (q?.trim()) {
    const term = q.trim().toLowerCase();
    groups = groups.filter((g) => {
      const agentBlob = `${g.agent.name} ${g.agent.code} ${g.agent.phone} ${g.agent.city} ${g.agent.upi_id}`.toLowerCase();
      const storeBlob = g.referrals.map((r) => `${r.store_name} ${r.district}`).join(" ").toLowerCase();
      return agentBlob.includes(term) || storeBlob.includes(term);
    });
  }

  groups.sort((a, b) => b.pendingWithdrawal - a.pendingWithdrawal || b.totalStores - a.totalStores);
  return groups;
}
