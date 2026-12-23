"use client";

import { useState } from "react";
import { Menu, MessageCircle, Navigation, Phone, X } from "lucide-react";
import { useLang } from "./language-provider";

/**
 * Top-right header actions for the public store page:
 * inline pill buttons on desktop (`sm+`), and a matching frosted-glass
 * hamburger menu on mobile (`< sm`).
 */
export function StoreHeaderMenu({
  phone,
  whatsapp,
  mapUrl,
}: {
  phone: string;
  whatsapp?: string | null;
  mapUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useLang();

  return (
    <div className="relative">
      {/* Desktop inline header buttons */}
      <div className="hidden flex-wrap items-center justify-end gap-1.5 sm:flex lg:gap-2">
        <a
          href={`tel:${phone}`}
          className="btn rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#091c47] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-[#eef5ff] lg:px-5 lg:text-sm"
        >
          <Phone className="size-4 text-[#1772d4]" /> {t("Call store", "स्टोर को कॉल करें", "स्टोअरला कॉल करा")}
        </a>
        {whatsapp && (
          <a
            href={`https://wa.me/91${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn rounded-full border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/20 lg:px-5 lg:text-sm"
          >
            <MessageCircle className="size-4 text-[#3ee984]" /> WhatsApp
          </a>
        )}
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn rounded-full border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/20 lg:px-5 lg:text-sm"
        >
          <Navigation className="size-4 text-[#7dd3fc]" /> {t("Directions", "रास्ता देखें", "दिशा पहा")}
        </a>
      </div>

      {/* Mobile hamburger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? t("Close menu", "मेनू बंद करें", "मेनू बंद करा") : t("Open store actions menu", "स्टोर मेनू खोलें", "स्टोअर मेनू उघडा")}
        className="flex size-11 items-center justify-center rounded-2xl border border-white/30 bg-white/12 text-white shadow-[0_12px_28px_-10px_rgba(3,14,40,0.55)] backdrop-blur-xl transition hover:bg-white/20 sm:hidden"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {/* Mobile dropdown menu matching the website's frosted navy/emerald theme */}
      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-[#041230]/40 backdrop-blur-[2px] sm:hidden"
          />
          <div className="absolute right-0 z-40 mt-2.5 w-60 rounded-2xl border border-white/25 bg-[#071f52]/95 p-2.5 text-white shadow-[0_24px_54px_-12px_rgba(3,12,38,0.85)] backdrop-blur-2xl sm:hidden">
            <p className="px-2.5 pt-1 pb-2 text-[10px] font-bold tracking-wider text-white/60 uppercase">
              {t("Quick actions", "त्वरित विकल्प", "त्वरित पर्याय")}
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={`tel:${phone}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 text-sm font-bold text-[#091c47] shadow-sm transition hover:bg-[#eef5ff]"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#e6f0ff] text-[#1772d4]">
                  <Phone className="size-4" />
                </span>
                <span>{t("Call store", "स्टोर को कॉल करें", "स्टोअरला कॉल करा")}</span>
              </a>
              {whatsapp && (
                <a
                  href={`https://wa.me/91${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/18"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#3ee984]/20 text-[#3ee984]">
                    <MessageCircle className="size-4" />
                  </span>
                  <span>WhatsApp</span>
                </a>
              )}
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/18"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#7dd3fc]/20 text-[#7dd3fc]">
                  <Navigation className="size-4" />
                </span>
                <span>{t("Directions", "रास्ता देखें", "दिशा पहा")}</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
