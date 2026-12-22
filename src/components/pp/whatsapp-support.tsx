import { cn } from "@/lib/utils";
import { pickLang, type Lang } from "@/lib/i18n";

export const SUPPORT_WHATSAPP_NUMBER = "8368629022";
export const SUPPORT_WHATSAPP_URL = `https://wa.me/91${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello Pharma Parichay Support, I need help with my medical store dashboard.",
)}`;

/** Crisp official-style WhatsApp emblem SVG. */
export function WhatsAppLogo({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#25D366" />
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.02 7.2c-4.82 0-8.74 3.9-8.74 8.7 0 1.54.41 3.04 1.18 4.36L7.2 24.8l4.66-1.22a8.74 8.74 0 0 0 4.16 1.05h.01c4.81 0 8.73-3.91 8.73-8.71 0-2.33-.91-4.52-2.56-6.16a8.68 8.68 0 0 0-6.18-2.56Zm5.14 12.37c-.22.61-1.26 1.17-1.74 1.24-.45.07-1.01.1-1.63-.1-.38-.12-.86-.28-1.48-.55-2.6-1.12-4.3-3.75-4.43-3.92-.13-.17-1.06-1.41-1.06-2.69s.67-1.91.91-2.17c.24-.26.52-.32.69-.32.17 0 .35 0 .5.01.16.01.38-.06.59.45.22.52.74 1.81.81 1.94.06.13.11.28.02.45-.09.18-.13.28-.26.44-.13.15-.27.34-.39.45-.13.13-.26.27-.11.53.15.26.67 1.1 1.43 1.78.99.88 1.82 1.15 2.08 1.28.26.13.41.11.56-.07.15-.17.65-.76.83-1.02.17-.26.35-.22.59-.13.24.09 1.52.72 1.78.85.26.13.43.19.5.3.06.11.06.64-.16 1.25Z"
      />
    </svg>
  );
}

export function WhatsAppSupportLink({
  lang = "en",
  compact = false,
  className,
}: {
  lang?: Lang;
  compact?: boolean;
  className?: string;
}) {
  return (
    <a
      href={SUPPORT_WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={pickLang(lang, {
        en: `WhatsApp Tech Support: ${SUPPORT_WHATSAPP_NUMBER}`,
        hi: `WhatsApp सपोर्ट: ${SUPPORT_WHATSAPP_NUMBER}`,
        mr: `WhatsApp तांत्रिक मदत: ${SUPPORT_WHATSAPP_NUMBER}`,
      })}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-[#bbf7d0] bg-[#ecfbf1] font-bold text-[#146c35] shadow-2xs transition hover:border-[#25D366] hover:bg-[#dcfce7] hover:text-[#0f5328]",
        compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs sm:text-sm",
        className,
      )}
    >
      <WhatsAppLogo className={compact ? "size-4 shrink-0" : "size-5 shrink-0"} />
      <span className="whitespace-nowrap">
        {compact ? SUPPORT_WHATSAPP_NUMBER : `WhatsApp · ${SUPPORT_WHATSAPP_NUMBER}`}
      </span>
    </a>
  );
}
