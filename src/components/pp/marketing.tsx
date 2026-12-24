import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Check, CheckCircle2, Clock, FileSpreadsheet, KeyRound, Lock, MailCheck, QrCode, Rocket, Search, ShieldCheck, Smartphone, Store,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { pickLang, type Lang } from "@/lib/i18n";
import { Step01Otp3D, Step02Store3D, Step03Upload3D, Step04LiveLaptop3D } from "./step-icons-3d";

/** Tilted 3D-styled phone preview with floating Counter QR & Stock published badges matching the hero reference. */
export function PhoneMockup() {
  const rows: Array<[string, string, string]> = [
    ["Paracetamol 650", "₹30.50", "₹27.45"],
    ["Azithromycin 500", "₹119.50", "₹107.55"],
    ["Pantoprazole 40", "₹155.00", "₹139.50"],
    ["Cetirizine 10", "₹22.00", "₹19.80"],
  ];
  return (
    <div className="relative mx-auto w-[280px] py-4 sm:w-[305px] lg:mr-14">
      {/* Soft glow behind phone */}
      <div className="pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(56,146,245,0.28),rgba(46,158,58,0.12),transparent)] blur-2xl" />

      {/* Subtle medical cross watermarks */}
      <svg aria-hidden="true" viewBox="0 0 60 60" className="pointer-events-none absolute top-0 -left-16 -z-10 size-12 text-[#b4d4f8]/80">
        <path d="M22 6h16v16h16v16H38v16H22V38H6V22h16z" fill="currentColor" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 60 60" className="pointer-events-none absolute bottom-20 -left-20 -z-10 size-10 text-[#b4d4f8]/65">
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

      {/* Glossy tilted phone frame */}
      <div className="relative rounded-[2.7rem] border-[8px] border-[#0f172a] bg-[#0f172a] p-[2px] shadow-[0_36px_70px_-20px_rgba(13,59,122,0.48)] ring-2 ring-slate-300/80 transition-transform duration-300 lg:rotate-[2.5deg]">
        <div className="overflow-hidden rounded-[2.1rem] bg-white">
          {/* Status bar + dynamic island */}
          <div className="flex items-center justify-between bg-[#0a2d66] px-5 pt-3 pb-1.5 text-[10px] font-semibold text-white/90">
            <span>9:41</span>
            <span className="h-3.5 w-16 rounded-full bg-black" />
            <span className="tracking-tighter">5G</span>
          </div>

          {/* Browser subdomain bar */}
          <div className="border-b border-white/10 bg-[#0a2d66] px-3.5 pb-2.5">
            <div className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[10px] text-white/90">
              <Lock className="size-2.5 shrink-0 text-[#4ade80]" />
              <span className="truncate font-mono">sanjeevani.pharmaparichay.com</span>
            </div>
          </div>

          {/* Store banner */}
          <div className="bg-[#0d3b86] bg-linear-to-br from-[#0e428f] to-[#082b62] px-4 py-3.5 text-white">
            <div className="flex items-start justify-between gap-2">
              <div className="pl-1">
                <p className="text-base font-extrabold leading-tight">Medical Hall</p>
                <p className="mt-0.5 text-[11px] text-white/80">Sanjeevani</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1e9e49] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                <span className="size-1.5 rounded-full bg-white" /> Open
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                <BadgeCheck className="size-3" /> Verified
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                <Clock className="size-3" /> Stock Fresh
              </span>
            </div>
          </div>

          {/* Licence & Pharmacist tiles */}
          <div className="grid grid-cols-2 gap-2 p-3">
            <div className="rounded-xl border border-[#d6e6fb] bg-[#eef5ff] p-2.5">
              <p className="text-[9px] font-bold tracking-wider text-[#0d3b7a] uppercase">Drug licence</p>
              <p className="mt-0.5 truncate font-mono text-[10px] font-bold text-ink">UP00/20/2024/XXXX</p>
            </div>
            <div className="rounded-xl border border-[#ccecd6] bg-[#ebf9ef] p-2.5">
              <p className="text-[9px] font-bold tracking-wider text-[#1e8842] uppercase">Pharmacist</p>
              <p className="mt-0.5 truncate text-[10px] font-bold text-ink">Anita Verma, B.Pharm</p>
            </div>
          </div>

          {/* Search + medicine table */}
          <div className="px-3 pb-4">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-muted-foreground">
              <Search className="size-3" /> Search medicine stock…
            </div>
            <table className="mt-2.5 w-full text-[11px]">
              <thead>
                <tr className="text-left text-[9px] tracking-wider text-muted-foreground uppercase">
                  <th className="py-1 font-semibold">Medicine</th>
                  <th className="font-semibold">MRP</th>
                  <th className="text-right font-semibold">Price</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([m, mrp, p]) => (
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
      </div>

      {/* Floating Counter QR badge — offset left so Medical Hall remains completely clear */}
      <div className="absolute top-28 -left-4 z-10 hidden items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(13,59,122,0.28)] backdrop-blur md:top-32 md:-left-36 md:flex lg:top-auto lg:-bottom-4 lg:-left-10 xl:top-36 xl:bottom-auto xl:-left-40">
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

      {/* Floating Stock published badge — bottom-right */}
      <div className="absolute right-0 bottom-10 z-10 hidden items-center gap-2 rounded-2xl border border-white/90 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(13,59,122,0.28)] backdrop-blur md:-right-16 md:flex lg:-right-4 xl:-right-14">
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

export const STEPS = [
  {
    Icon: MailCheck,
    img: "/images/step-01.jpg",
    pill: "Secure & Easy",
    tone: "blue" as const,
    time: "1 min",
    tag: "Zero passwords",
    title: "Log in with OTP",
    text: "Just your e-mail. Enter the 6-digit code and start right away.",
  },
  {
    Icon: Store,
    img: "/images/step-02.jpg",
    pill: "Quick Setup",
    tone: "green" as const,
    time: "5 min",
    tag: "Guided 7-step form",
    title: "Fill store details",
    text: "Name, address, drug licence and pharmacist in simple clean screens.",
  },
  {
    Icon: FileSpreadsheet,
    img: "/images/step-03.jpg",
    pill: "Auto Sync",
    tone: "blue" as const,
    time: "2 min",
    tag: "Auto column match",
    title: "Upload your stock",
    text: "Drop Excel or CSV from your billing software — columns match automatically.",
  },
  {
    Icon: Rocket,
    img: "/images/step-04.jpg",
    pill: "Go Live",
    tone: "green" as const,
    time: "Instant",
    tag: "QR + Live search",
    title: "Your website is live",
    text: "Share your link, print the counter QR poster, and appear in public search.",
  },
];

export function StepsStrip({ lang = "en" }: { lang?: Lang } = {}) {
  const steps =
    lang === "mr"
      ? [
          { ...STEPS[0], pill: "सुरक्षित आणि सोपे", title: "OTP ने लॉग इन करा", text: "फक्त तुमचा ई-मेल टाका. ६-अंकी कोड प्रविष्ट करा आणि लगेच सुरू करा." },
          { ...STEPS[1], pill: "जलद सेटअप", title: "स्टोअर माहिती भरा", text: "नाव, पत्ता, औषध परवाना आणि फार्मासिस्ट तपशील सोप्या फॉर्ममध्ये भरा." },
          { ...STEPS[2], pill: "ऑटो सिंक", title: "स्टॉक अपलोड करा", text: "तुमच्या बिलिंग सॉफ्टवेअरमधून Excel किंवा CSV अपलोड करा — कॉलम आपोआप जुळतील." },
          { ...STEPS[3], pill: "लाइव्ह व्हा", title: "तुमची वेबसाइट लाइव्ह आहे", text: "लिंक शेअर करा, काउंटर QR पोस्टर प्रिंट करा आणि सार्वजनिक शोधात दिसा." },
        ]
      : lang === "hi"
        ? [
            { ...STEPS[0], pill: "सुरक्षित और आसान", title: "OTP से लॉग इन करें", text: "बस अपना ई-मेल डालें। 6-अंकों का कोड दर्ज करें और तुरंत शुरू करें।" },
            { ...STEPS[1], pill: "तेज़ सेटअप", title: "दुकान की जानकारी भरें", text: "नाम, पता, ड्रग लाइसेंस और फार्मासिस्ट की जानकारी आसान स्क्रीन में भरें।" },
            { ...STEPS[2], pill: "ऑटो सिंक", title: "स्टॉक अपलोड करें", text: "अपने बिलिंग सॉफ्टवेयर से Excel या CSV अपलोड करें — कॉलम अपने आप मैच होंगे।" },
            { ...STEPS[3], pill: "लाइव हों", title: "आपकी वेबसाइट लाइव है", text: "लिंक शेयर करें, काउंटर QR पोस्टर प्रिंट करें, और पब्लिक सर्च में दिखें।" },
          ]
        : STEPS;

  return (
    <div className="relative pt-5">
      <ol className="relative grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => {
          const isLast = i === steps.length - 1;
          const isGreenBottom = s.tone === "green";
          const StepGraphic = [Step01Otp3D, Step02Store3D, Step03Upload3D, Step04LiveLaptop3D][i] ?? Step01Otp3D;
          return (
            <li
              key={s.title}
              className="group relative flex flex-col rounded-3xl border border-white/95 bg-white/95 text-center shadow-[0_20px_50px_-24px_rgba(13,59,122,0.22)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:shadow-[0_28px_60px_-24px_rgba(13,59,122,0.3)]"
            >
              {/* Floating circular number badge at top-center */}
              <span
                className={`absolute -top-5 left-1/2 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full text-sm font-extrabold text-white ring-4 ring-white ${
                  isLast
                    ? "bg-[#16a34a] bg-linear-to-b from-[#22c55e] to-[#15803d] shadow-[0_8px_18px_-4px_rgba(22,163,74,0.45)]"
                    : "bg-[#0d3c91] bg-linear-to-b from-[#1d75db] to-[#0b3888] shadow-[0_8px_18px_-4px_rgba(13,60,145,0.45)]"
                }`}
              >
                0{i + 1}
              </span>

              {/* Main card body */}
              <div className="flex flex-1 flex-col items-center px-5 pt-8 pb-5">
                <div className="flex h-28 w-full items-center justify-center rounded-2xl bg-white">
                  <StepGraphic />
                </div>

                <h3 className="mt-3 text-[17px] font-extrabold tracking-tight text-[#091c47]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4b607e] sm:text-[13px]">
                  {s.text}
                </p>
              </div>

              {/* Bottom tinted pill strip */}
              <div
                className={`flex items-center justify-center gap-1.5 rounded-b-3xl border-t px-4 py-2.5 text-xs font-bold ${
                  isGreenBottom
                    ? "border-[#dcf3e4] bg-linear-to-b from-[#f6fcf8] to-[#e7f8ed] text-[#15803d]"
                    : "border-[#e6effb] bg-linear-to-b from-[#f7faff] to-[#ebf3ff] text-[#0d3c91]"
                }`}
              >
                <CheckCircle2
                  className={`size-3.5 ${
                    isGreenBottom ? "fill-[#16a34a] text-white" : "fill-[#1772d4] text-white"
                  }`}
                />
                <span>{s.pill}</span>
              </div>

              {/* Circular arrow connector between cards */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-5.5 z-20 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#d6e4f7] bg-white text-[#0d3c91] shadow-[0_8px_20px_-6px_rgba(13,59,122,0.22)] lg:flex"
                >
                  <ArrowRight className="size-4" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export const DISCLOSURES = [
  "Store name, drug licence numbers and licence holder",
  "Address of the licensed premises",
  "Registered pharmacist: name, qualification, registration number",
  "Medicine stock with MRP and selling price, updated every week",
  "Store timings and contact number",
  "Website link and QR code displayed at the counter",
];

export function SectionHeading({ eyebrow, title, text, center = false, as = "h2" }: { eyebrow: string; title: string; text?: string; center?: boolean; as?: "h1" | "h2" }) {
  const Tag = as;
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-saffron" />
        {eyebrow}
      </p>
      <Tag className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-balance text-ink sm:text-4xl">{title}</Tag>
      {text && <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">{text}</p>}
    </div>
  );
}

export function CtaBand({ lang = "en" }: { lang?: Lang } = {}) {
  return (
    <section className="container-pp py-16">
      <div className="relative overflow-hidden rounded-3xl border border-[#d6e4f7] bg-[#f4f8ff] bg-linear-to-br from-white via-[#f3f8ff] to-[#ebf8f0] px-6 py-12 shadow-[0_24px_64px_-32px_rgba(13,59,122,0.22)] sm:px-12 sm:py-14">
        <div className="absolute inset-x-0 top-0 h-1 bg-[#0d3c91] bg-linear-to-r from-[#0d3c91] via-[#1772d4] to-[#1e9e49]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#dbeafe]/75 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#dcfce7]/75 blur-3xl"
        />
        <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ccebd6] bg-[#e6f7ec] px-3.5 py-1 text-xs font-bold text-[#1e8842]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#1e9e49]" />
              {pickLang(lang, {
                en: "Launch in 10 minutes · Simple paid plans",
                hi: "10 मिनट में लॉन्च · आसान प्लान",
                mr: "१० मिनिटांत लॉन्च · सोपे प्लॅन",
              })}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-balance text-[#091c47] sm:text-4xl">
              {lang === "mr" ? (
                <>
                  तुमच्या मेडिकल स्टोअरची वेबसाइट{" "}
                  <span className="text-[#1772d4]">आजच लाइव्ह करा</span>
                </>
              ) : lang === "hi" ? (
                <>
                  अपने मेडिकल स्टोर की वेबसाइट{" "}
                  <span className="text-[#1772d4]">आज ही लाइव करें</span>
                </>
              ) : (
                <>
                  Make your medical store&apos;s website{" "}
                  <span className="text-[#1772d4]">live today</span>
                </>
              )}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465a78]">
              {pickLang(lang, {
                en: `First ${BRAND.trialDays} days free on subdomain. No developer, no server, no hassle.`,
                hi: `पहले ${BRAND.trialDays} दिन सबडोमेन पर मुफ़्त। न कोई डेवलपर, न सर्वर, न कोई झंझट।`,
                mr: `सबडोमेनवर पहिले ${BRAND.trialDays} दिवस मोफत. कोणताही डेव्हलपर नाही, सर्व्हर नाही, कटकट नाही.`,
              })}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#0d3c91]">
              {pickLang(lang, {
                en: `${BRAND.name}: Create your medical store website today`,
                hi: `${BRAND.nameHi}: आज ही अपने मेडिकल स्टोर की वेबसाइट बनाएं`,
                mr: `${BRAND.nameMr}: आजच तुमच्या मेडिकल स्टोअरची वेबसाइट बनवा`,
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="btn btn-lg shrink-0 bg-[#1e9e49] bg-linear-to-r from-[#1e9e49] to-[#16873c] text-white shadow-[0_14px_30px_-12px_rgba(30,158,73,0.55)] hover:brightness-105"
            >
              <KeyRound /> {pickLang(lang, { en: "Register your store", hi: "अपनी दुकान पंजीकृत करें", mr: "तुमचे स्टोअर नोंदवा" })}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustRow({ lang = "en" }: { lang?: Lang } = {}) {
  const items =
    lang === "mr"
      ? [
          { Icon: ShieldCheck, label: "परवाना आणि फार्मासिस्ट प्रमाणित" },
          { Icon: QrCode, label: "स्वतःचे सबडोमेन आणि काउंटर QR" },
          { Icon: Smartphone, label: "कोणत्याही फोनवर चालते" },
        ]
      : lang === "hi"
        ? [
            { Icon: ShieldCheck, label: "लाइसेंस व फार्मासिस्ट सत्यापित" },
            { Icon: QrCode, label: "अपना सबडोमेन व काउंटर QR" },
            { Icon: Smartphone, label: "हर फ़ोन पर चलता है" },
          ]
        : [
            { Icon: ShieldCheck, label: "Licence & pharmacist verified" },
            { Icon: QrCode, label: "Own subdomain & counter QR" },
            { Icon: Smartphone, label: "Works on any phone" },
          ];
  return (
    <ul className="grid gap-3 pt-1 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-300/75">
      {items.map(({ Icon, label }, i) => (
        <li
          key={label}
          className={`flex items-center gap-2.5 text-xs font-semibold text-ink/85 sm:text-[13px] ${i > 0 ? "sm:pl-4" : ""} ${i < items.length - 1 ? "sm:pr-4" : ""}`}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#e6f7ec] text-[#1e9e49]">
            <Icon className="size-4" />
          </span>
          <span className="leading-snug">{label}</span>
        </li>
      ))}
    </ul>
  );
}
