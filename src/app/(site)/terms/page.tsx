import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and Conditions for using ${BRAND.name}, a pharmacy transparency & weekly stock disclosure cloud system owned by SociallyConnect.`,
};

export default async function TermsPage() {
  const lang = await getLang();
  return (
    <div className="container-pp max-w-3xl py-14">
      <p className="text-xs font-bold tracking-widest text-brand uppercase">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {t("Terms & Conditions", lang)}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Effective Date: December 2026 · {BRAND.name}
      </p>

      <div className="mt-4 rounded-2xl border border-brand/20 bg-brand-soft/40 p-4">
        <SociallyOwnedNotice className="text-sm text-ink" />
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/85">
        <section>
          <h2 className="text-lg font-bold text-ink">1. Platform Overview &amp; Ownership</h2>
          <p className="mt-2">
            {BRAND.name} ({BRAND.domain}) is a software-as-a-service (SaaS) cloud platform that enables licensed retail medical stores, chain pharmacies, and hospital pharmacies to publish their drug licence details, registered pharmacist information, store timings, and weekly medicine stock disclosure online. {BRAND.name} is not a government portal and does not sell, dispense, or deliver medicines.
          </p>
          <p className="mt-2 font-medium text-ink">
            Pharma Parichay is a cloud system owned by{" "}
            <a href="https://sociallyconnect.in/" target="_blank" rel="noopener noreferrer" className="text-brand underline">
              https://sociallyconnect.in/
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">2. Store Owner Eligibility &amp; Accuracy</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Only validly licensed medical stores holding active Form 20 / Form 21 (or applicable state drug licences) and a registered pharmacist may register and publish a store website.</li>
            <li>Store owners are solely responsible for the accuracy, genuineness, and legality of all uploaded drug licences, pharmacist certificates, batch numbers, expiry dates, MRP, selling prices, and stock quantities.</li>
            <li>Submitting forged, expired, or third-party licences or misleading medicine pricing will result in immediate suspension or permanent removal without refund.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">3. Weekly Stock Disclosure &amp; Compliance</h2>
          <p className="mt-2">
            {BRAND.name} provides tools (Excel/CSV upload and Quick Mobile Edit Grid) to help pharmacies meet state drug department / UP FSDA transparency expectations. However, each store owner remains responsible for staying compliant with current official notifications from their State Drug Control / FSDA authority.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">4. Subscription Plans, Payments &amp; Refunds</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Store publication requires an active 1-Year paid subscription — Subdomain Plan (₹{BRAND.priceHalfYearly}, includes 7-day free trial) or Custom Domain Plan (₹{BRAND.priceYearly}, no 7-day free trial), plus applicable 18% GST.</li>
            <li>All online payments are processed securely via Razorpay. No {BRAND.name} representative will ever ask for your OTP or cash payment outside official online checkout.</li>
            <li>
              Eligible paid subscription plans carry a <strong>7-day refund window</strong> from the date of payment, as detailed in our{" "}
              <Link href="/refund-policy" className="font-semibold text-brand underline">
                Refund &amp; Cancellation Policy
              </Link>
              . After 7 days, subscription fees are non-refundable except for duplicate payments or verified platform billing errors.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">5. Agent / Partner Refer &amp; Earn Program</h2>
          <p className="mt-2">
            Registered field partners receive referral commissions only after a referred store completes valid verification and paid plan activation. Withdrawals (₹500 minimum to ₹2,000 maximum per request) are processed to the partner&apos;s verified UPI ID within 24 hours. Fraudulent or self-referred accounts will be disqualified.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">6. Limitation of Liability &amp; Governing Law</h2>
          <p className="mt-2">
            SociallyConnect and {BRAND.name} shall not be liable for any indirect, incidental, or consequential damages arising from store stock inaccuracies, third-party outages, or regulatory actions against individual pharmacies. These Terms are governed by the laws of India.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">7. Contact</h2>
          <p className="mt-2">
            For support or legal enquiries, write to{" "}
            <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
              {BRAND.supportEmail}
            </a>{" "}
            or review our{" "}
            <Link href="/privacy" className="font-semibold text-brand underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
