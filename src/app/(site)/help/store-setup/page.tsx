import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  Check,
  CircleHelp,
  ClipboardList,
  Download,
  FileBadge,
  FileSpreadsheet,
  Globe,
  Info,
  KeyRound,
  Mail,
  MapPin,
  Palette,
  Printer,
  QrCode,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  UserRound,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { t, type Lang } from "@/lib/i18n";
import { getLang } from "@/app/get-lang";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { PrintButton } from "@/components/pp/print-button";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/help/store-setup");
}

const MACRO_STAGES = [
  { num: "1", title: "Keep ready", text: "Licences, pharmacist details & stock file", href: "#checklist" },
  { num: "2", title: "Sign in with OTP", text: "Passwordless e-mail verification", href: "#login" },
  { num: "3", title: "Set up in 7 steps", text: "Saved step by step in ~15 minutes", href: "#register" },
  { num: "4", title: "Update stock weekly", text: "Upload Excel/CSV & print QR poster", href: "#stock" },
];

const TOC: { id: string; num: string; label: string }[] = [
  { id: "checklist", num: "1", label: "Keep these ready" },
  { id: "login", num: "2", label: "Sign in with OTP" },
  { id: "register", num: "3", label: "7-step store setup" },
  { id: "publish", num: "4", label: "Your live website" },
  { id: "qr", num: "5", label: "QR counter poster" },
  { id: "stock", num: "6", label: "Weekly stock upload" },
  { id: "plans", num: "7", label: "Plans & pricing" },
  { id: "faq", num: "8", label: "Common questions" },
  { id: "support", num: "9", label: "Need help?" },
];

const CHECKLIST_GROUPS = [
  {
    Icon: Building2,
    title: "You and your store",
    items: [
      "Your name and active mobile number",
      "An active e-mail address for OTP login & alerts",
      "Store name (on your board) and firm name (on licence)",
      "Pharmacy type (Retail, Wholesale, 24×7, Jan Aushadhi…)",
      "GSTIN (optional — add if registered)",
    ],
  },
  {
    Icon: FileBadge,
    title: "Drug licence",
    items: [
      "Licence form (Form 20, 21, 20B, 21B, 20F, 20G, 20A or 21A)",
      "Licence number, holder name & licensed premises",
      "Issue date and valid expiry date",
      "Clear PDF, JPG or PNG copy (up to 5 MB each)",
    ],
  },
  {
    Icon: UserRound,
    title: "Registered pharmacist",
    items: [
      "Pharmacist full name and qualification (D.Pharm / B.Pharm)",
      "State council name, registration number & validity",
      "Front-facing face photo (JPG, PNG or WebP, under 2 MB)",
      "Registration certificate copy (optional, speeds up review)",
    ],
  },
  {
    Icon: MapPin,
    title: "Address, timings & website",
    items: [
      "Full shop address with PIN code, district & state",
      "Customer contact, WhatsApp & emergency phone numbers",
      "Opening and closing hours for each day (or 24×7)",
      "Store front photo + up to 4 inside photos (recommended)",
      "Square logo image (optional) & preferred website slug",
    ],
  },
  {
    Icon: FileSpreadsheet,
    title: "Weekly stock file",
    items: [
      "This week's closing stock exported from billing software",
      "Accepted formats: Excel (.xlsx) or CSV (up to 8 MB)",
      "Columns: Medicine name, batch, expiry, MRP, sale rate & stock",
      "7-day free trial included on Subdomain — no card needed to start",
    ],
  },
];

