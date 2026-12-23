import { Check, Crown, Rocket, Star, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";

function StorefrontLaptop3DSvg() {
  return (
    <svg viewBox="0 0 180 156" className="h-[132px] w-[152px] shrink-0 drop-shadow-[0_14px_20px_rgba(13,60,145,0.22)] sm:h-[146px] sm:w-[168px]" aria-hidden="true">
      <defs>
        <linearGradient id="pedestalBlueTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
        <linearGradient id="pedestalBlueSide" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="laptopBezel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="laptopBase" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Pedestal soft floor shadow */}
      <ellipse cx="90" cy="136" rx="70" ry="12" fill="#93c5fd" opacity="0.35" />

      {/* 3D Pedestal cylinder */}
      <path d="M24,116 L24,129 A66,11 0 0,0 156,129 L156,116 Z" fill="url(#pedestalBlueSide)" />
      <ellipse cx="90" cy="116" rx="66" ry="11" fill="url(#pedestalBlueTop)" stroke="#eff6ff" strokeWidth="1.2" />

      {/* Laptop contact shadow on pedestal */}
      <ellipse cx="90" cy="114" rx="48" ry="6" fill="#1d4ed8" opacity="0.22" />

      {/* Laptop screen frame */}
      <rect x="42" y="28" width="96" height="66" rx="8" fill="url(#laptopBezel)" stroke="#60a5fa" strokeWidth="1.5" />
      <rect x="47" y="34" width="86" height="54" rx="4" fill="#f8fbff" />

      {/* Screen content: cart & pharmacy card */}
      <rect x="52" y="49" width="76" height="34" rx="4" fill="#e0eeff" />
      <path
        d="M78,57 L82,57 L85,69 L101,69 L103,60 L84,60"
        fill="none"
        stroke="#1772d4"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="87" cy="74" r="2.2" fill="#0d3c91" />
      <circle cx="99" cy="74" r="2.2" fill="#0d3c91" />

      {/* Striped blue/white awning on top of screen */}
      <path d="M38,24 L142,24 L146,35 C146,38 142,40 139,37 C136,40 132,40 129,37 C126,40 121,40 118,37 C115,40 110,40 107,37 C104,40 99,40 96,37 C93,40 88,40 85,37 C82,40 77,40 74,37 C71,40 66,40 63,37 C60,40 55,40 52,37 C49,40 45,40 42,37 C39,40 35,38 35,35 Z" fill="#1772d4" />
      <path d="M52,24 L62,24 L63,37 C60,40 55,40 52,37 Z" fill="#ffffff" />
      <path d="M74,24 L84,24 L85,37 C82,40 77,40 74,37 Z" fill="#ffffff" />
      <path d="M96,24 L106,24 L107,37 C104,40 99,40 96,37 Z" fill="#ffffff" />
      <path d="M118,24 L128,24 L129,37 C126,40 121,40 118,37 Z" fill="#ffffff" />

      {/* Laptop keyboard deck */}
      <path d="M40,94 L140,94 L154,111 L26,111 Z" fill="url(#laptopBase)" stroke="#94a3b8" strokeWidth="1" />
      <path d="M26,111 L154,111 L151,115 L29,115 Z" fill="#94a3b8" />
      <path d="M48,98 L132,98 L137,104 L43,104 Z" fill="#cbd5e1" />
      <rect x="77" y="106" width="26" height="4" rx="1.5" fill="#94a3b8" />
    </svg>
  );
}

function ShieldOrbit3DSvg() {
  return (
    <svg viewBox="0 0 180 164" className="h-[136px] w-[148px] shrink-0 drop-shadow-[0_14px_22px_rgba(13,60,145,0.26)] sm:h-[152px] sm:w-[166px]" aria-hidden="true">
      <defs>
        <linearGradient id="shieldMainGrad" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="45%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
        <linearGradient id="shieldInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="orbitGreenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="50%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
        <linearGradient id="pedestalShieldTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
        <linearGradient id="pedestalShieldSide" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse cx="90" cy="144" rx="64" ry="11" fill="#60a5fa" opacity="0.35" />

      {/* 3D Pedestal cylinder */}
      <path d="M30,124 L30,137 A60,10 0 0,0 150,137 L150,124 Z" fill="url(#pedestalShieldSide)" />
      <ellipse cx="90" cy="124" rx="60" ry="10" fill="url(#pedestalShieldTop)" stroke="#ffffff" strokeWidth="1.2" />
      <ellipse cx="90" cy="122" rx="34" ry="5" fill="#1e40af" opacity="0.22" />

      {/* Back half of green orbital ring */}
      <path
        d="M36,78 C24,62 42,46 90,46 C138,46 156,62 144,78"
        fill="none"
        stroke="#15803d"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Emerald leaves behind top-right of shield */}
      <path d="M124,44 C132,26 148,18 158,20 C154,36 140,46 124,44 Z" fill="#22c55e" />
      <path d="M128,48 C142,38 156,38 164,44 C152,54 138,56 128,48 Z" fill="#16a34a" />

      {/* 3D Shield body */}
      <path
        d="M90,22 L134,37 C134,76 120,101 90,115 C60,101 46,76 46,37 Z"
        fill="url(#shieldMainGrad)"
        stroke="#dbeafe"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M90,28 L128,41 C128,74 116,96 90,108 C64,96 52,74 52,41 Z"
        fill="url(#shieldInnerGrad)"
      />

      {/* Raised white medical cross */}
      <path
        d="M82,50 H98 V61 H109 V77 H98 V88 H82 V77 H71 V61 H82 Z"
        fill="#ffffff"
        stroke="#bfdbfe"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Front glossy emerald green orbital swoosh */}
      <path
        d="M28,72 C24,94 64,104 112,96 C144,90 160,76 150,64"
        fill="none"
        stroke="url(#orbitGreenGrad)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />

      {/* Tiny medical sparkle accents */}
      <path d="M36,36 V44 M32,40 H40" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="48" cy="24" r="3" fill="#4ade80" />
    </svg>
  );
}

