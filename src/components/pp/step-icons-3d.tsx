import { useId } from "react";

/**
 * Pure CSS + SVG 3D vector icons for the 4-step "How to start" strip (`StepsStrip`).
 * Zero raster images — infinite sharpness at any scale.
 */

export function Step01Otp3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 106" className="h-24 w-auto transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id={`s1Card-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f8fbff" />
          <stop offset="100%" stopColor="#d8e7fd" />
        </linearGradient>
        <linearGradient id={`s1Btn-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="92" rx="42" ry="7" fill="#93c5fd" opacity="0.3" />
      <g transform="rotate(-7 64 52)">
        {/* Card depth slab */}
        <rect x="20" y="21" width="84" height="58" rx="11" fill="#b6d0f7" />
        {/* Main glossy card */}
        <rect x="23" y="18" width="84" height="58" rx="11" fill={`url(#s1Card-${uid})`} stroke="#ffffff" strokeWidth="1.5" />
        {/* Avatar circle */}
        <circle cx="40" cy="36" r="9.5" fill="#93c5fd" />
        <circle cx="40" cy="33.5" r="3.4" fill="#1d4ed8" />
        <path d="M33.5,42.5 C34.8,38.8 45.2,38.8 46.5,42.5" fill="#1d4ed8" />
        {/* Skeleton field lines */}
        <rect x="54" y="31" width="40" height="4.5" rx="2.2" fill="#93c5fd" />
        <rect x="54" y="39" width="28" height="4" rx="2" fill="#bfdbfe" />
        {/* Password / OTP masked dots pill */}
        <rect x="31" y="53" width="60" height="14" rx="7" fill="#0d3c91" />
        {[0, 1, 2, 3, 4, 5].map((d) => (
          <circle key={d} cx={40 + d * 8.2} cy="60" r="2.2" fill="#ffffff" />
        ))}
      </g>
      {/* Blue Arrow Circle */}
      <circle cx="101" cy="68" r="13" fill="#091c47" opacity="0.16" />
      <circle cx="100" cy="66" r="12.5" fill={`url(#s1Btn-${uid})`} stroke="#ffffff" strokeWidth="1.5" />
      <path d="M94,66 H105 M101,61.5 L105.5,66 L101,70.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Step02Store3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 106" className="h-24 w-auto transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id={`s2Check-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="94" rx="44" ry="7" fill="#93c5fd" opacity="0.32" />
      {/* Plinth Base */}
      <rect x="26" y="80" width="76" height="8" rx="4" fill="#cbd5e1" />
      <rect x="28" y="77" width="72" height="7" rx="3.5" fill="#e2e8f0" stroke="#ffffff" strokeWidth="1" />
      {/* Store Body */}
      <rect x="31" y="34" width="66" height="44" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.2" />
      {/* Glass Windows & Door */}
      <rect x="37" y="45" width="16" height="24" rx="2.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />
      <rect x="57" y="45" width="14" height="32" rx="2.5" fill="#60a5fa" stroke="#3b82f6" strokeWidth="1" />
      <circle cx="68" cy="61" r="1.4" fill="#ffffff" />
      <rect x="75" y="45" width="16" height="24" rx="2.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="1" />
      {/* Striped Blue/White Awning */}
      <path
        d="M25,22 H103 L107,34 C105,38 100,38 97,34 C94,38 89,38 86,34 C83,38 78,38 75,34 C72,38 67,38 64,34 C61,38 56,38 53,34 C50,38 45,38 42,34 C39,38 34,38 31,34 C28,38 23,38 21,34 Z"
        fill="#1772d4"
      />
      <path d="M32,22 H41 L42,34 C39,38 34,38 31,34 Z" fill="#ffffff" />
      <path d="M53,22 H63 L64,34 C61,38 56,38 53,34 Z" fill="#ffffff" />
      <path d="M75,22 H85 L86,34 C83,38 78,38 75,34 Z" fill="#ffffff" />
      <path d="M97,22 H103 L107,34 C105,38 100,38 97,34 Z" fill="#ffffff" />
      {/* Emerald Checkmark Coin */}
      <circle cx="96" cy="74" r="13.5" fill="#14532d" opacity="0.18" />
      <circle cx="95" cy="72" r="13" fill={`url(#s2Check-${uid})`} stroke="#ffffff" strokeWidth="1.5" />
      <path d="M89.5,72.5 L93.5,76.5 L101,67.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Step03Upload3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 106" className="h-24 w-auto transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id={`s3Bottle-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="45%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={`s3Cloud-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="92" rx="44" ry="7" fill="#93c5fd" opacity="0.3" />
      {/* Back Taller Bottle */}
      <rect x="44" y="28" width="32" height="54" rx="7" fill={`url(#s3Bottle-${uid})`} stroke="#e2e8f0" strokeWidth="1" />
      <rect x="44" y="42" width="32" height="24" fill="#1d4ed8" />
      <rect x="47" y="18" width="26" height="12" rx="3" fill="#2563eb" />
      {/* Left Smaller Bottle */}
      <rect x="20" y="44" width="28" height="42" rx="6" fill={`url(#s3Bottle-${uid})`} stroke="#e2e8f0" strokeWidth="1" />
      <rect x="20" y="55" width="28" height="18" fill="#3b82f6" />
      <rect x="23" y="35" width="22" height="10" rx="2.5" fill="#1d4ed8" />
      {/* Small Pill Front-Left */}
      <rect x="38" y="66" width="18" height="22" rx="5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
      <rect x="40" y="60" width="14" height="7" rx="2" fill="#2563eb" />
      {/* Emerald Cloud with Upload Arrow */}
      <path
        d="M66,88 H99 C106.5,88 112,82.5 112,75.5 C112,69 107.2,63.8 101,63 C99.2,54.2 91.5,48 82.2,48 C72,48 63.8,56.2 63.5,66.2 C58.2,67.4 54.5,72 54.5,77.5 C54.5,83.4 59.6,88 66,88 Z"
        fill={`url(#s3Cloud-${uid})`}
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      <path d="M83,61 V78 M76.5,67 L83,60.5 L89.5,67" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Step04LiveLaptop3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 106" className="h-24 w-auto transition-transform duration-200 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id={`s4Check-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="92" rx="44" ry="7" fill="#93c5fd" opacity="0.3" />
      {/* Sparkle Accent Rays */}
      <path d="M98,20 L102,15 M101,25 L108,23" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" />
      {/* Laptop Screen */}
      <rect x="29" y="25" width="70" height="46" rx="5.5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="33" y="29" width="62" height="38" rx="3" fill="#ffffff" />
      {/* Green Check Circle inside Screen */}
      <circle cx="64" cy="48" r="13" fill={`url(#s4Check-${uid})`} />
      <path d="M58,48.5 L62,52.5 L70.5,43.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Keyboard Deck */}
      <path d="M28,71 L100,71 L110,85 L18,85 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
      <path d="M18,85 L110,85 L108,88.5 L20,88.5 Z" fill="#94a3b8" />
      <path d="M33,74 L95,74 L100,79.5 L28,79.5 Z" fill="#94a3b8" opacity="0.55" />
      <rect x="55" y="81" width="18" height="2.5" rx="1.2" fill="#64748b" opacity="0.6" />
    </svg>
  );
}