const SETUP_STEPS = [
  {
    Icon: Building2,
    title: "Business details",
    text: "Enter your name, mobile number, the store name on your shop board, the exact firm name on your drug licence, pharmacy type and GSTIN (if applicable). Accept the terms once.",
    tip: "The firm name should match your drug licence word for word.",
    screenshot: "/guide/step-1-business.webp",
    alt: "Step 1: Business details form on Pharma Parichay",
  },
  {
    Icon: FileBadge,
    title: "Drug licence",
    text: "Add each licence one by one: form type, licence number, holder name, premises, issue date, validity and a scanned copy or clear photo. You can add multiple licences.",
    tip: "An expired licence cannot be added. Renew it first, then upload the active copy.",
    screenshot: "/guide/step-2-licence.webp",
    alt: "Step 2: Drug licence upload form on Pharma Parichay",
  },
  {
    Icon: UserRound,
    title: "Registered pharmacist",
    text: "Enter the pharmacist's details and upload a clear front-facing photo. Uploading the registration certificate is optional, but helps our verification team approve faster.",
    tip: "The photo and registration number appear publicly; the certificate stays private.",
    screenshot: "/guide/step-3-pharmacist.webp",
    alt: "Step 3: Registered pharmacist details on Pharma Parichay",
  },
  {
    Icon: MapPin,
    title: "Location & timings",
    text: "Fill in your address, WhatsApp and emergency numbers. Stand inside your shop and tap 'Use my current location' for an exact map pin. Set daily hours or mark 24×7.",
    tip: "Use 'Copy Monday's timing to all days' and adjust only Sunday or half-days.",
    screenshot: "/guide/step-4-location.webp",
    alt: "Step 4: Store location and weekly timings on Pharma Parichay",
  },
  {
    Icon: Palette,
    title: "Photos, logo & theme",
    text: "Upload your shop-front photo (shown in your website hero), up to 4 inside-store photos, your logo and a brand colour. A live preview shows how your page will look.",
    tip: "Take daylight landscape photos with your shop board clearly visible and no customer faces.",
    screenshot: "/guide/step-5-branding.webp",
    alt: "Step 5: Photos, logo and brand colour preview on Pharma Parichay",
  },
  {
    Icon: Globe,
    title: "Website address",
    text: "Choose a short, memorable address like guptamedical. We check availability instantly and suggest alternatives if your first choice is already taken.",
    tip: "Pick carefully: this address is printed on your counter QR poster.",
    screenshot: "/guide/step-6-website.webp",
    alt: "Step 6: Website address slug checker on Pharma Parichay",
  },
  {
    Icon: Rocket,
    title: "Check & publish",
    text: "Review all details on one summary screen. Any missing required item is highlighted with a direct 'Fix it' link. Tick the declaration and publish your store.",
    tip: "Use 'Preview my website' before publishing — only you can see drafts.",
    screenshot: "/guide/step-7-publish.webp",
    alt: "Step 7: Review and publish store screen on Pharma Parichay",
  },
];

const LIVE_SHOWCASE = [
  {
    Icon: Store,
    title: "Public store mini-website",
    text: "Patients see your verified status, live Open/Closed badge, Call, WhatsApp, Directions & Emergency buttons, pharmacist card, store gallery, licences and timings.",
    badge: "/s/your-store",
    screenshot: "/guide/store-public.webp",
    alt: "Live public store website on desktop",
  },
  {
    Icon: Smartphone,
    title: "Phone & bilingual ready",
    text: "Designed for patients scanning your counter QR on any phone, with clean English and Hindi support so everyone can read timings, pharmacist info and medicine availability.",
    badge: "EN / हिं",
    screenshot: "/guide/store-mobile.webp",
    alt: "Live public store website on mobile phone",
  },
];

const FAQ: [string, string][] = [
  [
    "Do I have to finish all 7 steps in one sitting?",
    "No. Each step is saved when you click Save & continue. Log in again anytime and you will land directly on your first unfinished step.",
  ],
  [
    "Who can see my drug licence copy and pharmacist certificate?",
    "Only you and the Pharma Parichay verification team. Uploaded licence copies and certificates are private and never shown on your public store website.",
  ],
  [
    "Is my store visible to the public before I publish?",
    "No. Until you complete Step 7 and publish, your store stays a private draft that only you (and admins) can preview.",
  ],
  [
    "Can I edit store details or photos after publishing?",
    "Yes. Use the 'Edit store details' links on your dashboard anytime. Updates appear on your live website immediately.",
  ],
  [
    "My billing software exports different column names. Will it still work?",
    "Yes. Common column names (Item Name, Batch, Exp, MRP, Sale Rate, Closing Stock…) are detected automatically. If any column is unusual, you map it once and we remember it for future uploads.",
  ],
  [
    "Which expiry date formats are supported in Excel/CSV?",
    "03/27, 03-2027, 2027-03, 31/03/2027, Mar-27, MAR 2027 and standard Excel date cells.",
  ],
];

