import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getDbAndEnsureSeed } from "@/lib/db";
import { completePaymentAndActivatePlan, isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/payments";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    mode?: "razorpay" | "demo";
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  const orderId = String(body.razorpay_order_id ?? "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing order ID." }, { status: 400 });
  }

  const db = await getDbAndEnsureSeed();
  const payment = await db.collection("payments").findOne({ razorpay_order_id: orderId });
  if (!payment || Number(payment.user_id) !== user.id) {
    return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
  }

  if (payment.mode === "razorpay") {
    const paymentId = String(body.razorpay_payment_id ?? "").trim();
    const signature = String(body.razorpay_signature ?? "").trim();
    if (!paymentId || !signature || !verifyRazorpaySignature(orderId, paymentId, signature)) {
      return NextResponse.json({ error: "Invalid Razorpay payment signature." }, { status: 400 });
    }
    const res = await completePaymentAndActivatePlan({ orderId, paymentId });
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
  } else {
    if (isRazorpayConfigured()) {
      return NextResponse.json({ error: "Demo payment verification is disabled when Razorpay is configured." }, { status: 400 });
    }
    // Demo test mode (local only when Razorpay keys are absent)
    const demoPaymentId = `demo_pay_${Date.now()}`;
    const res = await completePaymentAndActivatePlan({ orderId, paymentId: demoPaymentId });
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/billing");
  revalidatePath("/dashboard/setup", "layout");
  revalidatePath("/dashboard/setup/publish");
  revalidatePath("/agent");
  revalidatePath("/admin/referrals");
  return NextResponse.json({ ok: true });
}
