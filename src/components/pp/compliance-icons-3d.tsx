import { useId } from "react";

/**
 * Pure CSS + SVG 3D illustrations for the "Everything a medical store needs to stay compliant" section.
 * Zero raster images — infinite vector sharpness across all screen densities.
 */

function PedestalBase({ tone }: { tone: "blue" | "green" }) {
  const uid = useId();
  const topA = tone === "blue" ? "#dbeafe" : "#d1fae5";
  const topB = tone === "blue" ? "#93c5fd" : "#6ee7b7";
  const sideA = tone === "blue" ? "#60a5fa" : "#34d399";
  const sideB = tone === "blue" ? "#93c5fd" : "#a7f3d0";
  const sideC = tone === "blue" ? "#2563eb" : "#10b981";
  const shadow = tone === "blue" ? "#3b82f6" : "#16a34a";

  return (
    <g>
      <ellipse cx="70" cy="116" rx="52" ry="9" fill={shadow} opacity="0.22" />
      <path d="M22,98 L22,110 A48,8.5 0 0,0 118,110 L118,98 Z" fill={`url(#pedSide-${uid})`} />
      <ellipse cx="70" cy="98" rx="48" ry="8.5" fill={`url(#pedTop-${uid})`} stroke="#ffffff" strokeWidth="1.2" />
      <defs>
        <linearGradient id={`pedTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={topA} />
          <stop offset="100%" stopColor={topB} />
        </linearGradient>
        <linearGradient id={`pedSide-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={sideA} />
          <stop offset="50%" stopColor={sideB} />
          <stop offset="100%" stopColor={sideC} />
        </linearGradient>
      </defs>
    </g>
  );
}

export function Card01Laptop3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c1Bezel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="c1Plus" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
      </defs>
      <PedestalBase tone="blue" />
      <ellipse cx="70" cy="97" rx="34" ry="4.5" fill="#1e3a8a" opacity="0.2" />
      {/* Laptop Screen */}
      <rect x="33" y="21" width="74" height="53" rx="6" fill="url(#c1Bezel)" stroke="#ffffff" strokeWidth="1.2" />
      <rect x="37" y="25" width="66" height="45" rx="3.5" fill="#f8fbff" />
      {/* Blue '+' medical cross */}
      <path d="M64,41 H76 V49 H84 V61 H76 V69 H64 V61 H56 V49 H64 Z" fill="url(#c1Plus)" />
      {/* Striped Pharmacy Awning */}
      <path d="M29,18 L111,18 L114,29 C112,32 107,32 105,29 C102,32 97,32 94,29 C91,32 86,32 83,29 C80,32 75,32 72,29 C69,32 64,32 61,29 C58,32 53,32 50,29 C47,32 42,32 39,29 C36,32 31,32 28,29 Z" fill="#1772d4" />
      <path d="M39,18 L49,18 L50,29 C47,32 42,32 39,29 Z" fill="#ffffff" />
      <path d="M61,18 L71,18 L72,29 C69,32 64,32 61,29 Z" fill="#ffffff" />
      <path d="M83,18 L93,18 L94,29 C91,32 86,32 83,29 Z" fill="#ffffff" />
      <path d="M105,18 L111,18 L114,29 C112,32 107,32 105,29 Z" fill="#ffffff" />
      {/* Keyboard Base */}
      <path d="M32,74 L108,74 L120,92 L20,92 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
      <path d="M20,92 L120,92 L117,96 L23,96 Z" fill="#94a3b8" />
      <path d="M37,78 L103,78 L108,85 L32,85 Z" fill="#cbd5e1" />
      <rect x="59" y="87" width="22" height="3.5" rx="1.5" fill="#94a3b8" />
    </svg>
  );
}

