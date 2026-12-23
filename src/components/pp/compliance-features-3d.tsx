import { ArrowRight } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  Card01Laptop3D,
  Card02License3D,
  Card03CsvUpload3D,
  Card04CalendarClock3D,
  Card05QrStandee3D,
  Card06Inbox3D,
  Card07Bell3D,
} from "./compliance-icons-3d";

export type ComplianceFeatureItem = {
  title: string;
  text: string;
};

const CARD_GRAPHICS = [
  Card01Laptop3D,
  Card02License3D,
  Card03CsvUpload3D,
  Card04CalendarClock3D,
  Card05QrStandee3D,
  Card06Inbox3D,
  Card07Bell3D,
];

function ComplianceCard({
  index,
  title,
  text,
}: {
  index: number;
  title: string;
  text: string;
}) {
  const num = String(index + 1).padStart(2, "0");
  const isGreen = index % 2 === 1;
  const Graphic = CARD_GRAPHICS[index] ?? Card01Laptop3D;

  return (
    <div
      className={cn(
        "group relative flex min-h-[205px] flex-col justify-between overflow-hidden rounded-[22px] border bg-white p-5 shadow-[0_14px_34px_-14px_rgba(13,59,122,0.18),0_2px_8px_-2px_rgba(13,59,122,0.06)] ring-1 ring-inset ring-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_-12px_rgba(13,59,122,0.25)]",
        isGreen ? "border-[#c7ecd9]" : "border-[#c8defb]",
      )}
    >
      {/* Low, gentle curved blue/green wave in bottom-right corner matching reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 210"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={`cardWave-${num}`} x1="15%" y1="30%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isGreen ? "#ecfdf5" : "#eff6ff"} stopOpacity="0" />
            <stop offset="50%" stopColor={isGreen ? "#bbf7d0" : "#bfdbfe"} stopOpacity="0.65" />
            <stop offset="100%" stopColor={isGreen ? "#4ade80" : "#60a5fa"} stopOpacity="0.48" />
          </linearGradient>
        </defs>
        <path
          d="M0,185 C85,186 155,165 220,122 C272,88 320,76 360,72 L360,210 L0,210 Z"
          fill={`url(#cardWave-${num})`}
        />
        <path
          d="M110,210 C195,195 268,155 360,96 L360,210 Z"
          fill={isGreen ? "#86efac" : "#93c5fd"}
          opacity="0.35"
        />
      </svg>

      {/* Top section: numbered circle + crisp full-width title */}
      <div className="relative z-10">
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-full text-xs font-extrabold tracking-tight text-white shadow-sm",
            isGreen
              ? "bg-[#1e9e49] bg-linear-to-br from-[#22c55e] to-[#15803d]"
              : "bg-[#1772d4] bg-linear-to-br from-[#2563eb] to-[#0d3c91]",
          )}
        >
          {num}
        </span>
        <h3 className="mt-2.5 text-[15px] leading-snug font-extrabold tracking-tight text-[#091c47] sm:text-[15.5px]">
          {title}
        </h3>
      </div>

      {/* Bottom split: description + arrow on left, pure CSS + SVG 3D pedestal icon on right */}
      <div className="relative z-10 mt-1.5 flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
          <p className="text-[12px] leading-[1.45] text-[#3f5370]">{text}</p>
          <span
            aria-hidden="true"
            className={cn(
              "mt-3.5 inline-flex size-7.5 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-transform duration-300 group-hover:translate-x-0.5",
              isGreen
                ? "bg-[#16873c] bg-linear-to-br from-[#1e9e49] to-[#15803d]"
                : "bg-[#0d3c91] bg-linear-to-br from-[#1772d4] to-[#092b6b]",
            )}
          >
            <ArrowRight className="size-3.5" />
          </span>
        </div>

        <div className="relative -mr-1.5 -mb-1.5 flex h-[112px] w-[120px] shrink-0 items-end justify-end sm:h-[120px] sm:w-[128px]">
          <Graphic />
        </div>
      </div>
    </div>
  );
}

