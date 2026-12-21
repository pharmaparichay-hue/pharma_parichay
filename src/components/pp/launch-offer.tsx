import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Store, Timer, Users, Zap } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Lang } from "@/lib/i18n";

/**
 * High-craft "First 100 Founding Stores" launch offer showcase matching the exact
 * frosted glass, blue-to-emerald accent, and dual Founding Rate pill design.
 */
export function LaunchOfferBanner({
  liveStores,
  lang = "en",
  ctaHref = "/login",
  showCta = true,
}: {
  liveStores: number;
  lang?: Lang;
  ctaHref?: string;
  showCta?: boolean;
}) {
  if (!BRAND.offerActive) return null;

  const hi = lang === "hi";
  const claimed = Math.max(0, Math.min(BRAND.offerLimit, liveStores));
  const left = Math.max(0, BRAND.offerLimit - claimed);
  const pct = Math.round((claimed / BRAND.offerLimit) * 100);
  const barWidth = claimed > 0 ? Math.max(4, pct) : 0;
  const subdomainWithGst = Math.round(BRAND.priceHalfYearly * (1 + BRAND.gstRate));
  const customWithGst = Math.round(BRAND.priceYearly * (1 + BRAND.gstRate));

  return (
    <div className="relative overflow-hidden rounded-[1.6rem] border border-[#bfd8f8] bg-white/92 bg-linear-to-br from-white/95 via-[#f7fbff]/95 to-[#edf5ff]/95 p-5 text-[#091c47] shadow-[0_24px_64px_-22px_rgba(13,60,145,0.22)] ring-1 ring-[#1772d4]/10 backdrop-blur-md sm:p-7">
      {/* Soft internal ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-1/4 size-56 rounded-full bg-[#3b82f6]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 size-52 rounded-full bg-[#22c55e]/10 blur-3xl"
      />

      <div className="relative grid gap-6 lg:grid-cols-[1.38fr_1fr] lg:items-center lg:gap-7">
        {/* Left: Badges, Editorial Headline, Copy & Dual Price Tiles */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] px-4 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase shadow-[0_6px_16px_-6px_rgba(13,60,145,0.55)]">
              {hi ? `फर्स्ट ${BRAND.offerLimit} फ़ाउंडिंग ऑफर` : `First ${BRAND.offerLimit} Founding Offer`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-3.5 py-1 text-[11px] font-bold text-[#15803d]">
              <Zap className="size-3.5 fill-[#16a34a] text-[#16a34a]" />
              {hi ? `जल्दी करें — सिर्फ़ ${left} स्लॉट शेष!` : `Hurry — Only ${left} spots left!`}
            </span>
          </div>

          <h3 className="mt-3.5 text-2xl leading-[1.15] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-[1.8rem]">
            {hi ? (
              <>
                पहले {BRAND.offerLimit} मेडिकल स्टोर्स के लिए{" "}
                <span className="text-[#1772d4]">फ़ाउंडिंग लॉन्च रेट</span>
              </>
            ) : (
              <>
                Lock Your Store at{" "}
                <span className="text-[#1772d4]">First-{BRAND.offerLimit} Founding Rates</span>
              </>
            )}
          </h3>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed font-medium text-[#465a78] sm:text-[13.5px]">
            {hi
              ? `${BRAND.offerLimit} स्टोर पूरे होते ही सामान्य कीमतें लागू हो जाएँगी। अभी अपनी वेबसाइट, QR पोस्टर और लाइसेंस पेज को लॉन्च रेट पर लॉक करें।`
              : `Strictly limited to the first ${BRAND.offerLimit} pharmacies — standard pricing resumes once these ${BRAND.offerLimit} founding spots are claimed.`}
          </p>

          {/* Dual Founding Rate Pills */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#d6e6fa] bg-white/95 p-3.5 shadow-[0_8px_24px_-16px_rgba(13,59,122,0.16)] transition hover:border-[#a9cdf7]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wider text-[#091c47] uppercase">
                  <Store className="size-3.5 text-[#1772d4]" />
                  {hi ? "1 साल · सबडोमेन" : "1 Year · Subdomain"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                  <Zap className="size-2.5 fill-[#16a34a] text-[#16a34a]" />
                  {hi ? `${BRAND.trialDays}-दिन ट्रायल` : `${BRAND.trialDays}-Day Trial`}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-[#091c47] tabular-nums">
                  ₹{BRAND.priceHalfYearly.toLocaleString("en-IN")}
                </span>
                <span className="text-[11px] font-bold text-[#5b708f]">+ 18% GST</span>
                <span className="ml-auto rounded-md bg-[#eef5ff] px-2 py-0.5 text-[11px] font-bold text-[#0d3c91] tabular-nums">
                  ₹{subdomainWithGst.toLocaleString("en-IN")} {hi ? "कुल" : "incl. GST"}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#bcd6f7] bg-[#f4f9ff]/95 p-3.5 shadow-[0_8px_24px_-16px_rgba(13,59,122,0.2)] ring-1 ring-[#1772d4]/10 transition hover:border-[#1772d4]/45">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wider text-[#0d3c91] uppercase">
                  <Globe className="size-3.5 text-[#1772d4]" />
                  {hi ? "1 साल · कस्टम डोमेन" : "1 Year · Custom Domain"}
                </span>
                <span className="rounded-full bg-[#e3eeff] px-2 py-0.5 text-[10px] font-bold text-[#0d3c91]">
                  {hi ? "प्रो डोमेन" : "Pro Domain"}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-[#0d3c91] tabular-nums">
                  ₹{BRAND.priceYearly.toLocaleString("en-IN")}
                </span>
                <span className="text-[11px] font-bold text-[#35558a]">+ 18% GST</span>
                <span className="ml-auto rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#0d3c91] ring-1 ring-[#d6e6fa] tabular-nums">
                  ₹{customWithGst.toLocaleString("en-IN")} {hi ? "कुल" : "incl. GST"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Elevated Founding Batch Pod */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#cfe2fa] bg-white/95 p-4.5 shadow-[0_16px_38px_-22px_rgba(13,59,122,0.2)] sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-extrabold tracking-wider text-[#4b607e] uppercase">
                {hi ? "फ़ाउंडिंग बैच · 01" : "Founding Batch · 01"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d6e6fa] bg-[#f4f8ff] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0d3c91] tabular-nums">
                <Users className="size-3 text-[#1772d4]" />
                {claimed} / {BRAND.offerLimit} {hi ? "भरे" : "Claimed"}
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-2xl font-extrabold tracking-tight text-[#091c47] tabular-nums">
                {left}{" "}
                <span className="text-sm font-bold text-[#465a78]">
                  {hi ? "स्लॉट बाकी" : "spots remaining"}
                </span>
              </p>
              <span className="rounded-full bg-[#e6f7ec] px-2.5 py-0.5 text-[11px] font-extrabold text-[#15803d] tabular-nums">
                {pct}% filled
              </span>
            </div>

            <div
              className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#e3eeff]"
              role="progressbar"
              aria-valuenow={claimed}
              aria-valuemin={0}
              aria-valuemax={BRAND.offerLimit}
              aria-label="First 100 launch spots filled"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-[#1d75db] via-[#2563eb] to-[#16a34a] transition-all duration-500"
                style={{ width: `${barWidth}%` }}
              />
            </div>

            <p className="mt-2 text-[11px] font-medium text-[#5b708f]">
              {hi
                ? `${BRAND.offerLimit} मेडिकल स्टोर भरते ही यह ऑफर बंद हो जाएगा।`
                : `Offer closes once ${BRAND.offerLimit} medical stores register.`}
            </p>
          </div>

          {showCta && (
            <Link
              href={ctaHref}
              className="btn mt-4 w-full justify-center rounded-full bg-[#0d3c91] bg-linear-to-r from-[#1d75db] to-[#0b3888] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(13,60,145,0.58)] hover:brightness-105"
            >
              {hi ? "फ़ाउंडिंग ऑफर अभी बुक करें" : "Claim First 100 Offer"}
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0d3c91]">
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf3fb] pt-3 text-[11px] font-semibold text-[#4b607e]">
            <span className="inline-flex items-center gap-1">
              <Timer className="size-3.5 text-[#1772d4]" />
              {hi ? "10-मिनट सेटअप" : "10-min setup"}
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="size-3.5 text-[#16a34a]" />
              {hi ? "फ्री टीम हेल्प" : "Free team setup"}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="size-3.5 text-[#0d3c91]" />
              {hi ? "7-दिन रिफंड" : "7-day refund"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