export function WorthItComparison3D({
  eyebrow,
  title,
  selfHeading,
  withHeading,
  perYearLabel,
  selfItems,
  selfSuffix,
  withItems,
  withSuffix,
  bestValueLabel,
  lang,
}: {
  eyebrow: string;
  title: string;
  selfHeading: string;
  withHeading: string;
  perYearLabel: string;
  selfItems: string[];
  selfSuffix: string;
  withItems: string[];
  withSuffix: string;
  bestValueLabel: string;
  lang: Lang;
}) {
  const monthlyPrice = Math.round(BRAND.priceHalfYearly / 12);

  return (
    <section className="relative overflow-hidden bg-[#f2f7ff] bg-linear-to-b from-[#f6faff] via-[#edf5ff] to-[#e4f0ff] pt-14 pb-20 sm:pt-18 sm:pb-24">
      {/* Background subtle '+' crosses */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 60 60" className="absolute top-14 left-[20%] size-7 text-[#bfdbfe]/85">
          <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 60 60" className="absolute top-22 right-[18%] size-6 text-[#bfdbfe]/80">
          <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
        </svg>
      </div>

      {/* Soft airy blue transition wave (no dark green band) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full sm:h-28"
      >
        <path
          d="M0,74 C220,38 440,56 720,108 C1000,155 1230,132 1440,86 L1440,160 L0,160 Z"
          fill="#dbeafe"
          opacity="0.55"
        />
        <path
          d="M0,112 C280,82 500,110 780,138 C1060,164 1280,142 1440,108 L1440,160 L0,160 Z"
          fill="#eff6ff"
          opacity="0.92"
        />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-14 bg-linear-to-r from-transparent to-[#bfd6f6]" />
            <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] text-[#4b607e] uppercase">
              <span className="size-2 rounded-full bg-[#1e9e49]" />
              {eyebrow}
            </span>
            <span className="h-px w-14 bg-linear-to-l from-transparent to-[#bfd6f6]" />
          </div>

          {lang === "en" ? (
            <h2 className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl lg:text-[2.6rem]">
              A full website starting at{" "}
              <span className="relative inline-flex items-center">
                <span className="mx-1 inline-flex items-center rounded-xl bg-[#16a34a] bg-linear-to-b from-[#22c55e] to-[#15803d] px-3 py-0.5 text-white shadow-[0_8px_18px_-6px_rgba(22,163,74,0.6),inset_0_1px_1px_rgba(255,255,255,0.45)]">
                  ₹{monthlyPrice}
                </span>
              </span>{" "}
              a month
            </h2>
          ) : (
            <h2 className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-[-0.02em] text-[#091c47] sm:text-4xl lg:text-[2.5rem]">
              {title}
            </h2>
          )}
        </div>

        {/* Two Side-by-Side 3D Comparison Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-7">
          {/* Left Card: Building and running it yourself */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#d6e4f7] bg-white p-6 shadow-[0_22px_54px_-22px_rgba(13,59,122,0.18),0_4px_14px_-4px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white sm:p-7">
            {/* Soft green corner wave bottom-left */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
            >
              <defs>
                <linearGradient id="leftSelfWave" x1="0%" y1="100%" x2="80%" y2="20%">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity="0.34" />
                  <stop offset="45%" stopColor="#4ade80" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#ecfdf5" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,45 C75,85 140,145 265,175 L420,200 L0,200 Z" fill="url(#leftSelfWave)" />
            </svg>

            <div className="relative z-10 flex justify-center sm:justify-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#a7f3d0] bg-[#dcfce7] bg-linear-to-r from-[#d1fae5] via-[#e0f2fe] to-[#dcfce7] px-4 py-1.5 text-xs font-extrabold text-[#091c47] shadow-2xs sm:text-sm">
                <Rocket className="size-3.5 text-[#15803d]" />
                {selfHeading}
              </span>
            </div>

            <div className="relative z-10 mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-end">
              <div className="flex shrink-0 items-end justify-center sm:-ml-2">
                <StorefrontLaptop3DSvg />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-2xl font-extrabold tracking-tight text-[#091c47] sm:text-[1.85rem]">
                  ₹20,000 – ₹30,000
                  <span className="text-sm font-semibold text-[#556987] sm:text-base"> {perYearLabel}</span>
                </p>
                <ul className="mt-4 space-y-2.5 text-[13px] text-[#283a56] sm:text-[13.5px]">
                  {selfItems.map((x) => (
                    <li key={x} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#fb7185] to-[#e11d48] text-white shadow-2xs">
                        <X className="size-2.5 stroke-[3]" />
                      </span>
                      <span className="leading-snug font-medium">
                        {x}: <span className="text-[#4b607e]">{selfSuffix}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Card: With Pharma Parichay */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border-2 border-[#1772d4] bg-[#f4f9ff] bg-linear-to-br from-white via-[#f3f8ff] to-[#e2efff] p-6 shadow-[0_26px_60px_-20px_rgba(13,60,145,0.28),0_4px_14px_-4px_rgba(23,114,212,0.14)] ring-1 ring-inset ring-white sm:p-7">
            {/* Soft blue corner wave bottom-right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full"
            >
              <defs>
                <linearGradient id="rightBlueWave" x1="20%" y1="30%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#eff6ff" stopOpacity="0" />
                  <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              <path d="M120,200 C235,175 320,125 420,42 L420,200 Z" fill="url(#rightBlueWave)" />
            </svg>

            {/* Folded emerald Best Value corner ribbon */}
            <div className="pointer-events-none absolute top-4 -right-9 z-20 rotate-[24deg] bg-[#16a34a] bg-linear-to-r from-[#22c55e] to-[#15803d] px-11 py-1 text-center text-[11px] font-extrabold tracking-wide text-white shadow-[0_6px_14px_-4px_rgba(22,163,74,0.65)]">
              <span className="inline-flex items-center gap-1">
                <Star className="size-3 fill-white" /> {bestValueLabel}
              </span>
            </div>

            <div className="relative z-10 flex justify-start">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#1772d4] bg-linear-to-r from-[#0d3c91] to-[#2563eb] px-4 py-1.5 text-xs font-extrabold text-white shadow-[0_8px_18px_-6px_rgba(13,60,145,0.55)] sm:text-sm">
                <Crown className="size-3.5 text-white" />
                {withHeading}
              </span>
            </div>

            <div className="relative z-10 mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-2xl font-extrabold tracking-tight text-[#091c47] sm:text-[1.85rem]">
                  ₹{BRAND.priceHalfYearly} / ₹{BRAND.priceYearly} + GST
                  <span className="text-sm font-semibold text-[#475d7d] sm:text-base"> {perYearLabel}</span>
                </p>
                <ul className="mt-4 space-y-2.5 text-[13px] text-[#172b4d] sm:text-[13.5px]">
                  {withItems.map((x) => (
                    <li key={x} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#22c55e] to-[#15803d] text-white shadow-2xs">
                        <Check className="size-2.5 stroke-[3]" />
                      </span>
                      <span className="leading-snug font-medium">
                        {x}: <span className="font-semibold text-[#0d3c91]">{withSuffix}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex shrink-0 items-end justify-center sm:-mr-1">
                <ShieldOrbit3DSvg />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