export function Card02License3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c2Card" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="c2Check" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <PedestalBase tone="green" />
      <ellipse cx="70" cy="96" rx="30" ry="4" fill="#065f46" opacity="0.2" />
      {/* 3D Depth slab */}
      <rect x="39" y="16" width="58" height="78" rx="9" fill="#cbd5e1" />
      <rect x="43" y="14" width="58" height="78" rx="9" fill="url(#c2Card)" stroke="#ffffff" strokeWidth="1.2" />
      {/* LICENSE Header */}
      <text x="72" y="33" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0f2847" fontFamily="system-ui, sans-serif">
        LICENSE
      </text>
      {/* Content lines */}
      <rect x="52" y="40" width="22" height="4" rx="2" fill="#93c5fd" />
      <rect x="78" y="40" width="12" height="4" rx="2" fill="#bfdbfe" />
      {[0, 1, 2, 3, 4].map((r) => (
        <rect key={r} x="52" y={49 + r * 7} width={r === 4 ? 22 : 38} height="3.2" rx="1.6" fill="#cbd5e1" />
      ))}
      {/* Glossy Emerald Checkmark Coin */}
      <circle cx="94" cy="76" r="15" fill="#14532d" opacity="0.18" />
      <circle cx="93" cy="74" r="14" fill="url(#c2Check)" stroke="#dcfce7" strokeWidth="1.5" />
      <path d="M87,74.5 L91.5,79 L100,69.5" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Card03CsvUpload3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c3Csv" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
        <linearGradient id="c3Up" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#091c47" />
        </linearGradient>
      </defs>
      <PedestalBase tone="blue" />
      <ellipse cx="70" cy="96" rx="28" ry="4" fill="#1e3a8a" opacity="0.2" />
      {/* 3D Paper Edge */}
      <path d="M40,16 H82 L98,32 V92 A6,6 0 0,1 92,98 H46 A6,6 0 0,1 40,92 Z" fill="#cbd5e1" />
      <path d="M44,14 H84 L100,30 V90 A6,6 0 0,1 94,96 H50 A6,6 0 0,1 44,90 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
      {/* Folded corner */}
      <path d="M84,14 V26 A4,4 0 0,0 88,30 H100 Z" fill="#dbeafe" />
      {/* Green CSV Ribbon */}
      <rect x="36" y="42" width="54" height="24" rx="6" fill="url(#c3Csv)" />
      <path d="M36,54 C36,48 40,42 44,42 V66 C40,66 36,60 36,54 Z" fill="#15803d" />
      <text x="65" y="59" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#ffffff" fontFamily="system-ui, sans-serif">
        CSV
      </text>
      {/* Navy Upload Arrow Badge */}
      <circle cx="94" cy="80" r="14" fill="url(#c3Up)" stroke="#ffffff" strokeWidth="1.5" />
      <path d="M94,73 V87 M89,78 L94,73 L99,78" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Card04CalendarClock3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c4Top" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <PedestalBase tone="green" />
      <ellipse cx="70" cy="96" rx="32" ry="4.5" fill="#065f46" opacity="0.2" />
      {/* Calendar Back Tent */}
      <path d="M36,28 H94 L88,92 H30 Z" fill="#cbd5e1" />
      {/* Calendar Front Card */}
      <rect x="36" y="24" width="66" height="68" rx="9" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
      <path d="M36,33 C36,28 40,24 45,24 H93 C98,24 102,28 102,33 V42 H36 Z" fill="url(#c4Top)" />
      {/* Spiral Rings */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={45 + i * 11} y="17" width="4.5" height="12" rx="2.2" fill="#60a5fa" stroke="#1e40af" strokeWidth="0.6" />
      ))}
      {/* Date Squares */}
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((r) => (
          <rect key={`${r}-${c}`} x={44 + c * 13} y={48 + r * 12} width="9.5" height="8" rx="2" fill={r === 0 && c === 0 ? "#bfdbfe" : "#93c5fd"} opacity={r === 0 && c < 2 ? 0.45 : 0.9} />
        )),
      )}
      {/* Clock Overlapping Bottom-Right */}
      <circle cx="96" cy="80" r="17" fill="#0f172a" opacity="0.16" />
      <circle cx="95" cy="78" r="16.5" fill="#e2e8f0" stroke="#ffffff" strokeWidth="1.5" />
      <circle cx="95" cy="78" r="13" fill="#0d3c91" />
      <path d="M95,70 V78 L101,81.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="95" cy="78" r="1.8" fill="#60a5fa" />
    </svg>
  );
}

