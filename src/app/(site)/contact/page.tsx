import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getLang } from "@/app/get-lang";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";
import {
  SUPPORT_WHATSAPP_NUMBER,
  SUPPORT_WHATSAPP_URL,
  WhatsAppLogo,
} from "@/components/pp/whatsapp-support";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${BRAND.name} support via phone (+91 83686 29022), WhatsApp, or email (pharmaparichay@gmail.com). Support hours: 10:00 AM to 6:00 PM IST.`,
};

const CONTACT_EMAIL = "pharmaparichay@gmail.com";
const CONTACT_PHONE_DISPLAY = "83686 29022";
const CONTACT_PHONE_TEL = `+91${SUPPORT_WHATSAPP_NUMBER}`;

export default async function ContactPage() {
  const lang = await getLang();
  const hi = lang === "hi";

  return (
    <div className="bg-mint">
      <div className="container-pp max-w-4xl py-14 sm:py-16">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">
          {hi ? "संपर्क और सहायता" : "Contact & Support"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {hi ? "हमसे संपर्क करें" : "Contact Us"}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          {hi
            ? "मेडिकल स्टोर वेबसाइट सेटअप, कस्टम डोमेन, बिलिंग या किसी भी तकनीकी सहायता के लिए नीचे दिए माध्यमों से संपर्क करें।"
            : "Reach out to our team for medical store setup, custom domain connection, billing, or technical support."}
        </p>

        <div className="mt-5 rounded-2xl border border-brand/20 bg-white/80 p-4">
          <SociallyOwnedNotice className="text-sm text-ink" />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {/* Mobile / Call */}
          <div className="card-pp flex flex-col justify-between p-6">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Phone className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-ink">
                {hi ? "फ़ोन / मोबाइल नंबर" : "Phone / Mobile"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hi
                  ? "सीधे कॉल करने के लिए नीचे दिए नंबर पर क्लिक करें।"
                  : "Call our support team directly during support hours."}
              </p>
              <p className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-ink">
                +91 {CONTACT_PHONE_DISPLAY}
              </p>
            </div>
            <div className="mt-5">
              <a href={`tel:${CONTACT_PHONE_TEL}`} className="btn btn-primary w-full justify-center">
                <Phone className="size-4" /> {hi ? "अभी कॉल करें" : "Call Now"}
              </a>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="card-pp flex flex-col justify-between border-[#bbf7d0] bg-[#f7fdf9] p-6">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#dcfce7]">
                <WhatsAppLogo className="size-7" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-ink">
                {hi ? "WhatsApp सहायता" : "WhatsApp Support"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hi
                  ? "तेज़ सहायता, स्क्रीनशॉट शेयर करने और डोमेन सेटअप के लिए WhatsApp करें।"
                  : "Message us on WhatsApp for quick help, setup queries, and domain support."}
              </p>
              <p className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-[#146c35]">
                +91 {CONTACT_PHONE_DISPLAY}
              </p>
            </div>
            <div className="mt-5">
              <a
                href={SUPPORT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full justify-center bg-[#16a34a] text-white hover:bg-[#15803d]"
              >
                <WhatsAppLogo className="size-4" /> {hi ? "WhatsApp पर चैट करें" : "Chat on WhatsApp"}
              </a>
            </div>
          </div>

          {/* Email */}
          <div className="card-pp flex flex-col justify-between p-6">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Mail className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-ink">
                {hi ? "ई-मेल सहायता" : "Email Support"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hi
                  ? "दस्तावेज़, बिलिंग, रिफंड या पार्टनर पूछताछ के लिए ई-मेल भेजें।"
                  : "Send us an email for billing, refund requests, verification, or partnership queries."}
              </p>
              <p className="mt-3 text-lg font-extrabold break-all text-brand">
                {CONTACT_EMAIL}
              </p>
            </div>
            <div className="mt-5">
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-outline w-full justify-center">
                <Mail className="size-4" /> {hi ? "ई-मेल भेजें" : "Send Email"}
              </a>
            </div>
          </div>

          {/* Timing */}
          <div className="card-pp flex flex-col justify-between p-6">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Clock className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-ink">
                {hi ? "सहायता का समय (Timing)" : "Support Hours"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {hi
                  ? "हमारी सहायता टीम नीचे दिए गए समय पर उपलब्ध रहती है:"
                  : "Our team is available to assist store owners during these hours:"}
              </p>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {hi ? "सुबह 10:00 – शाम 6:00" : "10:00 AM – 6:00 PM"}
              </p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {hi ? "भारतीय समयानुसार (IST) · सोमवार से शनिवार" : "IST · Monday to Saturday"}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-brand" />
              <span>
                {hi
                  ? "ध्यान दें: हम कभी भी कॉल या WhatsApp पर आपका OTP या पासवर्ड नहीं माँगते।"
                  : "Note: We never ask for your login OTP or password over phone or WhatsApp."}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-brand">
          <Link href="/help/store-setup" className="hover:underline">
            {hi ? "स्टोर सेटअप गाइड" : "Store setup guide"}
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/plans" className="hover:underline">
            {hi ? "प्लान और कीमतें" : "Plans & pricing"}
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/refund-policy" className="hover:underline">
            {hi ? "रिफंड नीति" : "Refund policy"}
          </Link>
        </div>
      </div>
    </div>
  );
}