export default async function StoreSetupGuide() {
  const lang = (await getLang()) as Lang;

  return (
    <div className="bg-mint">
      {/* Hero Overview */}
      <section className="relative overflow-hidden bg-brand-deep text-white">
        <div className="capsule-bg absolute inset-0 opacity-25" />
        <div className="container-pp relative py-12 sm:py-16">
          <p className="eyebrow text-saffron">{t("Store setup guide", lang)}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t("Your store online in 7 simple steps", lang)}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
            {t("Everything you need to know to register your medical store on", lang)} {BRAND.name}{" "}
            {t("from the documents to keep ready to your first weekly stock upload.", lang)}
          </p>

          {/* 4-Stage Macro Strip */}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MACRO_STAGES.map((stage) => (
              <a
                key={stage.num}
                href={stage.href}
                className="group rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs transition hover:border-white/30 hover:bg-white/15"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-saffron text-xs font-extrabold text-white">
                    {stage.num}
                  </span>
                  <span className="font-bold text-white">{t(stage.title, lang)}</span>
                </div>
                <p className="mt-1.5 text-xs text-white/75">{t(stage.text, lang)}</p>
              </a>
            ))}
          </div>

          <div className="no-print mt-7 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-lg btn-saffron">
              {t("Start registration", lang)} <ArrowRight />
            </Link>
            <a href="#checklist" className="btn btn-lg bg-white text-brand-deep hover:bg-brand-soft">
              {t("Keep these ready", lang)}
            </a>
          </div>
        </div>
      </section>

      {/* Two-Column Documentation Shell */}
      <div className="container-pp py-10 lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:py-12">
        {/* Sticky Left Sidebar TOC */}
        <aside className="no-print mb-8 lg:sticky lg:top-24 lg:mb-0">
          <div className="card-pp p-5">
            <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">
              {t("Contents", lang)}
            </p>
            <nav className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {TOC.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink/85 transition hover:bg-brand-soft hover:text-brand-deep"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[11px] font-extrabold text-brand">
                    {item.num}
                  </span>
                  <span className="truncate">{t(item.label, lang)}</span>
                </a>
              ))}
            </nav>
            <div className="mt-4 border-t border-border pt-4">
              <PrintButton
                label={t("Print this guide", lang)}
                className="btn-outline w-full justify-center"
              />
            </div>
          </div>
        </aside>

        {/* Main Lifecycle Article */}
        <article className="min-w-0 space-y-14">
          {/* PART 1: Keep these ready */}
          <section id="checklist" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 1", lang)}
              Icon={ClipboardList}
              title={t("Before you register: keep these ready", lang)}
              subtitle={t("About 15 minutes is enough if you have these documents and details at hand.", lang)}
            />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {CHECKLIST_GROUPS.map(({ Icon, title, items }, idx) => (
                <div
                  key={title}
                  className={`card-pp p-5 ${idx === CHECKLIST_GROUPS.length - 1 ? "md:col-span-2" : ""}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-bold text-ink">{t(title, lang)}</h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded bg-saffron-soft text-[oklch(0.42_0.13_145)]">
                          <Check className="size-3 stroke-[2.75]" />
                        </span>
                        <span>{t(item, lang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* PART 2: Sign in with OTP */}
          <section id="login" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 2", lang)}
              Icon={KeyRound}
              title={t("Sign in or register with e-mail OTP", lang)}
              subtitle={t("No password to remember. New and existing store owners use the exact same login screen.", lang)}
            />
            <div className="mt-6 space-y-4">
              <div className="card-pp grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_1fr] lg:items-center">
                <div className="flex gap-4">
                  <StepBadge num={1} />
                  <div>
                    <h3 className="text-lg font-bold text-ink">{t("Open the login page & enter your e-mail", lang)}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {t("Visit", lang)} <Link href="/login" className="font-semibold text-brand hover:underline">/login</Link>{" "}
                      {t("and type your store e-mail address. New owners are routed straight to Step 1 of setup; returning owners go to their dashboard.", lang)}
                    </p>
                  </div>
                </div>
                <ScreenshotFrame src="/guide/login-email.webp" alt="Pharma Parichay e-mail login screen" zoomLabel={t("Click to zoom", lang)} />
              </div>

              <div className="card-pp grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_1fr] lg:items-center">
                <div className="flex gap-4">
                  <StepBadge num={2} />
                  <div>
                    <h3 className="text-lg font-bold text-ink">{t("Enter the 6-digit OTP", lang)}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {t("Check your inbox (and spam folder) for the 6-digit verification code. Enter it to sign in — it expires in 10 minutes.", lang)}
                    </p>
                  </div>
                </div>
                <ScreenshotFrame src="/guide/login-otp.webp" alt="Pharma Parichay 6-digit OTP verification screen" zoomLabel={t("Click to zoom", lang)} />
              </div>

              <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-600" />
                <p>
                  <strong>{t("Security note:", lang)}</strong>{" "}
                  {t("No", lang)} {BRAND.name} {t("employee will ever ask for your OTP or ask for money outside your logged-in account.", lang)}
                </p>
              </div>
            </div>
          </section>

          {/* PART 3: 7-Step Store Setup */}
          <section id="register" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 3", lang)}
              Icon={Sparkles}
              title={t("Set up your store in 7 steps", lang)}
              subtitle={t("Every step saves automatically when you press Save & continue. You can pause anytime and resume later.", lang)}
            />
            <ol className="mt-6 space-y-4">
              {SETUP_STEPS.map(({ Icon, title, text, tip, screenshot, alt }, i) => (
                <li
                  key={title}
                  className="card-pp grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_1fr] lg:items-center"
                >
                  <div className="flex gap-4">
                    <StepBadge num={i + 1} />
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                        <Icon className="size-5 shrink-0 text-brand" />
                        {t(title, lang)}
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{t(text, lang)}</p>
                      <p className="mt-3 rounded-xl bg-saffron-soft px-3 py-2 text-xs font-medium text-[oklch(0.35_0.1_145)]">
                        <strong>{t("Tip:", lang)}</strong> {t(tip, lang)}
                      </p>
                    </div>
                  </div>
                  <ScreenshotFrame src={screenshot} alt={alt} zoomLabel={t("Click to zoom", lang)} />
                </li>
              ))}
            </ol>
          </section>

          {/* PART 4: Your website is live */}
          <section id="publish" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 4", lang)}
              Icon={Rocket}
              title={t("Your store website & dashboard are live", lang)}
              subtitle={t("Once you publish in Step 7, your store appears in search and gets its own public URL.", lang)}
            />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {LIVE_SHOWCASE.map(({ Icon, title, text, badge, screenshot, alt }, i) => (
                <div key={title} className="card-pp flex flex-col justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-bold text-brand">
                        <span className="flex size-6 items-center justify-center rounded-full bg-brand text-xs font-extrabold text-white">
                          {i + 1}
                        </span>
                        <Icon className="size-4" />
                      </span>
                      <span className="chip chip-green">{badge}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-ink">{t(title, lang)}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{t(text, lang)}</p>
                  </div>
                  <ScreenshotFrame src={screenshot} alt={alt} zoomLabel={t("Click to zoom", lang)} />
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 text-sm text-brand-deep">
              <Info className="mt-0.5 size-5 shrink-0 text-brand" />
              <p>
                {t("Need to change timings, pharmacist or photos later? Open your dashboard and use the", lang)}{" "}
                <strong>{t("Edit store details", lang)}</strong>{" "}
                {t("links — changes reflect on your live website immediately. Updating a drug licence resets the verified badge until our team reviews the new copy.", lang)}
              </p>
            </div>
          </section>

          {/* PART 5: QR Counter Poster */}
          <section id="qr" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 5", lang)}
              Icon={QrCode}
              title={t("Get the QR poster for your shop counter", lang)}
              subtitle={t("Let walk-in patients scan your counter QR to verify licences, check timings and browse stock.", lang)}
            />
            <div className="mt-6 card-pp grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_1fr] lg:items-center">
              <div className="flex gap-4">
                <StepBadge num={1} />
                <div>
                  <h3 className="text-lg font-bold text-ink">{t("Print or save your A4 / A5 counter poster", lang)}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {t("From your dashboard, open", lang)} <strong>{t("Print counter poster", lang)}</strong>.{" "}
                    {t("Choose A4 or A5 size, print in colour or save as PDF, and place it near your billing counter. You can also download the standalone", lang)}{" "}
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">qr.svg</code>{" "}
                    {t("for signboards, carry bags and printed bills.", lang)}
                  </p>
                </div>
              </div>
              <ScreenshotFrame src="/guide/qr-poster.webp" alt="A4 / A5 QR counter poster preview on Pharma Parichay" zoomLabel={t("Click to zoom", lang)} />
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border border-border bg-white p-4 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-5 shrink-0 text-brand" />
              <p>
                {t("Your QR code points permanently to your store address. When you upload new stock every week, you do", lang)}{" "}
                <strong className="text-ink">{t("not", lang)}</strong>{" "}
                {t("need to print a new poster.", lang)}
              </p>
            </div>
          </section>

          {/* PART 6: Weekly Stock Upload */}
          <section id="stock" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 6", lang)}
              Icon={FileSpreadsheet}
              title={t("Update your stock every week", lang)}
              subtitle={t("Keep your compliance score at 100% and appear under 'Fresh stock' filters in patient searches.", lang)}
            />
            <div className="mt-6 space-y-4">
              <div className="card-pp p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-brand font-extrabold text-white">
                      A
                    </span>
                    <h3 className="text-lg font-bold text-ink">{t("Upload Excel (.xlsx) or CSV from Dashboard", lang)}</h3>
                  </div>
                  <span className="chip chip-saffron">{t("Most stores", lang)}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("Open your dashboard, choose your exported stock file (up to 8 MB) and click", lang)}{" "}
                  <strong className="text-ink">{t("Upload & publish", lang)}</strong>.{" "}
                  {t("Expired batches and 'Total' summary rows are skipped automatically, negative stock becomes 0, and selling rates above MRP are capped at MRP.", lang)}
                </p>
                <div className="no-print mt-4 flex flex-wrap gap-3">
                  <a
                    href="/sample-stock.csv"
                    download
                    className="btn btn-outline text-xs"
                  >
                    <Download /> {t("Download sample stock CSV", lang)}
                  </a>
                </div>
              </div>

              <div className="card-pp p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft font-extrabold text-brand-deep">
                      B
                    </span>
                    <h3 className="text-lg font-bold text-ink">{t("Keep your compliance score at 100%", lang)}</h3>
                  </div>
                  <span className="chip chip-green">{t("Dashboard checklist", lang)}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("Your dashboard tracks 6 compliance signals: fresh weekly stock, active drug licence, verified licence badge, pharmacist photo, valid registration and shop map pin. Click any incomplete item to fix it right away.", lang)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Fresh stock", "Valid licence", "Verified badge", "Pharmacist photo", "Valid reg.", "Map pin"].map((pill) => (
                    <span key={pill} className="chip chip-saffron">
                      <ShieldCheck className="size-3.5" /> {t(pill, lang)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* PART 7: Plans & Pricing */}
          <section id="plans" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 7", lang)}
              Icon={BadgeCheck}
              title={t("Plans & pricing", lang)}
              subtitle={t("Every new medical store starts with a 7-day free trial on subdomain — no credit card required.", lang)}
            />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="card-pp p-5 sm:p-6">
                <div className="flex gap-3">
                  <StepBadge num={1} />
                  <div>
                    <h3 className="font-bold text-ink">{t("7 days free trial (Subdomain)", lang)}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t("Register, verify your licences, publish your store website on subdomain, print your QR poster and upload weekly stock completely free for 7 days. Custom domain plans start directly at ₹999/year with no 7-day trial.", lang)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card-pp p-5 sm:p-6">
                <div className="flex gap-3">
                  <StepBadge num={2} />
                  <div>
                    <h3 className="font-bold text-ink">
                      ₹{BRAND.priceHalfYearly.toLocaleString("en-IN")} – ₹{BRAND.priceYearly.toLocaleString("en-IN")}/{t("year", lang)} + 18% GST
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t("1-year Subdomain plan (₹499 + GST) or 1-year Custom Domain plan (₹999 + GST, no 7-day trial).", lang)}{" "}
                      <Link href="/plans" className="font-semibold text-brand hover:underline">
                        {t("View full plans", lang)} →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PART 8: Common Questions */}
          <section id="faq" className="scroll-mt-24">
            <SectionPartHeader
              part={t("PART 8", lang)}
              Icon={CircleHelp}
              title={t("Common questions", lang)}
              subtitle={t("Quick answers for medical store owners getting started.", lang)}
            />
            <div className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
              {FAQ.map(([q, a], i) => (
                <details key={i} className="group p-5" open={i === 0}>
                  <summary className="cursor-pointer font-bold text-ink marker:text-brand">
                    {t(q, lang)}
                  </summary>
                  <p className="mt-2 text-sm text-muted-foreground">{t(a, lang)}</p>
                </details>
              ))}
            </div>
          </section>

          {/* PART 9: Need help & Fraud warning */}
          <section id="support" className="scroll-mt-24 space-y-5">
            <SectionPartHeader
              part={t("PART 9", lang)}
              Icon={Mail}
              title={t("Need help?", lang)}
              subtitle={t("Include your store name and registered e-mail when writing to our support team.", lang)}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="card-pp card-hover p-5"
              >
                <Mail className="size-6 text-brand" />
                <h3 className="mt-3 font-bold text-ink">{t("E-mail support", lang)}</h3>
                <p className="mt-1 text-sm font-medium text-brand">{BRAND.supportEmail}</p>
              </a>
              <Link href="/s/sanjeevani-care-pharmacy" className="card-pp card-hover p-5">
                <Store className="size-6 text-brand" />
                <h3 className="mt-3 font-bold text-ink">{t("Sample store", lang)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t("See a live store website", lang)} →</p>
              </Link>
              <Link href="/for-store-owners" className="card-pp card-hover p-5">
                <Camera className="size-6 text-brand" />
                <h3 className="mt-3 font-bold text-ink">{t("For store owners", lang)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t("Explore all features", lang)} →</p>
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-brand">
              <Link href="/plans" className="hover:underline">{t("Plans & pricing", lang)}</Link>
              <Link href="/terms" className="hover:underline">{t("Terms & Conditions", lang)}</Link>
              <Link href="/privacy" className="hover:underline">{t("Privacy Policy", lang)}</Link>
            </div>

            <div className="flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
              <p>
                <strong>{t("Beware of fraud:", lang)}</strong>{" "}
                {BRAND.name} {t("never asks for your OTP, password or UPI transfer over phone or WhatsApp. Always manage your store and payments only inside your official login.", lang)}
              </p>
            </div>

            <div className="no-print card-pp flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-ink">{t("Ready to put your store online?", lang)}</h2>
                <p className="text-sm text-muted-foreground">
                  {t("Start free for 7 days on Subdomain — takes about 10 minutes.", lang)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/login" className="btn btn-lg btn-primary">
                  {t("Register my store", lang)} <ArrowRight />
                </Link>
                <Link href="/s/sanjeevani-care-pharmacy" className="btn btn-lg btn-outline">
                  <Printer /> {t("See a sample", lang)}
                </Link>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}

function SectionPartHeader({
  part,
  Icon,
  title,
  subtitle,
}: {
  part: string;
  Icon: typeof ClipboardList;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-sm">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xs font-extrabold tracking-[0.14em] text-saffron uppercase">{part}</p>
        <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function StepBadge({ num }: { num: number }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-white">
      {num}
    </span>
  );
}

function ScreenshotFrame({ src, alt, zoomLabel }: { src: string; alt: string; zoomLabel: string }) {
  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      title={zoomLabel}
      className="group relative block overflow-hidden rounded-xl border border-border bg-white shadow-xs transition hover:border-brand/50 hover:shadow-md"
    >
      <Image
        src={src}
        alt={alt}
        width={1280}
        height={800}
        loading="lazy"
        className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
      />
      <span className="no-print absolute right-2.5 bottom-2.5 rounded-full bg-brand-deep/85 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
        {zoomLabel}
      </span>
    </a>
  );
}
