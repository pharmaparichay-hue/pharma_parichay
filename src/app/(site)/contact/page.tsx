import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { pickLang } from "@/lib/i18n";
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

  return (
    <div className="bg-mint">
      <div className="container-pp max-w-4xl py-14 sm:py-16">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">
          {pickLang(lang, { en: "Contact & Support", hi: "संपर्क और सहायता", mr: "संपर्क आणि मदत" })}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {pickLang(lang, { en: "Contact Us", hi: "हमसे संपर्क करें", mr: "आमच्याशी संपर्क साधा" })}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted-foreground">
          {pickLang(lang, {
            en: "Reach out to our team for medical store setup, custom domain connection, billing, or technical support.",
            hi: "मेडिकल स्टोर वेबसाइट सेटअप, कस्टम डोमेन, बिलिंग या किसी भी तकनीकी सहायता के लिए नीचे दिए माध्यमों से संपर्क करें।",
            mr: "मेडिकल स्टोअर वेबसाइट सेटअप, कस्टम डोमेन, बिलिंग किंवा कोणत्याही तांत्रिक मदतीसाठी खालील माध्यमांद्वारे संपर्क साधा.",
          })}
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
                {pickLang(lang, { en: "Phone / Mobile", hi: "फ़ोन / मोबाइल नंबर", mr: "फोन / मोबाईल नंबर" })}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pickLang(lang, {
                  en: "Call our support team directly during support hours.",
                  hi: "सीधे कॉल करने के लिए नीचे दिए नंबर पर क्लिक करें।",
                  mr: "मदतीच्या वेळेत आमच्या टीमला थेट कॉल करण्यासाठी खालील नंबरवर क्लिक करा.",
                })}
              </p>
              <p className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-ink">
                +91 {CONTACT_PHONE_DISPLAY}
              </p>
            </div>
            <div className="mt-5">
              <a href={`tel:${CONTACT_PHONE_TEL}`} className="btn btn-primary w-full justify-center">
                <Phone className="size-4" /> {pickLang(lang, { en: "Call Now", hi: "अभी कॉल करें", mr: "आत्ताच कॉल करा" })}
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
                {pickLang(lang, { en: "WhatsApp Support", hi: "WhatsApp सहायता", mr: "WhatsApp मदत" })}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pickLang(lang, {
                  en: "Message us on WhatsApp for quick help, setup queries, and domain support.",
                  hi: "तेज़ सहायता, स्क्रीनशॉट शेयर करने और डोमेन सेटअप के लिए WhatsApp करें।",
                  mr: "त्वरित मदत, स्क्रीनशॉट शेअर करण्यासाठी आणि डोमेन सेटअपसाठी WhatsApp वर मेसेज करा.",
                })}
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
                <WhatsAppLogo className="size-4" /> {pickLang(lang, { en: "Chat on WhatsApp", hi: "WhatsApp पर चैट करें", mr: "WhatsApp वर चॅट करा" })}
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
                {pickLang(lang, { en: "Email Support", hi: "ई-मेल सहायता", mr: "ई-मेल मदत" })}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pickLang(lang, {
                  en: "Send us an email for billing, refund requests, verification, or partnership queries.",
                  hi: "दस्तावेज़, बिलिंग, रिफंड या पार्टनर पूछताछ के लिए ई-मेल भेजें।",
                  mr: "कागदपत्रे, बिलिंग, परतावा किंवा भागीदारीच्या चौकशीसाठी आम्हाला ई-मेल पाठवा.",
                })}
              </p>
              <p className="mt-3 text-lg font-extrabold break-all text-brand">
                {CONTACT_EMAIL}
              </p>
            </div>
            <div className="mt-5">
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-outline w-full justify-center">
                <Mail className="size-4" /> {pickLang(lang, { en: "Send Email", hi: "ई-मेल भेजें", mr: "ई-मेल पाठवा" })}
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
                {pickLang(lang, { en: "Support Hours", hi: "सहायता का समय (Timing)", mr: "मदतीची वेळ (Timing)" })}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {pickLang(lang, {
                  en: "Our team is available to assist store owners during these hours:",
                  hi: "हमारी सहायता टीम नीचे दिए गए समय पर उपलब्ध रहती है:",
                  mr: "आमची टीम खालील वेळेत स्टोअर मालकांना मदत करण्यासाठी उपलब्ध असते:",
                })}
              </p>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {pickLang(lang, { en: "10:00 AM – 6:00 PM", hi: "सुबह 10:00 – शाम 6:00", mr: "सकाळी १०:०० – संध्याकाळी ६:००" })}
              </p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                {pickLang(lang, { en: "IST · Monday to Saturday", hi: "भारतीय समयानुसार (IST) · सोमवार से शनिवार", mr: "भारतीय प्रमाणवेळ (IST) · सोमवार ते शनिवार" })}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-brand" />
              <span>
                {pickLang(lang, {
                  en: "Note: We never ask for your login OTP or password over phone or WhatsApp.",
                  hi: "ध्यान दें: हम कभी भी कॉल या WhatsApp पर आपका OTP या पासवर्ड नहीं माँगते।",
                  mr: "टीप: आम्ही फोन किंवा WhatsApp वर कधीही तुमचा लॉगिन OTP किंवा पासवर्ड मागत नाही.",
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-brand">
          <Link href="/help/store-setup" className="hover:underline">
            {pickLang(lang, { en: "Store setup guide", hi: "स्टोर सेटअप गाइड", mr: "स्टोअर सेटअप मार्गदर्शक" })}
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/plans" className="hover:underline">
            {pickLang(lang, { en: "Plans & pricing", hi: "प्लान और कीमतें", mr: "प्लॅन आणि किमती" })}
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/refund-policy" className="hover:underline">
            {pickLang(lang, { en: "Refund policy", hi: "रिफंड नीति", mr: "परतावा धोरण" })}
          </Link>
        </div>
      </div>
    </div>
  );
}
