"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, X } from "lucide-react";
import type { PlanType, PriceQuote } from "@/lib/payments";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type OrderResponse = {
  mode: "razorpay" | "demo";
  keyId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  quote: PriceQuote;
  prefill: { name: string; email: string; contact: string };
  storeName: string;
  error?: string;
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PayPlanButton({
  planType,
  label,
  variant = "primary",
}: {
  planType: PlanType;
  label: string;
  variant?: "primary" | "outline";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [demoOrder, setDemoOrder] = useState<OrderResponse | null>(null);

  async function verifyPayment(payload: {
    mode: "razorpay" | "demo";
    razorpay_order_id: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  }) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Payment verification failed.");
        return;
      }
      setDemoOrder(null);
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Network error while verifying payment.");
    } finally {
      setLoading(false);
    }
  }

  async function startCheckout() {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType }),
      });
      const data = (await res.json()) as OrderResponse;
      if (!res.ok || data.error) {
        setError(data.error ?? "Could not start payment.");
        setLoading(false);
        return;
      }

      if (data.mode === "demo") {
        setDemoOrder(data);
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Could not load Razorpay checkout. Check your internet connection.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "Pharma Parichay",
        description: `${data.quote.label} · ${data.storeName}`,
        order_id: data.orderId,
        prefill: data.prefill,
        theme: { color: "#1772d4" },
        handler: (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          void verifyPayment({
            mode: "razorpay",
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch {
      setError("Could not connect to payment server.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => void startCheckout()}
        className={`btn btn-lg w-full ${variant === "primary" ? "btn-primary" : "btn-outline"}`}
      >
        {loading ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
        {loading ? "Processing…" : label}
      </button>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p className="flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">
          <CheckCircle2 className="size-4 shrink-0" /> Plan activated! Your subscription has been extended.
        </p>
      )}

      {/* Local Test Checkout Modal when Razorpay keys are not configured */}
      {demoOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="chip chip-amber">Test Checkout Mode</span>
                <h3 className="mt-2 text-xl font-extrabold text-ink">{demoOrder.quote.label}</h3>
                <p className="text-xs text-muted-foreground">
                  RAZORPAY_KEY_ID is not set in .env.local — simulate payment locally to test plan &amp; referral activation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDemoOrder(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-mint hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <dl className="mt-5 space-y-2 rounded-2xl border border-border bg-mint/60 p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Plan price</dt>
                <dd className="font-semibold">₹{demoOrder.quote.baseAmount.toLocaleString("en-IN")}</dd>
              </div>
              {demoOrder.quote.discountAmount > 0 && (
                <div className="flex justify-between text-[oklch(0.42_0.13_145)]">
                  <dt>Referral discount</dt>
                  <dd className="font-bold">-₹{demoOrder.quote.discountAmount}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">GST (18%)</dt>
                <dd className="font-semibold">₹{demoOrder.quote.gstAmount.toLocaleString("en-IN")}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-ink">
                <dt>Total payable</dt>
                <dd>₹{demoOrder.quote.totalAmount.toLocaleString("en-IN")}</dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  void verifyPayment({
                    mode: "demo",
                    razorpay_order_id: demoOrder.orderId,
                  })
                }
                className="btn btn-lg btn-primary w-full"
              >
                <ShieldCheck className="size-4" />
                {loading ? "Activating…" : `Simulate Pay ₹${demoOrder.quote.totalAmount.toLocaleString("en-IN")}`}
              </button>
              <button
                type="button"
                onClick={() => setDemoOrder(null)}
                className="btn btn-ghost w-full text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
