import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, CreditCard, Mail, Phone, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { pickLang } from "@/lib/i18n";
import { getLang } from "@/app/get-lang";
import { SociallyOwnedNotice } from "@/components/pp/socially-owned";
import {
  SUPPORT_WHATSAPP_NUMBER,
  SUPPORT_WHATSAPP_URL,
  WhatsAppLogo,
} from "@/components/pp/whatsapp-support";
import {
  ContactEmail3D,
  ContactHours3D,
  ContactPhone3D,
  ContactWhatsApp3D,
} from "@/components/pp/contact-3d-graphics";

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
  const mr = lang === "mr";

  return (
    <div className="relative overflow-hidden bg-[#f2f7ff] bg-linear-to-b from-[#f7faff] via-[#eef6ff] to-[#e4f0ff]">
      {/* Subtle leaf, '+' watermark, and airy bottom curve matching reference style */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 80 80" className="absolute top-3 -left-4 size-16 text-[#22c55e]/85 sm:size-20">
          <path d="M4,64 C16,28 42,10 74,4 C56,34 32,54 4,64 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 60 60" className="absolute top-28 right-8 hidden size-7 text-[#bfdbfe]/80 lg:block">
          <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
        </svg>
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-16 w-full sm:h-20"
        >
          <path
            d="M0,65 C320,105 720,115 1120,65 C1280,45 1380,35 1440,30 L1440,120 L0,120 Z"
            fill="#dbeafe"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* Preserve exact max-w-4xl width & compact proportions as original page */}
      <div className="container-pp relative z-10 max-w-4xl py-12 sm:py-14">
        {/* Top header */}
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] text-[#15803d] uppercase">
              <span className="size-2 rounded-full bg-[#1e9e49]" />
              {pickLang(lang, { en: "Contact & Support", hi: "संपर्क और सहायता", mr: "संपर्क आणि मदत" })}
            </span>
            <span className="h-px max-w-36 flex-1 bg-linear-to-r from-[#bfd6f6] to-transparent" />
          </div>

          {mr || hi ? (
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#091c47] sm:text-4xl">
              {pickLang(lang, { en: "Contact Us", hi: "हमसे संपर्क करें", mr: "आमच्याशी संपर्क साधा" })}
            </h1>
          ) : (
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#091c47] sm:text-[2.65rem] sm:leading-[1.08]">
              Contact{" "}
              <span className="relative inline-block text-[#1e9e49]">
                Us
                <svg
                  aria-hidden="true"
                  viewBox="0 0 80 12"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full"
                >
                  <path d="M3,8 Q40,1 77,7" fill="none" stroke="#1e9e49" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
          )}

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#465a78] sm:text-[15.5px]">
            {pickLang(lang, {
              en: "Reach out to our team for medical store setup, custom domain connection, billing, or technical support.",
              hi: "मेडिकल स्टोर वेबसाइट सेटअप, कस्टम डोमेन, बिलिंग या किसी भी तकनीकी सहायता के लिए नीचे दिए माध्यमों से संपर्क करें।",
              mr: "मेडिकल स्टोअर वेबसाइट सेटअप, कस्टम डोमेन, बिलिंग किंवा कोणत्याही तांत्रिक मदतीसाठी खालील माध्यमांद्वारे संपर्क साधा.",
            })}
          </p>

          <div className="mt-4 inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#d6e4f7] bg-white/95 px-4 py-2 shadow-[0_8px_22px_-12px_rgba(13,59,122,0.22)]">
            <SociallyOwnedNotice className="text-xs text-[#091c47] sm:text-[13px]" />
          </div>
        </div>

        {/* 2x2 Cards Grid — preserving first image's compact width & card height */}
        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          {/* Card 1: Phone / Mobile */}
          <div className="group relative flex min-h-[228px] flex-col items-start gap-3.5 overflow-hidden rounded-[24px] border border-[#ccecd9] bg-white p-5 shadow-[0_18px_42px_-18px_rgba(13,59,122,0.2),0_3px_10px_-3px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-14px_rgba(13,59,122,0.26)] md:flex-row md:items-center">
            <svg aria-hidden="true" viewBox="0 0 420 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
              <path d="M0,150 C65,175 110,195 160,220 L0,220 Z" fill="#bbf7d0" opacity="0.55" />
              <path d="M260,220 C325,205 375,180 420,145 L420,220 Z" fill="#86efac" opacity="0.5" />
            </svg>
            <div className="relative z-10 shrink-0">
              <ContactPhone3D />
            </div>
            <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-extrabold text-[#091c47]">
                  <Phone className="size-3.5 text-[#15803d]" />
                  {pickLang(lang, { en: "Phone / Mobile", hi: "फ़ोन / मोबाइल नंबर", mr: "फोन / मोबाईल नंबर" })}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#4b607e]">
                  {pickLang(lang, {
                    en: "Call our support team directly during support hours.",
                    hi: "सीधे कॉल करने के लिए नीचे दिए नंबर पर क्लिक करें।",
                    mr: "मदतीच्या वेळेत आमच्या टीमला थेट कॉल करण्यासाठी खालील नंबरवर क्लिक करा.",
                  })}
                </p>
                <p className="mt-2 font-mono text-xl font-extrabold tracking-tight text-[#091c47] sm:text-[22px]">
                  +91 {CONTACT_PHONE_DISPLAY}
                </p>
              </div>
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="btn mt-3 w-full justify-center rounded-full bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] to-[#1772d4] py-2 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(13,60,145,0.65)] hover:brightness-105"
              >
                <Phone className="size-3.5" />{" "}
                {pickLang(lang, { en: "Call Now", hi: "अभी कॉल करें", mr: "आत्ताच कॉल करा" })}{" "}
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Card 2: WhatsApp Support */}
          <div className="group relative flex min-h-[228px] flex-col items-start gap-3.5 overflow-hidden rounded-[24px] border border-[#c8defb] bg-white p-5 shadow-[0_18px_42px_-18px_rgba(13,59,122,0.2),0_3px_10px_-3px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-14px_rgba(13,59,122,0.26)] md:flex-row md:items-center">
            <svg aria-hidden="true" viewBox="0 0 420 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
              <path d="M0,155 C60,180 110,200 155,220 L0,220 Z" fill="#dbeafe" opacity="0.55" />
              <path d="M250,220 C320,205 375,180 420,145 L420,220 Z" fill="#93c5fd" opacity="0.45" />
            </svg>
            <div className="relative z-10 shrink-0">
              <ContactWhatsApp3D />
            </div>
            <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-extrabold text-[#146c35]">
                  <WhatsAppLogo className="size-4" />
                  {pickLang(lang, { en: "WhatsApp Support", hi: "WhatsApp सहायता", mr: "WhatsApp मदत" })}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#4b607e]">
                  {pickLang(lang, {
                    en: "Message us on WhatsApp for quick help, setup queries, and domain support.",
                    hi: "तेज़ सहायता, स्क्रीनशॉट शेयर करने और डोमेन सेटअप के लिए WhatsApp करें।",
                    mr: "त्वरित मदत, स्क्रीनशॉट शेअर करण्यासाठी आणि डोमेन सेटअपसाठी WhatsApp वर मेसेज करा.",
                  })}
                </p>
                <p className="mt-2 font-mono text-xl font-extrabold tracking-tight text-[#146c35] sm:text-[22px]">
                  +91 {CONTACT_PHONE_DISPLAY}
                </p>
              </div>
              <a
                href={SUPPORT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-3 w-full justify-center rounded-full bg-[#16a34a] bg-linear-to-r from-[#22c55e] to-[#15803d] py-2 text-xs font-bold text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] hover:brightness-105"
              >
                <WhatsAppLogo className="size-3.5" />{" "}
                {pickLang(lang, { en: "Chat on WhatsApp", hi: "WhatsApp पर चैट करें", mr: "WhatsApp वर चॅट करा" })}{" "}
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Card 3: Email Support */}
          <div className="group relative flex min-h-[228px] flex-col items-start gap-3.5 overflow-hidden rounded-[24px] border border-[#c8defb] bg-white p-5 shadow-[0_18px_42px_-18px_rgba(13,59,122,0.2),0_3px_10px_-3px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-14px_rgba(13,59,122,0.26)] md:flex-row md:items-center">
            <svg aria-hidden="true" viewBox="0 0 420 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
              <path d="M0,150 C60,175 110,198 160,220 L0,220 Z" fill="#dbeafe" opacity="0.6" />
              <path d="M250,220 C320,205 375,180 420,145 L420,220 Z" fill="#93c5fd" opacity="0.45" />
            </svg>
            <div className="relative z-10 shrink-0">
              <ContactEmail3D />
            </div>
            <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dbeafe] px-3 py-1 text-xs font-extrabold text-[#091c47]">
                  <Mail className="size-3.5 text-[#1772d4]" />
                  {pickLang(lang, { en: "Email Support", hi: "ई-मेल सहायता", mr: "ई-मेल मदत" })}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#4b607e]">
                  {pickLang(lang, {
                    en: "Send us an email for billing, refund requests, verification, or partnership queries.",
                    hi: "दस्तावेज़, बिलिंग, रिफंड या पार्टनर पूछताछ के लिए ई-मेल भेजें।",
                    mr: "कागदपत्रे, बिलिंग, परतावा किंवा भागीदारीच्या चौकशीसाठी आम्हाला ई-मेल पाठवा.",
                  })}
                </p>
                <p className="mt-2 text-sm font-extrabold break-all text-[#0d3c91] sm:text-[15.5px]">
                  {CONTACT_EMAIL}
                </p>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="btn mt-3 w-full justify-center rounded-full border border-[#bfdbfe] bg-white py-2 text-xs font-bold text-[#091c47] shadow-2xs transition hover:border-[#1772d4] hover:bg-[#eff6ff]"
              >
                <Mail className="size-3.5 text-[#1772d4]" />{" "}
                {pickLang(lang, { en: "Send Email", hi: "ई-मेल भेजें", mr: "ई-मेल पाठवा" })}{" "}
                <ArrowRight className="size-3.5 text-[#4b607e]" />
              </a>
            </div>
          </div>

          {/* Card 4: Support Hours */}
          <div className="group relative flex min-h-[228px] flex-col items-start gap-3.5 overflow-hidden rounded-[24px] border border-[#ccecd9] bg-white p-5 shadow-[0_18px_42px_-18px_rgba(13,59,122,0.2),0_3px_10px_-3px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-14px_rgba(13,59,122,0.26)] md:flex-row md:items-center">
            <svg aria-hidden="true" viewBox="0 0 420 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
              <path d="M0,155 C60,180 110,200 155,220 L0,220 Z" fill="#dbeafe" opacity="0.55" />
              <path d="M250,220 C320,205 375,180 420,145 L420,220 Z" fill="#86efac" opacity="0.45" />
            </svg>
            <div className="relative z-10 shrink-0">
              <ContactHours3D />
            </div>
            <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-extrabold text-[#091c47]">
                  <Clock className="size-3.5 text-[#15803d]" />
                  {pickLang(lang, { en: "Support Hours", hi: "सहायता का समय (Timing)", mr: "मदतीची वेळ (Timing)" })}
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#4b607e]">
                  {pickLang(lang, {
                    en: "Our team is available to assist store owners during these hours:",
                    hi: "हमारी सहायता टीम नीचे दिए गए समय पर उपलब्ध रहती है:",
                    mr: "आमची टीम खालील वेळेत स्टोअर मालकांना मदत करण्यासाठी उपलब्ध असते:",
                  })}
                </p>
                <p className="mt-1.5 text-lg font-extrabold tracking-tight text-[#091c47] sm:text-xl">
                  {pickLang(lang, { en: "10:00 AM – 6:00 PM", hi: "सुबह 10:00 – शाम 6:00", mr: "सकाळी १०:०० – संध्याकाळी ६:००" })}
                </p>
                <p className="text-[11px] font-semibold text-[#556987]">
                  {pickLang(lang, { en: "IST · Monday to Saturday", hi: "भारतीय समयानुसार (IST) · सोमवार से शनिवार", mr: "भारतीय प्रमाणवेळ (IST) · सोमवार ते शनिवार" })}
                </p>
              </div>
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#bbf7d0] bg-[#ecfdf5] px-3 py-1.5 text-[11px] text-[#14532d]">
                <ShieldCheck className="size-3.5 shrink-0 text-[#16a34a]" />
                <span className="leading-snug">
                  {pickLang(lang, {
                    en: "Note: We never ask for your login OTP or password over phone or WhatsApp.",
                    hi: "ध्यान दें: हम कभी भी कॉल या WhatsApp पर आपका OTP या पासवर्ड नहीं माँगते।",
                    mr: "टीप: आम्ही फोन किंवा WhatsApp वर कधीही तुमचा लॉगिन OTP किंवा पासवर्ड मागत नाही.",
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom quick links bar */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#0d3c91] sm:text-sm">
          <Link href="/help/store-setup" className="inline-flex items-center gap-1.5 hover:underline">
            <BookOpen className="size-3.5 text-[#1772d4]" />
            {pickLang(lang, { en: "Store setup guide", hi: "स्टोर सेटअप गाइड", mr: "स्टोअर सेटअप मार्गदर्शक" })}
          </Link>
          <span className="text-[#94a3b8]">|</span>
          <Link href="/plans" className="inline-flex items-center gap-1.5 hover:underline">
            <CreditCard className="size-3.5 text-[#1772d4]" />
            {pickLang(lang, { en: "Plans & pricing", hi: "प्लान और कीमतें", mr: "प्लॅन आणि किमती" })}
          </Link>
          <span className="text-[#94a3b8]">|</span>
          <Link href="/refund-policy" className="inline-flex items-center gap-1.5 hover:underline">
            <ShieldCheck className="size-3.5 text-[#1772d4]" />
            {pickLang(lang, { en: "Refund policy", hi: "रिफंड नीति", mr: "परतावा धोरण" })}
          </Link>
        </div>
      </div>
    </div>
  );
}
