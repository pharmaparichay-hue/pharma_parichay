import { useId } from "react";

/**
 * Pure CSS + SVG 3D vector illustrations for the `/agent` Partner Program landing cards.
 * Zero raster images — exact match to the glossy 3D SaaS partner aesthetic.
 */

export function AgentStore3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 132 118" className="h-[104px] w-[116px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[112px] sm:w-[124px]" aria-hidden="true">
      <defs>
        <linearGradient id={`asPed-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="50%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id={`asSign-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* Pedestal base */}
      <ellipse cx="66" cy="104" rx="48" ry="8" fill="#16a34a" opacity="0.2" />
      <path d="M22,88 L22,99 A44,7.5 0 0,0 110,99 L110,88 Z" fill={`url(#asPed-${uid})`} />
      <ellipse cx="66" cy="88" rx="44" ry="7.5" fill="#d1fae5" stroke="#ffffff" strokeWidth="1.2" />

      {/* Store Building Body */}
      <rect x="33" y="34" width="66" height="54" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
      {/* Glass Doors & Windows */}
      <rect x="39" y="52" width="16" height="26" rx="2.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />
      <rect x="59" y="52" width="14" height="36" rx="2.5" fill="#60a5fa" stroke="#3b82f6" strokeWidth="1" />
      <rect x="77" y="52" width="16" height="26" rx="2.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />

      {/* Top STORE Header Sign */}
      <rect x="42" y="14" width="48" height="15" rx="5" fill={`url(#asSign-${uid})`} stroke="#dcfce7" strokeWidth="1" />
      <text x="66" y="24.5" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#ffffff" fontFamily="system-ui, sans-serif">
        STORE
      </text>

      {/* Green-and-White Striped Awning */}
      <path
        d="M27,28 H105 L109,40 C107,44 102,44 99,40 C96,44 91,44 88,40 C85,44 80,44 77,40 C74,44 69,44 66,40 C63,44 58,44 55,40 C52,44 47,44 44,40 C41,44 36,44 33,40 C30,44 25,44 23,40 Z"
        fill="#16a34a"
      />
      <path d="M34,28 H43 L44,40 C41,44 36,44 33,40 Z" fill="#ffffff" />
      <path d="M55,28 H65 L66,40 C63,44 58,44 55,40 Z" fill="#ffffff" />
      <path d="M77,28 H87 L88,40 C85,44 80,44 77,40 Z" fill="#ffffff" />
      <path d="M99,28 H105 L109,40 C107,44 102,44 99,40 Z" fill="#ffffff" />

      {/* Cute Potted Plants Left & Right */}
      <rect x="24" y="81" width="11" height="9" rx="2" fill="#94a3b8" />
      <circle cx="29.5" cy="75" r="7" fill="#22c55e" />
      <rect x="97" y="81" width="11" height="9" rx="2" fill="#94a3b8" />
      <circle cx="102.5" cy="75" r="7" fill="#16a34a" />
    </svg>
  );
}

export function AgentGlobe3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 132 118" className="h-[104px] w-[116px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[112px] sm:w-[124px]" aria-hidden="true">
      <defs>
        <linearGradient id={`agPed-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <radialGradient id={`agGlobe-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </radialGradient>
      </defs>

      {/* Pedestal base */}
      <ellipse cx="66" cy="104" rx="48" ry="8" fill="#2563eb" opacity="0.22" />
      <path d="M22,88 L22,99 A44,7.5 0 0,0 110,99 L110,88 Z" fill={`url(#agPed-${uid})`} />
      <ellipse cx="66" cy="88" rx="44" ry="7.5" fill="#dbeafe" stroke="#ffffff" strokeWidth="1.2" />

      {/* 3D Blue Globe Sphere */}
      <ellipse cx="66" cy="87" rx="28" ry="4.5" fill="#1e3a8a" opacity="0.22" />
      <circle cx="64" cy="49" r="34" fill={`url(#agGlobe-${uid})`} stroke="#dbeafe" strokeWidth="1.4" />
      {/* Subtle globe continents / meridians */}
      <path
        d="M44,32 C52,27 62,31 64,38 C66,44 58,48 50,45 Z M72,26 C82,28 90,37 88,48 C80,50 74,42 72,26 Z M42,56 C48,54 56,59 54,68 C47,69 41,62 42,56 Z"
        fill="#bfdbfe"
        opacity="0.55"
      />
      <ellipse cx="64" cy="49" rx="17" ry="34" fill="none" stroke="#93c5fd" strokeWidth="1.1" opacity="0.45" />
      <line x1="30" y1="49" x2="98" y2="49" stroke="#93c5fd" strokeWidth="1.1" opacity="0.4" />

      {/* White-bordered 'WWW' pill bar */}
      <rect x="46" y="45" width="58" height="23" rx="7" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.2" />
      <text x="75" y="61" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#ffffff" fontFamily="system-ui, sans-serif">
        WWW
      </text>

      {/* Glossy White Pointer Cursor */}
      <path
        d="M95,60 L98,82 L104,76 L112,82 L114,79 L106,73 L113,68 Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