export function Card05QrStandee3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c5Btn" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <PedestalBase tone="blue" />
      {/* L-Standee Base */}
      <path d="M36,88 H96 L104,96 H44 Z" fill="#cbd5e1" />
      <rect x="38" y="84" width="60" height="8" rx="4" fill="#f1f5f9" stroke="#ffffff" strokeWidth="1" />
      {/* Standee Slab */}
      <rect x="42" y="16" width="54" height="72" rx="8" fill="#cbd5e1" />
      <rect x="45" y="14" width="54" height="72" rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
      {/* Crisp QR Matrix */}
      <g fill="#0f2847">
        {/* Top-left finder */}
        <rect x="54" y="22" width="12" height="12" rx="2" fill="none" stroke="#0f2847" strokeWidth="2.2" />
        <rect x="58" y="26" width="4" height="4" />
        {/* Top-right finder */}
        <rect x="78" y="22" width="12" height="12" rx="2" fill="none" stroke="#0f2847" strokeWidth="2.2" />
        <rect x="82" y="26" width="4" height="4" />
        {/* Bottom-left finder */}
        <rect x="54" y="46" width="12" height="12" rx="2" fill="none" stroke="#0f2847" strokeWidth="2.2" />
        <rect x="58" y="50" width="4" height="4" />
        {/* Center & right data modules */}
        <rect x="69" y="23" width="5" height="5" />
        <rect x="70" y="32" width="4" height="7" />
        <rect x="54" y="38" width="6" height="4" />
        <rect x="64" y="39" width="8" height="4" />
        <rect x="76" y="38" width="6" height="6" />
        <rect x="85" y="39" width="5" height="5" />
        <rect x="70" y="47" width="6" height="5" />
        <rect x="79" y="47" width="5" height="4" />
        <rect x="70" y="55" width="4" height="4" />
        <rect x="78" y="53" width="6" height="6" />
        <rect x="86" y="51" width="4" height="8" />
      </g>
      {/* Scan Me Blue Pill */}
      <rect x="51" y="64" width="42" height="14" rx="7" fill="url(#c5Btn)" />
      <text x="72" y="74" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff" fontFamily="system-ui, sans-serif">
        Scan Me
      </text>
    </svg>
  );
}

export function Card06Inbox3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c6Env" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="c6Badge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b6b" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>
      <PedestalBase tone="green" />
      <ellipse cx="70" cy="96" rx="28" ry="4" fill="#065f46" opacity="0.22" />
      <g transform="rotate(-11 70 55)">
        <rect x="28" y="32" width="76" height="50" rx="10" fill="url(#c6Env)" stroke="#93c5fd" strokeWidth="1.2" />
        {/* Envelope fold lines */}
        <path d="M30,36 L66,62 L102,36" fill="none" stroke="#1e3a8a" strokeWidth="2.2" opacity="0.45" strokeLinejoin="round" />
        <path d="M30,35 L66,60 L102,35" fill="none" stroke="#bfdbfe" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M31,79 L54,56 M101,79 L78,56" fill="none" stroke="#1e3a8a" strokeWidth="1.8" opacity="0.35" strokeLinecap="round" />
      </g>
      {/* Red Notification '1' Badge */}
      <circle cx="101" cy="31" r="14" fill="#7f1d1d" opacity="0.2" />
      <circle cx="100" cy="29" r="13.5" fill="url(#c6Badge)" stroke="#ffffff" strokeWidth="1.5" />
      <text x="100" y="34" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#ffffff" fontFamily="system-ui, sans-serif">
        1
      </text>
    </svg>
  );
}

