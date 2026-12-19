"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { requireAdmin, requireUser } from "@/lib/auth";
import { getDbAndEnsureSeed } from "@/lib/db";
import { getStoreByOwner } from "@/lib/stores";
import {
  createWithdrawalRequest,
  getAgentByUser,
  linkStoreToAgentCode,
  upsertAgentProfile,
} from "@/lib/referrals";
import type { FormState } from "./actions";

const field = (form: FormData, key: string, max = 140) => String(form.get(key) ?? "").trim().slice(0, max);

export async function saveAgentProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = field(form, "name", 100);
  const phone = field(form, "phone", 20);
  const city = field(form, "city", 80);
  const upiId = field(form, "upi_id", 80);

  if (!name || !phone || !city || !upiId) {
    return { error: "Please fill your name, mobile, city and UPI ID." };
  }
  if (!upiId.includes("@")) {
    return { error: "Enter a valid UPI ID (e.g. name@okicici)." };
  }

  await upsertAgentProfile(user.id, { name, phone, city, upiId });
  revalidatePath("/agent");
  return { ok: "Agent partner profile saved!" };
}

export async function ownerLinkReferralAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store) redirect("/dashboard/setup");

  const code = field(form, "code", 30);
  const res = await linkStoreToAgentCode(store.id, user.id, code);
  revalidatePath("/dashboard");
  revalidatePath("/agent");
  revalidatePath("/admin/referrals");
  return res;
}

export async function adminMarkReferralPlanAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const planType = form.get("plan_type") === "yearly" ? "yearly" : "half_yearly";
  if (!id) return;

  const commission =
    planType === "yearly" ? BRAND.agentCommissionYearly : BRAND.agentCommissionHalfYearly;

  const db = await getDbAndEnsureSeed();
  await db.collection<{ _id: number }>("referrals").updateOne(
    { _id: id },
    { $set: { plan_type: planType, commission, status: "plan_paid" } },
  );
  revalidatePath("/admin/referrals");
  revalidatePath("/agent");
}

export async function adminMarkReferralPaidAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const utr = field(form, "utr", 60);
  if (!id) return;

  const db = await getDbAndEnsureSeed();
  await db.collection<{ _id: number }>("referrals").updateOne(
    { _id: id },
    { $set: { status: "paid", utr: utr || "UPI-PAID", paid_at: new Date().toISOString() } },
  );
  revalidatePath("/admin/referrals");
  revalidatePath("/agent");
}

export async function adminRejectReferralAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;

  const db = await getDbAndEnsureSeed();
  await db.collection<{ _id: number }>("referrals").updateOne(
    { _id: id },
    { $set: { status: "rejected", commission: 0 } },
  );
  revalidatePath("/admin/referrals");
  revalidatePath("/agent");
}

export async function requestWithdrawalAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const agent = await getAgentByUser(user.id);
  if (!agent) return { error: "Create your agent profile first." };

  const amount = Number(form.get("amount"));
  const res = await createWithdrawalRequest(agent, amount);
  revalidatePath("/agent");
  revalidatePath("/admin/referrals");
  return res;
}

export async function adminPayWithdrawalAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const utr = field(form, "utr", 60);
  if (!id) return;

  const db = await getDbAndEnsureSeed();
  await db.collection<{ _id: number }>("withdrawals").updateOne(
    { _id: id },
    { $set: { status: "paid", utr: utr || "UPI-PAID", paid_at: new Date().toISOString() } },
  );
  revalidatePath("/admin/referrals");
  revalidatePath("/agent");
}

export async function adminRejectWithdrawalAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!id) return;

  const db = await getDbAndEnsureSeed();
  await db.collection<{ _id: number }>("withdrawals").updateOne(
    { _id: id },
    { $set: { status: "rejected" } },
  );
  revalidatePath("/admin/referrals");
  revalidatePath("/agent");
}
