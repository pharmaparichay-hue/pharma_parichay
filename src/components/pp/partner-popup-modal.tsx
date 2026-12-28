"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

const POPUP_SEEN_KEY = "pp_partner_popup_seen";

/**
 * Full-focus partner announcement popup shown once per browser session when
 * visitors open the website, matching the Aushadhi Darpan launch modal UX.
 */
export function PartnerPopupModal() {
  const [open, setOpen] = useState(false);

  const dismissPopup = () => {
    try {
      window.sessionStorage.setItem(POPUP_SEEN_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
    setOpen(false);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (!window.sessionStorage.getItem(POPUP_SEEN_KEY)) {
          setOpen(true);
        }
      } catch {
        setOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const seenTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(POPUP_SEEN_KEY, "1");
      } catch {
        // Ignore storage access errors.
      }
    }, 300);

    const scrollY = window.scrollY;
    const htmlStyle = document.documentElement.style;
    const bodyStyle = document.body.style;

    const prev = {
      htmlOverflow: htmlStyle.overflow,
      bodyOverflow: bodyStyle.overflow,
      bodyPosition: bodyStyle.position,
      bodyTop: bodyStyle.top,
      bodyLeft: bodyStyle.left,
      bodyRight: bodyStyle.right,
      bodyWidth: bodyStyle.width,
    };

    htmlStyle.overflow = "hidden";
    bodyStyle.overflow = "hidden";
    bodyStyle.position = "fixed";
    bodyStyle.top = `-${scrollY}px`;
    bodyStyle.left = "0";
    bodyStyle.right = "0";
    bodyStyle.width = "100%";

    const blockScroll = (e: Event) => {
      e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissPopup();
        return;
      }
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(seenTimer);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", onKeyDown);
      htmlStyle.overflow = prev.htmlOverflow;
      bodyStyle.overflow = prev.bodyOverflow;
      bodyStyle.position = prev.bodyPosition;
      bodyStyle.top = prev.bodyTop;
      bodyStyle.left = prev.bodyLeft;
      bodyStyle.right = prev.bodyRight;
      bodyStyle.width = prev.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PharmaParichay Become a Partner"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismissPopup();
      }}
      className="fixed inset-0 z-50 flex touch-none items-center justify-center overscroll-none bg-[#06132d]/72 p-5 backdrop-blur-xs sm:p-8"
    >
      <div className="relative w-fit max-w-[min(90vw,460px)]">
        <button
          type="button"
          onClick={dismissPopup}
          aria-label="Close partner popup"
          className="absolute -top-3 -right-3 z-20 flex size-9 items-center justify-center rounded-full border-2 border-white/90 bg-[#091c47] text-white shadow-[0_8px_24px_rgba(4,16,44,0.5)] transition hover:scale-105 hover:bg-[#0d3c91] sm:-top-3.5 sm:-right-3.5 sm:size-10"
        >
          <X className="size-4.5 stroke-[2.75]" />
        </button>

        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_28px_80px_-14px_rgba(4,16,44,0.68)] ring-1 ring-white/30">
          <Link href="/become-a-partner" onClick={dismissPopup} className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/partner-popup.jpg"
              alt="PharmaParichay.com — Grow Together Earn Better, Be a Partner (+91 83686 29022)"
              width={1024}
              height={1536}
              className="block h-auto max-h-[86dvh] w-auto max-w-full select-none"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
