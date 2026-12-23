import { useId } from "react";

/**
 * Pure CSS + SVG 3D vector illustrations for the `/contact` page.
 * Zero raster images — matches the crisp glossy SaaS 3D card aesthetic.
 */

function ContactPedestal({ tone }: { tone: "blue" | "green" }) {
  const uid = useId();
  const topA = tone === "blue" ? "#dbeafe" : "#d1fae5";
  const topB = tone === "blue" ? "#93c5fd" : "#6ee7b7";
  const sideA = tone === "blue" ? "#60a5fa" : "#34d399";
  const sideB = tone === "blue" ? "#bfdbfe" : "#a7f3d0";
  const sideC = tone === "blue" ? "#2563eb" : "#10b981";
  const shadow = tone === "blue" ? "#3b82f6" : "#16a34a";

  return (
    <g>
      <defs>
        <linearGradient id={`cpTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={topA} />
          <stop offset="100%" stopColor={topB} />
        </linearGradient>
        <linearGradient id={`cpSide-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={sideA} />
          <stop offset="50%" stopColor={sideB} />
          <stop offset="100%" stopColor={sideC} />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="112" rx="48" ry="8.5" fill={shadow} opacity="0.22" />
      <path d="M18,95 L18,106 A46,8 0 0,0 110,106 L110,95 Z" fill={`url(#cpSide-${uid})`} />
      <ellipse cx="64" cy="95" rx="46" ry="8" fill={`url(#cpTop-${uid})`} stroke="#ffffff" strokeWidth="1.2" />
    </g>
  );
}

export function ContactPhone3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 124" className="h-[108px] w-[112px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[116px] sm:w-[120px]" aria-hidden="true">
      <defs>
        <linearGradient id={`cPhone-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
        <linearGradient id={`cChat-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <ContactPedestal tone="green" />
      <ellipse cx="64" cy="94" rx="28" ry="4" fill="#065f46" opacity="0.22" />
      {/* Glossy outer handset silhouette */}
      <circle cx="54" cy="58" r="32" fill="#e0eeff" stroke="#ffffff" strokeWidth="2" />
      <path
        d="M39,40 C37,43 37,50 41,58 C46,68 54,75 63,79 C70,82 76,81 78,78 L81,73 C82,71 81,68 78,67 L71,64 C69,63 66,64 65,66 L63,69 C57,66 52,61 49,55 L52,53 C54,52 55,49 54,47 L51,40 C50,37 47,36 45,37 Z"
        fill={`url(#cPhone-${uid})`}
        stroke="#bfdbfe"
        strokeWidth="1.2"
      />
      {/* Emerald green '...' chat bubble top-right */}
      <path
        d="M71,24 H99 C104,24 108,28 108,33 V46 C108,51 104,55 99,55 H84 L75,61 L77,55 H71 C66,55 62,51 62,46 V33 C62,28 66,24 71,24 Z"
        fill={`url(#cChat-${uid})`}
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      <circle cx="77" cy="39.5" r="2.3" fill="#ffffff" />
      <circle cx="85" cy="39.5" r="2.3" fill="#ffffff" />
      <circle cx="93" cy="39.5" r="2.3" fill="#ffffff" />
    </svg>
  );
}

export function ContactWhatsApp3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 124" className="h-[108px] w-[112px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[116px] sm:w-[120px]" aria-hidden="true">
      <defs>
        <linearGradient id={`cWa-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <ContactPedestal tone="blue" />
      <ellipse cx="64" cy="94" rx="28" ry="4" fill="#1e3a8a" opacity="0.2" />
      {/* Sparkle rays */}
      <path d="M97,29 L102,24 M101,37 L109,35 M98,46 L105,49" stroke="#22c55e" strokeWidth="2.4" strokeLinecap="round" />
      {/* 3D White Rim + Emerald WhatsApp Bubble */}
      <path
        d="M64,20 C43,20 27,35 27,54 C27,62 30,70 35,76 L29,91 L46,85 C51,87 57,89 64,89 C85,89 101,74 101,54 C101,35 85,20 64,20 Z"
        fill="#ffffff"
        stroke="#bfdbfe"
        strokeWidth="2"
      />
      <path
        d="M64,26 C46,26 33,38 33,54 C33,61 36,68 41,73 L37,83 L48,79 C53,81 58,83 64,83 C82,83 95,70 95,54 C95,38 82,26 64,26 Z"
        fill={`url(#cWa-${uid})`}
      />
      {/* Crisp white handset */}
      <path
        d="M52,41 C50,43 50,48 53,54 C57,61 63,66 70,69 C75,71 79,70 81,68 L83,64 C84,62 83,60 81,59 L76,57 C74,56 72,57 71,59 L70,61 C65,59 61,55 59,51 L61,49 C63,48 63,46 62,44 L60,39 C59,37 57,37 55,38 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function ContactEmail3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 124" className="h-[108px] w-[112px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[116px] sm:w-[120px]" aria-hidden="true">
      <defs>
        <linearGradient id={`cEnv-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`cAt-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
      </defs>
      <ContactPedestal tone="blue" />
      <ellipse cx="64" cy="94" rx="28" ry="4" fill="#1e3a8a" opacity="0.22" />
      <g transform="rotate(-10 60 56)">
        <rect x="20" y="31" width="74" height="50" rx="10" fill={`url(#cEnv-${uid})`} stroke="#dbeafe" strokeWidth="1.4" />
        <path d="M22,35 L57,61 L92,35" fill="none" stroke="#1e3a8a" strokeWidth="2.2" opacity="0.4" strokeLinejoin="round" />
        <path d="M22,34 L57,59 L92,34" fill="none" stroke="#dbeafe" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M23,78 L45,56 M91,78 L69,56" fill="none" stroke="#1e3a8a" strokeWidth="1.8" opacity="0.32" strokeLinecap="round" />
      </g>
      {/* Navy '@' Coin overlapping bottom-right */}
      <circle cx="91" cy="70" r="17" fill="#091c47" opacity="0.18" />
      <circle cx="90" cy="68" r="16.5" fill={`url(#cAt-${uid})`} stroke="#ffffff" strokeWidth="1.8" />
      <text x="90" y="74" textAnchor="middle" fontSize="19" fontWeight="900" fill="#ffffff" fontFamily="system-ui, sans-serif">
        @
      </text>
    </svg>
  );
}

export function ContactHours3D() {
  const uid = useId();
  return (
    <svg viewBox="0 0 128 124" className="h-[108px] w-[112px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[116px] sm:w-[120px]" aria-hidden="true">
      <defs>
        <linearGradient id={`cRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <ContactPedestal tone="blue" />
      <ellipse cx="64" cy="94" rx="28" ry="4" fill="#1e3a8a" opacity="0.2" />
      {/* Green sound/time accent */}
      <path d="M88,24 C95,25 100,30 101,37" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
      {/* 3D Analog Clock */}
      <circle cx="54" cy="56" r="29" fill={`url(#cRim-${uid})`} stroke="#ffffff" strokeWidth="1.5" />
      <circle cx="54" cy="56" r="22" fill="#f8fbff" />
      <circle cx="54" cy="39" r="1.8" fill="#64748b" />
      <circle cx="54" cy="73" r="1.8" fill="#64748b" />
      <circle cx="37" cy="56" r="1.8" fill="#64748b" />
      <circle cx="71" cy="56" r="1.8" fill="#64748b" />
      <path d="M54,43 V56 L64,51" fill="none" stroke="#091c47" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="54" cy="56" r="2.6" fill="#2563eb" />
      {/* Small overlapping Desk Calendar bottom-right */}
      <rect x="69" y="51" width="38" height="40" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
      <path d="M69,57 C69,53.5 72,51 75,51 H101 C104,51 107,53.5 107,57 V62 H69 Z" fill="#1772d4" />
      <rect x="77" y="47" width="3.5" height="7" rx="1.7" fill="#60a5fa" />
      <rect x="95" y="47" width="3.5" height="7" rx="1.7" fill="#60a5fa" />
      {[0, 1, 2].map((c) =>
        [0, 1, 2].map((r) => (
          <rect key={`${r}-${c}`} x={75 + c * 9} y={66 + r * 7.5} width="6.5" height="5" rx="1.2" fill={r === 2 && c === 2 ? "#22c55e" : "#bfdbfe"} />
        )),
      )}
    </svg>
  );
}