export function ComplianceFeatures3D({
  eyebrow,
  title,
  features,
  lang,
}: {
  eyebrow: string;
  title: string;
  features: ComplianceFeatureItem[];
  lang: Lang;
}) {
  const topRow = features.slice(0, 4);
  const bottomRow = features.slice(4);

  return (
    <section className="relative overflow-hidden border-y border-[#dbeafe] bg-[#edf5ff] bg-linear-to-b from-[#f6faff] via-[#eef6ff] to-[#e4f0ff] pt-10 pb-20 sm:pt-12 sm:pb-24">
      {/* Subtle architectural plus, hexagon & leaf background accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 120 120" className="absolute top-12 left-[47%] hidden size-16 text-[#c9dcf4]/75 lg:block">
          <path
            d="M44 12h32v32h32v32H76v32H44V76H12V44h32z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
        <svg viewBox="0 0 80 80" className="absolute top-24 left-4 size-8 text-[#bfdbfe]/85">
          <path d="M30 8h20v22h22v20H50v22H30V50H8V30h22z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 80 80" className="absolute right-4 bottom-28 hidden size-9 text-[#bfdbfe]/80 lg:block">
          <path d="M30 8h20v22h22v20H50v22H30V50H8V30h22z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 80 80" className="absolute top-3 -left-4 size-16 text-[#22c55e]/90 sm:size-20">
          <path d="M4,64 C16,28 42,10 74,4 C56,34 32,54 4,64 Z" fill="currentColor" />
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
          d="M0,108 C240,145 480,148 760,115 C1060,80 1280,55 1440,35 L1440,160 L0,160 Z"
          fill="#dbeafe"
          opacity="0.55"
        />
        <path
          d="M0,130 C280,156 560,150 880,122 C1140,98 1320,82 1440,72 L1440,160 L0,160 Z"
          fill="#f6faff"
          opacity="0.9"
        />
      </svg>

      {/* Floating 3D capsules at bottom-left edge matching reference */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 70"
        className="pointer-events-none absolute bottom-5 left-4 z-10 hidden w-24 -rotate-[26deg] drop-shadow-md sm:block lg:left-8"
      >
        <rect x="8" y="16" width="96" height="36" rx="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <path d="M26 16h30v36H26a18 18 0 0 1 0-36z" fill="#1e9e49" />
        <ellipse cx="38" cy="26" rx="12" ry="3.5" fill="#ffffff" opacity="0.45" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 60"
        className="pointer-events-none absolute bottom-2 left-28 z-10 hidden w-16 rotate-[16deg] drop-shadow sm:block lg:left-36"
      >
        <rect x="8" y="14" width="80" height="30" rx="15" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.5" />
        <path d="M23 14h24v30H23a15 15 0 0 1 0-30z" fill="#1772d4" />
        <ellipse cx="34" cy="22" rx="9" ry="3" fill="#ffffff" opacity="0.45" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="pb-2">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] text-[#4b607e] uppercase">
                <span className="size-2 rounded-full bg-[#1e9e49]" />
                {eyebrow}
              </span>
              <span className="h-px max-w-52 flex-1 bg-linear-to-r from-[#bfd6f6] to-transparent" />
            </div>

            {lang === "en" ? (
              <h2 className="mt-3 text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-[#091c47] sm:text-4xl lg:text-[2.85rem]">
                Everything <span className="font-serif italic font-bold">a</span> medical store
                <br className="hidden sm:inline" /> needs to stay{" "}
                <span className="relative inline-block font-serif italic text-[#1e9e49]">
                  compliant
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 16"
                    className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full"
                  >
                    <path
                      d="M4,11 C70,3 145,2 216,8 C145,7 75,9 10,14 Z"
                      fill="#1e9e49"
                    />
                  </svg>
                </span>
              </h2>
            ) : (
              <h2 className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-[-0.02em] text-[#091c47] sm:text-4xl lg:text-[2.65rem]">
                {title}
              </h2>
            )}
          </div>

        {/* 7 Cards Grid: 4 cards on top row, 3 cards centered on bottom row */}
        <div className="relative z-20 mt-5 grid gap-4.5 sm:grid-cols-2 xl:grid-cols-4">
          {topRow.map((f, idx) => (
            <ComplianceCard key={f.title} index={idx} title={f.title} text={f.text} />
          ))}
        </div>

        {bottomRow.length > 0 && (
          <div className="relative z-20 mt-4.5 grid gap-4.5 sm:grid-cols-2 xl:mx-auto xl:w-[76%] xl:grid-cols-3">
            {bottomRow.map((f, idx) => (
              <ComplianceCard key={f.title} index={idx + 4} title={f.title} text={f.text} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