export function Card07Bell3D() {
  return (
    <svg viewBox="0 0 140 128" className="size-full transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" aria-hidden="true">
      <defs>
        <linearGradient id="c7Bell" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
      </defs>
      <PedestalBase tone="blue" />
      <ellipse cx="70" cy="96" rx="26" ry="4" fill="#1e3a8a" opacity="0.22" />
      {/* Sound waves left & right */}
      <path d="M34,36 C26,44 26,56 32,64" fill="none" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26,30 C16,42 16,60 24,70" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M106,36 C114,44 114,56 108,64" fill="none" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M114,30 C124,42 124,60 116,70" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
      {/* Tilted Ringing Bell */}
      <g transform="rotate(-10 70 52)">
        <circle cx="70" cy="21" r="4.5" fill="none" stroke="#2563eb" strokeWidth="3" />
        <path
          d="M70,24 C54,24 47,36 47,54 L42,65 C40,69 43,72 47,72 H93 C97,72 100,69 98,65 L93,54 C93,36 86,24 70,24 Z"
          fill="url(#c7Bell)"
          stroke="#bfdbfe"
          strokeWidth="1.2"
        />
        <ellipse cx="70" cy="72" rx="24" ry="4.5" fill="#1e3a8a" opacity="0.45" />
        <circle cx="70" cy="76" r="6.5" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1" />
        {/* Glossy highlight stripe */}
        <path d="M56,34 C53,42 52,51 52,58" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}

export function HeroCompliance3D() {
  return (
    <svg viewBox="0 0 360 250" className="w-full drop-shadow-[0_18px_28px_rgba(13,59,122,0.16)]" aria-hidden="true">
      <defs>
        <linearGradient id="hcShield" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0d3c91" />
        </linearGradient>
        <linearGradient id="hcBottle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="45%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="hcAmber" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Soft floor pedestal glow */}
      <ellipse cx="180" cy="222" rx="145" ry="18" fill="#bfdbfe" opacity="0.55" />

      {/* Center Clipboard */}
      <rect x="122" y="34" width="128" height="174" rx="14" fill="#cbd5e1" />
      <rect x="127" y="32" width="126" height="174" rx="14" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="140" y="52" width="100" height="138" rx="6" fill="#f8fbff" />
      {/* Silver Clip */}
      <rect x="164" y="20" width="52" height="20" rx="6" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5" />
      <circle cx="190" cy="22" r="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
      <circle cx="190" cy="22" r="3" fill="#eef6ff" />
      {/* 3 Green Check Rows */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(148, ${72 + i * 36})`}>
          <circle cx="12" cy="12" r="11" fill="#22c55e" />
          <path d="M7,12.5 L10.5,16 L17.5,8.5" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="30" y="5" width="52" height="5" rx="2.5" fill="#cbd5e1" />
          <rect x="30" y="14" width="38" height="4" rx="2" fill="#e2e8f0" />
        </g>
      ))}

      {/* Taller White Medicine Bottle on Left */}
      <rect x="52" y="102" width="66" height="106" rx="14" fill="url(#hcBottle)" stroke="#e2e8f0" strokeWidth="1.5" />
      <rect x="52" y="128" width="66" height="56" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
      <rect x="59" y="84" width="52" height="22" rx="5" fill="#1d4ed8" />
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <line key={r} x1={65 + r * 8} y1="86" x2={65 + r * 8} y2="104" stroke="#60a5fa" strokeWidth="1.5" opacity="0.55" />
      ))}

      {/* Smaller Amber Bottle in Front-Left */}
      <rect x="92" y="144" width="48" height="72" rx="10" fill="url(#hcAmber)" />
      <rect x="92" y="162" width="48" height="36" fill="#ffffff" stroke="#fde68a" strokeWidth="1" />
      <rect x="97" y="129" width="38" height="18" rx="4" fill="#2563eb" />

      {/* Tiny Blue-White Capsule Bottom-Left */}
      <g transform="rotate(-14 38 212)">
        <rect x="18" y="204" width="38" height="16" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <path d="M26,204 H37 V220 H26 A8,8 0 0,1 26,204 Z" fill="#2563eb" />
      </g>

      {/* Emerald Botanical Leaves Behind Shield */}
      <path d="M276,120 C276,82 302,52 328,46 C322,82 302,110 276,120 Z" fill="#22c55e" />
      <path d="M286,132 C304,104 328,92 346,96 C332,120 310,134 286,132 Z" fill="#16a34a" />
      <path d="M262,112 C254,84 264,58 280,46 C284,74 278,98 262,112 Z" fill="#4ade80" />

      {/* Front-Right Royal-Blue Medical Shield */}
      <path
        d="M256,102 L308,120 C308,168 292,202 256,220 C220,202 204,168 204,120 Z"
        fill="url(#hcShield)"
        stroke="#dbeafe"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M248,136 H264 V150 H278 V166 H264 V180 H248 V166 H234 V150 H248 Z" fill="#ffffff" />
    </svg>
  );
}
