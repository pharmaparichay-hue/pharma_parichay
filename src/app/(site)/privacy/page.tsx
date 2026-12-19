import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { t } from "@/lib/i18n";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${BRAND.name}, a cloud system owned by SociallyConnect.`,
};

export default async function PrivacyPage() {
  const lang = await getLang();
  return (
    <div className="container-pp max-w-3xl py-14">
      <p className="text-xs font-bold tracking-widest text-brand uppercase">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {t("Privacy Policy", lang)}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Effective Date: December 2026 · {BRAND.name}
      </p>

      <div className="mt-4 rounded-2xl border border-brand/20 bg-brand-soft/40 p-4">
        <SociallyOwnedNotice className="text-sm text-ink" />
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/85">
        <section>
          <h2 className="text-lg font-bold text-ink">1. Who We Are</h2>
          <p className="mt-2">
            {BRAND.name} ({BRAND.domain}) provides digital storefront and weekly medicine stock disclosure tools for licensed pharmacies. Pharma Parichay is a cloud system owned by{" "}
            <a href="https://sociallyconnect.in/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
              https://sociallyconnect.in/
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">2. Information We Collect</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Account &amp; Authentication:</strong> Email address used for one-time password (OTP) login and session security cookies.</li>
            <li><strong>Store &amp; Compliance Information:</strong> Store name, firm name, GSTIN, address, map coordinates, timings, Form 20/21 drug licence details, and registered pharmacist details.</li>
            <li><strong>Uploaded Documents:</strong> Store photos, pharmacist photos, drug licence copies, and pharmacist registration certificates (stored securely via Cloudinary; licence copies and certificates remain private to the store owner and platform admins).</li>
            <li><strong>Medicine Stock Data:</strong> Brand name, generic/salt, manufacturer, batch, expiry, MRP, selling price, and stock quantity published by the store owner.</li>
            <li><strong>Agent &amp; Payout Details:</strong> Partner name, phone, city, and UPI ID for referral commission payouts.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">3. Public vs. Private Information</h2>
          <p className="mt-2">
            Store profile details (shop name, address, timings, pharmacist name/qualification/registration number, licence numbers/validity, store photo, and published medicine stock) are intentionally displayed on the store&apos;s public webpage and directory for customer transparency. Personal owner mobile numbers (unless chosen as store contact), uploaded licence PDFs, and pharmacist certificates are kept private.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">4. Payments &amp; Security</h2>
          <p className="mt-2">
            Subscription payments are handled through Razorpay. {BRAND.name} does not store your card numbers, netbanking passwords, or UPI PINs. We use HTTPS encryption, HTTP-only session cookies, and strict access controls to protect your account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">5. Cookies</h2>
          <p className="mt-2">
            We use essential cookies for login sessions (`pp_session`), language preference (`pp_lang`), and referral attribution (`pp_ref`). We do not sell user data to third-party advertisers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-ink">6. Your Rights &amp; Contact</h2>
          <p className="mt-2">
            You may update your store details anytime from your dashboard or request account/store deletion by emailing{" "}
            <a href={`mailto:${BRAND.supportEmail}`} className="font-semibold text-brand underline">
              {BRAND.supportEmail}
            </a>
            . Please also read our{" "}
            <Link href="/terms" className="font-semibold text-brand underline">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/refund-policy" className="font-semibold text-brand underline">
              Refund &amp; Cancellation Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
