"use client";

import { useRef, useState } from "react";
import { BadgeCheck, Check, CheckCircle2, Clock, Lock, Pause, Play, QrCode, Search, Volume2, VolumeX } from "lucide-react";

const REEL_SRC = process.env.NEXT_PUBLIC_HERO_REEL_URL?.trim() || "";

const FALLBACK_ROWS: Array<[string, string, string]> = [
  ["Paracetamol 650", "₹30.50", "₹27.45"],
  ["Azithromycin 500", "₹119.50", "₹107.55"],
  ["Pantoprazole 40", "₹155.00", "₹139.50"],
  ["Cetirizine 10", "₹22.00", "₹19.80"],
];

/** Upright 9:16 smartphone frame built for a vertical Reel video, with interactive store preview fallback. */
export function HeroReelPhone() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasVideo, setHasVideo] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || !hasVideo) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v || !hasVideo) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div className="relative mx-auto w-[272px] py-2 sm:w-[295px] lg:mr-14">
      {/* Soft glow behind phone */}
      <div className="pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(56,146,245,0.28),rgba(46,158,58,0.12),transparent)] blur-2xl" />

      {/* Subtle medical cross watermarks */}
      <svg aria-hidden="true" viewBox="0 0 60 60" className="pointer-events-none absolute top-2 -left-16 -z-10 hidden size-12 text-[#b4d4f8]/80 sm:block">
        <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 60 60" className="pointer-events-none absolute bottom-20 -left-20 -z-10 hidden size-10 text-[#b4d4f8]/65 sm:block">
        <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
      </svg>

      {/* Out-of-focus pharmacy bottle & leaves depth layer on the right */}
      <div aria-hidden="true" className="pointer-events-none absolute top-16 -right-32 -z-10 hidden sm:block">
        <svg viewBox="0 0 180 240" className="h-64 w-48 blur-[1.5px] opacity-90">
          <path d="M98 148c28-56 72-76 80-72-6 36-36 68-80 72z" fill="#2fb457" opacity="0.82" />
          <path d="M92 126c14-48 48-78 60-82 2 30-18 65-60 82z" fill="#239644" opacity="0.88" />
          <path d="M110 172c24-28 54-36 62-32-8 24-30 38-62 32z" fill="#32c05c" opacity="0.75" />
          <rect x="44" y="64" width="70" height="18" rx="5" fill="#1769d4" />
          <rect x="38" y="86" width="82" height="122" rx="18" fill="#f4f9ff" stroke="#c8def9" strokeWidth="2.5" />
          <rect x="48" y="112" width="62" height="72" rx="6" fill="#d9ebff" />
          <path d="M72 126h14v14h14v14H86v14H72v-14H58v-14h14z" fill="#1b75e0" />
        </svg>
      </div>

      {/* Blurred green leaf peeking behind bottom-left of phone */}
      <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute bottom-10 -left-16 -z-10 hidden size-24 blur-[1.5px] opacity-85 sm:block">
        <path d="M88 86C42 78 14 48 10 12c38 4 68 32 78 74z" fill="#28a745" />
      </svg>

      {/* Upright 9:16 smartphone frame */}
      <div className="relative rounded-[2.6rem] border-[8px] border-[#0f172a] bg-[#0f172a] p-[2px] shadow-[0_36px_70px_-20px_rgba(13,59,122,0.48)] ring-2 ring-slate-300/80">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2rem] bg-[#0a2452]">
          {/* Top status bar overlay */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-2.5 text-[10px] font-semibold text-white drop-shadow">
            <span>9:41</span>
            <span className="h-4 w-20 rounded-full bg-black" />
            <span>5G</span>
          </div>

          {/* Fallback store UI preview (visible until a Reel video loads) */}
          <div className={`absolute inset-0 flex flex-col bg-white transition-opacity duration-300 ${hasVideo ? "pointer-events-none opacity-0" : "opacity-100"}`}>
            <div className="bg-[#0a2d66] px-3.5 pt-9 pb-2.5">
              <div className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[10px] text-white/90">
                <Lock className="size-2.5 shrink-0 text-[#4ade80]" />
                <span className="truncate font-mono">sanjeevani.pharmaparichay.com</span>
              </div>
            </div>
            <div className="bg-[#0d3b86] bg-linear-to-br from-[#0e428f] to-[#082b62] px-4 py-3 text-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-extrabold leading-tight">Medical Hall</p>
                  <p className="mt-0.5 text-[11px] text-white/80">Sanjeevani</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1e9e49] px-2 py-0.5 text-[10px] font-bold text-white">
                  <span className="size-1.5 rounded-full bg-white" /> Open
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                  <BadgeCheck className="size-2.5" /> Verified
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                  <Clock className="size-2.5" /> Stock Fresh
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 p-2.5">
              <div className="rounded-xl border border-[#d6e6fb] bg-[#eef5ff] p-2">
                <p className="text-[8.5px] font-bold tracking-wider text-[#0d3b7a] uppercase">Drug licence</p>
                <p className="mt-0.5 truncate font-mono text-[9.5px] font-bold text-ink">UP00/20/2024/XXXX</p>
              </div>
              <div className="rounded-xl border border-[#ccecd6] bg-[#ebf9ef] p-2">
                <p className="text-[8.5px] font-bold tracking-wider text-[#1e8842] uppercase">Pharmacist</p>
                <p className="mt-0.5 truncate text-[9.5px] font-bold text-ink">Anita Verma, B.Pharm</p>
              </div>
            </div>
            <div className="flex-1 px-2.5 pb-12">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[10px] text-muted-foreground">
                <Search className="size-3" /> Search medicine stock…
              </div>
              <table className="mt-2 w-full text-[10.5px]">
                <thead>
                  <tr className="text-left text-[8.5px] tracking-wider text-muted-foreground uppercase">
                    <th className="py-1 font-semibold">Medicine</th>
                    <th className="font-semibold">MRP</th>
                    <th className="text-right font-semibold">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_ROWS.map(([m, mrp, p]) => (
                    <tr key={m} className="border-t border-slate-100">
                      <td className="py-1.5 font-semibold text-ink">{m}</td>
                      <td className="text-muted-foreground tabular-nums line-through">{mrp}</td>
                      <td className="text-right font-bold text-[#1e9e49] tabular-nums">{p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 9:16 Reel video player (renders when NEXT_PUBLIC_HERO_REEL_URL is configured) */}
          {REEL_SRC && (
            <video
              ref={videoRef}
              src={REEL_SRC}
              autoPlay
              muted={muted}
              loop
              playsInline
              preload="metadata"
              onLoadedData={() => setHasVideo(true)}
              onError={() => setHasVideo(false)}
              onClick={togglePlay}
              className={`absolute inset-0 size-full cursor-pointer object-cover transition-opacity duration-300 ${hasVideo ? "opacity-100" : "pointer-events-none opacity-0"}`}
            />
          )}

          {/* Bottom Reel overlay + controls */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-[#081c42]/85 via-[#081c42]/45 to-transparent px-3.5 pt-10 pb-3.5 text-white">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold tracking-wide uppercase backdrop-blur-xs">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#4ade80]" /> Store Demo Reel
                </span>
                <p className="mt-1 truncate text-xs font-bold">@pharmaparichay</p>
                <p className="truncate text-[10.5px] text-white/85">10 min mein store website live</p>
              </div>
              {hasVideo && (
                <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Pause reel" : "Play reel"}
                    className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30"
                  >
                    {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute reel" : "Mute reel"}
                    className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30"
                  >
                    {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Counter QR badge */}
      <div className="absolute top-24 -left-4 z-30 hidden items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(13,59,122,0.28)] backdrop-blur md:top-32 md:-left-36 md:flex lg:top-auto lg:-bottom-4 lg:-left-10 xl:top-24 xl:bottom-auto xl:-left-32">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#0d47a1] bg-linear-to-br from-[#0d47a1] to-[#1976d2] text-white shadow-xs">
          <QrCode className="size-4" />
        </span>
        <div className="pr-0.5">
          <p className="text-xs font-extrabold whitespace-nowrap text-ink">Counter QR</p>
          <p className="text-[10px] whitespace-nowrap text-muted-foreground">A4 &amp; A5 ready</p>
        </div>
        <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#1e9e49] text-white">
          <Check className="size-2.5 stroke-[3]" />
        </span>
      </div>

      {/* Floating Stock published badge */}
      <div className="absolute right-0 bottom-14 z-30 hidden items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(13,59,122,0.28)] backdrop-blur md:-right-16 md:flex lg:-right-4 xl:-right-14">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e6f7ec] text-[#1e9e49]">
          <CheckCircle2 className="size-4.5" />
        </span>
        <div>
          <p className="text-xs font-extrabold whitespace-nowrap text-ink">Stock published</p>
          <p className="text-[10px] whitespace-nowrap text-muted-foreground">148 medicines · live</p>
        </div>
      </div>
    </div>
  );
}
