import { Cross, MapPin, Plus } from "lucide-react";
import { pickLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The top of a store's website: dynamic store info on the left, frosted glass
 * showcase & pharmacist badge on the right, layered over the custom pharmacy backdrop.
 * Shared by `/s/[slug]`, subdomain/custom-domain `/d/[domain]`, and setup preview.
 */
export function StoreHero({
  name, type, address, theme, logoUrl, photoUrl, heroBgUrl, badges, topActions, actions, photoNote, compact = false, lang = "en",
}: {
  name: string;
  type?: string;
  address: string;
  theme: string;
  logoUrl?: string | null;
  photoUrl?: string | null;
  heroBgUrl?: string | null;
  badges?: React.ReactNode;
  topActions?: React.ReactNode;
  actions?: React.ReactNode;
  /** Pill card inside bottom-left of the showcase frame (e.g. registered pharmacist). */
  photoNote?: React.ReactNode;
  compact?: boolean;
  lang?: Lang;
}) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const hasMultiWord = words.length > 1;
  const leadWords = hasMultiWord ? words.slice(0, -1).join(" ") : name;
  const accentWord = hasMultiWord ? words[words.length - 1] : null;
  const hasCustomBg = Boolean(heroBgUrl);
  const customTint = !hasCustomBg && Boolean(theme && theme.toLowerCase() !== "#0d3b7a");

  return (
    <header className="relative overflow-hidden bg-[#061b47] text-white">
      {/* Custom uploaded hero background, or default pharmacy wave + shelves artwork */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={heroBgUrl || "/images/store-hero-bg.jpg"}
        alt=""
        className="pointer-events-none absolute inset-0 size-full scale-[1.02] object-cover object-center select-none"
      />

      {/* Subtle dynamic color tint when a store picks a custom theme color */}
      {customTint && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 mix-blend-color"
          style={{ backgroundColor: theme }}
        />
      )}

      {/* Rich cinematic scrim + ambient medical glow for crisp readability */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0",
          hasCustomBg
            ? "bg-linear-to-r from-[#041438]/92 via-[#072159]/75 to-[#061c4a]/45"
            : "bg-linear-to-r from-[#041744]/82 via-[#082b72]/50 to-[#061d4d]/25",
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-[#3ee984]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-24 size-[28rem] rounded-full bg-[#38bdf8]/15 blur-3xl"
      />

      {/* Subtle architectural dot-grid & medical '+' accent */}
      {!compact && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.85) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <Plus className="absolute top-10 left-[48%] hidden size-7 stroke-[3] text-[#60a5fa]/30 sm:block" />
          <Plus className="absolute right-[8%] bottom-16 hidden size-5 stroke-[3] text-[#3ee984]/25 sm:block" />
        </div>
      )}

      {/* Soft seamless transition at bottom edge into icy-white page canvas */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent",
          compact ? "h-5 from-white/95" : "h-10 from-[#f2f7ff] via-[#f2f7ff]/65 sm:h-14",
        )}
      />

      <div
        className={cn(
          "relative",
          compact
            ? "p-5 pb-8"
            : "container-pp pt-4 pb-10 sm:pt-8 sm:pb-20 lg:pt-9 lg:pb-24",
        )}
      >
        {!compact && (
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/12 pb-3.5 sm:mb-14 sm:border-0 sm:pb-0 lg:mb-20">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 p-1 shadow-[0_14px_34px_-10px_rgba(4,18,52,0.55)] backdrop-blur-md sm:size-14">
                <span className="flex size-full items-center justify-center overflow-hidden rounded-xl bg-white">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt={`${name} logo`} className="size-full object-contain p-1 sm:p-1.5" />
                  ) : (
                    <span className="text-base font-extrabold text-[#091c47] sm:text-2xl">
                      {name.charAt(0) || "M"}
                    </span>
                  )}
                </span>
              </span>

              <div className="min-w-0">
                {type && (
                  <span className="block truncate text-[10px] font-bold tracking-wider text-[#67e8f9] uppercase sm:hidden">
                    {type}
                  </span>
                )}
                <span className="block truncate text-sm font-extrabold tracking-tight text-white drop-shadow-xs sm:whitespace-normal sm:leading-tight sm:text-lg">
                  {name}
                </span>
              </div>
            </div>

            {topActions && (
              <div className="shrink-0">
                {topActions}
              </div>
            )}
          </div>
        )}

        <div
          className={cn(
            "grid items-center",
            compact
              ? "gap-4 sm:grid-cols-[1.15fr_1fr]"
              : "gap-5 sm:gap-8 lg:grid-cols-[1.18fr_1fr] lg:gap-12",
          )}
        >
          <div className="min-w-0">
            {compact && (
              <div className="flex items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 p-1 shadow-[0_14px_34px_-10px_rgba(4,18,52,0.55)] backdrop-blur-md">
                  <span className="flex size-full items-center justify-center overflow-hidden rounded-xl bg-white">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoUrl} alt="" className="size-full object-contain p-1.5" />
                    ) : (
                      <span className="text-lg font-extrabold text-[#091c47]">
                        {name.charAt(0) || "M"}
                      </span>
                    )}
                  </span>
                </span>

                <div className="min-w-0">
                  <span className="truncate text-xs font-extrabold tracking-tight text-white">
                    {name}
                  </span>
                </div>
              </div>
            )}

            <h1
              className={cn(
                "font-extrabold tracking-[-0.03em] text-balance drop-shadow-sm",
                compact ? "mt-3 text-xl leading-tight" : "text-[1.75rem] leading-[1.1] sm:text-4xl sm:leading-[1.06] lg:text-[3.25rem]",
              )}
            >
              {leadWords}
              {accentWord && (
                <>
                  {" "}
                  <span className="bg-linear-to-r from-[#4ade80] via-[#3ee984] to-[#67e8f9] bg-clip-text text-transparent">
                    {accentWord}
                  </span>
                </>
              )}
            </h1>

            <p
              className={cn(
                "inline-flex w-full items-start gap-2 rounded-2xl border border-white/15 bg-white/[0.07] text-white/95 backdrop-blur-sm sm:w-auto sm:rounded-xl",
                compact ? "mt-2 px-2.5 py-1.5 text-[11px]" : "mt-3 px-3 py-2 text-xs leading-relaxed sm:mt-4 sm:px-3.5 sm:text-[15px]",
              )}
            >
              <MapPin className={cn("shrink-0 text-[#3ee984]", compact ? "mt-0.5 size-3" : "mt-0.5 size-3.5 sm:size-4")} />
              <span className="leading-snug">{address}</span>
            </p>

            {badges && (
              <div className={cn("flex flex-wrap gap-1.5 sm:gap-2", compact ? "mt-3" : "mt-3.5 sm:mt-5")}>
                {badges}
              </div>
            )}

            {actions && (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-2 sm:gap-2.5",
                  compact ? "mt-3" : "mt-4 sm:mt-6",
                )}
              >
                {actions}
              </div>
            )}

            {!compact && (
              <div className="mt-4 hidden items-center gap-3 text-xs font-medium text-white/85 sm:mt-6 sm:flex">
                <span className="h-4 w-0.5 rounded-full bg-[#3ee984]" />
                <span>{pickLang(lang, { en: "Your Health. Our Priority.", hi: "आपकी सेहत, हमारी प्राथमिकता।", mr: "तुमचे आरोग्य, आमची प्राथमिकता." })}</span>
                <svg aria-hidden="true" viewBox="0 0 110 22" className="h-4 w-24 text-[#93c5fd]/85">
                  <path
                    d="M2 12h24l6-8 7 15 6-11 4 4h59"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Architectural double-bezel frosted showcase frame */}
          <div className="relative">
            {!compact && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-[2.25rem] bg-linear-to-br from-[#3ee984]/25 via-[#38bdf8]/10 to-white/20 opacity-80 blur-xl"
              />
            )}
            <div
              className={cn(
                "relative border border-white/30 bg-white/12 shadow-[0_28px_70px_-18px_rgba(3,14,45,0.65)] backdrop-blur-xl",
                compact ? "rounded-2xl p-1.5" : "rounded-3xl p-1.5 sm:rounded-[2rem] sm:p-2.5",
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden bg-[#0a2763]/40 ring-1 ring-white/25",
                  compact ? "aspect-[4/3] rounded-[0.85rem]" : "aspect-[16/11] rounded-[1.15rem] sm:aspect-[4/3] sm:rounded-[1.45rem]",
                )}
              >
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt={compact ? "" : `${name}, shop front`} className="size-full object-cover" />
                ) : (
                  <div className={cn("relative flex size-full flex-col items-center justify-center text-center", compact ? "gap-2 pb-4" : "gap-3 pb-10")}>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-4 rounded-[1.2rem] border border-white/20"
                    />
                    <span
                      className={cn(
                        "relative flex items-center justify-center rounded-3xl bg-white shadow-[0_18px_40px_-12px_rgba(7,24,68,0.32)]",
                        compact ? "size-13" : "size-22 sm:size-24",
                      )}
                    >
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logoUrl}
                          alt={compact ? "" : `${name} logo`}
                          className="size-full rounded-3xl object-contain p-2.5"
                        />
                      ) : (
                        /* 2-tone store awning + green pharmacy cross icon matching reference */
                        <svg
                          viewBox="0 0 64 64"
                          aria-hidden="true"
                          className={compact ? "size-8" : "size-13 sm:size-14"}
                        >
                          <rect x="12" y="28" width="40" height="24" rx="4" fill="#dbeafe" />
                          <rect x="20" y="34" width="24" height="16" rx="2.5" fill="#ffffff" />
                          <path d="M29.5 36.5h5v11h-5z" fill="#22c55e" />
                          <path d="M26.5 39.5h11v5h-11z" fill="#22c55e" />
                          <path d="M9 17c0-2.2 1.8-4 4-4h38c2.2 0 4 1.8 4 4l3 10c0 2.8-2.2 5-5 5H11c-2.8 0-5-2.2-5-5l3-10Z" fill="#2563eb" />
                          <path d="M18 13h7l-1.5 19H15l3-19Zm14 0h7l1.5 19h-8l-.5-19Zm14 0h5l3 19h-6.5L46 13Z" fill="#93c5fd" />
                        </svg>
                      )}
                      <span
                        className={cn(
                          "absolute -top-2 -right-2 flex items-center justify-center rounded-full bg-[#22c55e] text-white shadow-md ring-2 ring-white/50",
                          compact ? "size-6" : "size-8 sm:size-9",
                        )}
                      >
                        <Cross className={compact ? "size-3" : "size-4 stroke-[2.75]"} />
                      </span>
                    </span>
                    <div className="relative">
                      <span className={cn("font-semibold text-white drop-shadow-xs", compact ? "text-[11px]" : "text-sm sm:text-base")}>
                        {pickLang(lang, { en: "Licensed medical store", hi: "लाइसेंस प्राप्त मेडिकल स्टोर", mr: "परवानाधारक मेडिकल स्टोअर" })}
                      </span>
                      <div className="mx-auto mt-1.5 h-px w-20 bg-linear-to-r from-transparent via-white/55 to-transparent" />
                    </div>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-[#05163a]/55 via-[#072052]/20 to-transparent" />

                {photoNote && (
                  <div
                    className={cn(
                      "absolute border border-white/85 bg-white/95 text-[#091c47] shadow-[0_16px_38px_-10px_rgba(4,16,48,0.45)] backdrop-blur-md",
                      compact
                        ? "bottom-2 left-2 rounded-full px-2.5 py-1 text-[10px]"
                        : "right-2.5 bottom-2.5 left-2.5 rounded-2xl px-3 py-2 text-xs sm:right-auto sm:bottom-4 sm:left-4 sm:px-3.5 sm:text-sm",
                    )}
                  >
                    {photoNote}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
