"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, useTransition } from "react";
import {
  Check, Copy, ExternalLink, FileText, Globe, ImagePlus, LayoutTemplate, LoaderCircle, LocateFixed, MapPin, Plus, Rocket, Upload, X,
} from "lucide-react";
import {
  addLicenceAction, checkSlugAction, publishAction, saveBrandingAction, saveBusinessAction, saveLocationAction,
  savePharmacistAction, saveWebsiteAction, type SlugCheck, type StepState,
} from "@/app/setup-actions";
import { FormMessage } from "../form-message";
import { Field, StepForm } from "./step-form";
import { cn } from "@/lib/utils";
import { StoreHero } from "../store-hero";
import { CustomDomainCard } from "./custom-domain-card";
import { compressImage, setInputFiles } from "./compress-image";
import type { Lang } from "@/lib/i18n";
import { pickLang, t } from "@/lib/i18n";
import { STORE_TEMPLATES, type StoreTemplateId } from "@/lib/setup";

export type SetupStore = {
  status: "draft" | "live" | null;
  owner_name: string; owner_mobile: string; name: string; firm_name: string; type: string; gstin: string; terms: boolean;
  pharmacist_name: string; pharmacist_qualification: string; pharmacist_reg_no: string; pharmacist_council: string;
  pharmacist_valid_until: string; pharmacist_photo: string | null; pharmacist_cert: string | null;
  address: string; state: string; district: string; pincode: string; phone: string; whatsapp: string; emergency_phone: string;
  latitude: number | null; longitude: number | null; open_24h: boolean; hours: Array<{ closed: boolean; open: string; close: string }>;
  logo: string | null; theme_color: string; template: StoreTemplateId; show_selling_price: boolean; slug: string;
  custom_domain: string | null; domain_verified: boolean; domain_txt: string | null;
  store_photo: string | null; hero_bg: string | null; hero_card: string | null; gallery: Array<{ file: string; url: string }>;
};

function Heading({ n, title, text, lang }: { n: number; title: string; text: string; lang: Lang }) {
  const label = pickLang(lang, {
    en: `Step ${n} of 7`,
    hi: `7 में से चरण ${n}`,
    mr: `७ पैकी टप्पा ${n}`,
  });
  return (
    <div>
      <p className="text-xs font-bold tracking-widest text-brand">{label}</p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{t(title, lang)}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t(text, lang)}</p>
    </div>
  );
}

function FilePick({ name, label, accept, hint, current, image = false, required = false }: {
  name: string; label: string; accept: string; hint: string; current?: string | null; image?: boolean; required?: boolean;
}) {
  const [picked, setPicked] = useState<{ name: string; url: string | null } | null>(null);
  const preview = picked?.url ?? (image ? current : null);
  return (
    <div>
      <span className="label-pp">{label}{required && " *"}</span>
      <label className={cn(
        "flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition",
        picked ? "border-brand bg-brand-soft" : "border-input hover:border-brand hover:bg-mint",
      )}>
        {image ? (
          <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-border">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="size-full object-cover" />
            ) : <ImagePlus className="size-6 text-brand" />}
          </span>
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand ring-1 ring-border"><Upload className="size-5" /></span>
        )}
        <span className="min-w-0">
          <span className="block truncate font-semibold">{picked?.name ?? (current ? "Uploaded. Choose a file to replace it" : "Choose file")}</span>
          <span className="block text-xs text-muted-foreground">{hint}</span>
        </span>
        <input
          type="file"
          name={name}
          accept={accept}
          required={required && !current}
          className="sr-only"
          onChange={async (e) => {
            const input = e.currentTarget;
            const f = input.files?.[0];
            if (!f) { setPicked(null); return; }
            if (!image) { setPicked({ name: f.name, url: null }); return; }
            const small = await compressImage(f, 900);
            setInputFiles(input, [small]);
            setPicked({ name: f.name, url: URL.createObjectURL(small) });
          }}
        />
      </label>
      {current && !image && (
        <a href={current} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
          <FileText className="size-3.5" /> View uploaded file
        </a>
      )}
    </div>
  );
}

// ---------- 1. Business ----------

export function BusinessStep({
  s,
  types,
  lang,
  referralCode = "",
  linkedReferralCode = "",
}: {
  s: SetupStore;
  types: readonly string[];
  lang: Lang;
  referralCode?: string;
  linkedReferralCode?: string;
}) {
  const live = s.status === "live";
  return (
    <StepForm action={saveBusinessAction} live={live} lang={lang}>
      <Heading n={1} title="Business details" text="Who runs the store, and its name as on the board and on the licence." lang={lang} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="owner_name" label={t("Your full name", lang)} defaultValue={s.owner_name} autoComplete="name" />
        <Field name="owner_mobile" label={t("Your mobile number", lang)} defaultValue={s.owner_mobile} inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit mobile number" hint={t("For alerts and invoices. Not shown on your website.", lang)} />
      </div>
      <Field name="name" label={t("Store name, as on the board", lang)} defaultValue={s.name} placeholder={t("e.g. Sanjeevani Medical Hall", lang)} />
      <Field name="firm_name" label={t("Firm name, as on the drug licence", lang)} defaultValue={s.firm_name} placeholder={t("e.g. M/s Sanjeevani Medical Hall", lang)} hint={t("Often the same as the store name.", lang)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-pp" htmlFor="type">{t("Type of pharmacy", lang)} *</label>
          <select id="type" name="type" defaultValue={s.type || types[0]} className="input-pp">
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <Field name="gstin" label="GSTIN" required={false} defaultValue={s.gstin} maxLength={15} placeholder={t("Optional", lang)} className="input-pp uppercase" />
      </div>
      {linkedReferralCode ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          Partner Referral Code Linked: <span className="font-mono">{linkedReferralCode}</span>
        </div>
      ) : (
        <Field
          name="referral_code"
          label={pickLang(lang, {
            en: "Partner / Agent Referral Code (Optional)",
            hi: "पार्टनर / एजेंट रेफरल कोड (वैकल्पिक)",
            mr: "पार्टनर / एजंट रेफरल कोड (ऐच्छिक)",
          })}
          required={false}
          defaultValue={referralCode}
          maxLength={32}
          placeholder="e.g. AG-RAVI24"
          className="input-pp font-mono uppercase"
          hint={pickLang(lang, {
            en: "Enter if an agent or partner referred you, otherwise leave blank.",
            hi: "यदि किसी पार्टनर ने बताया है तो कोड डालें, वरना खाली छोड़ दें।",
            mr: "एजंट किंवा पार्टनरने सांगितले असल्यास कोड टाका, अन्यथा रिकामे सोडा.",
          })}
        />
      )}
      {!s.terms && (
        <label className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm">
          <input type="checkbox" name="terms" required className="mt-0.5 size-4 accent-[var(--brand)]" />
          <span>{t("I accept the Terms and Privacy Policy.", lang)} <Link href="/terms" target="_blank" className="font-semibold text-brand">{t("Terms", lang)}</Link> &amp; <Link href="/privacy" target="_blank" className="font-semibold text-brand">{t("Privacy Policy", lang)}</Link>.</span>
        </label>
      )}
    </StepForm>
  );
}

// ---------- 2. Licence (add form) ----------

export function AddLicenceForm({ forms, defaultHolder, defaultPremises, first, lang }: {
  forms: ReadonlyArray<{ value: string; label: string }>; defaultHolder: string; defaultPremises: string; first: boolean; lang: Lang;
}) {
  const [state, action, pending] = useActionState<StepState, FormData>(addLicenceAction, {});
  const [open, setOpen] = useState(false);
  const [reopenedAfter, setReopenedAfter] = useState<string | undefined>(undefined);
  const collapsed = !first && (!open || (state.ok !== undefined && reopenedAfter !== state.ok));
  if (collapsed) {
    return (
      <div className="space-y-3">
        <FormMessage ok={state.ok} />
        <button type="button" onClick={() => { setOpen(true); setReopenedAfter(state.ok); }} className="btn btn-outline w-full border-dashed py-3"><Plus /> {t("Add another licence", lang)}</button>
      </div>
    );
  }
  return (
    <form
      className="space-y-4 rounded-2xl border border-border bg-white p-5"
      key={state.ok}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <p className="font-bold">{first ? t("Add your drug licence", lang) : t("Add another licence", lang)}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-pp" htmlFor="form">{t("Licence form", lang)} *</label>
          <select id="form" name="form" className="input-pp" defaultValue={first ? "20" : "21"}>
            {forms.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <Field name="number" label={t("Licence number", lang)} placeholder={t("Exactly as printed", lang)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="holder" label={t("Licence holder", lang)} defaultValue={defaultHolder} />
        <Field name="premises" label={t("Licensed premises address", lang)} defaultValue={defaultPremises} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="issued_on" label={t("Date of issue", lang)} type="date" required={false} />
        <Field name="valid_until" label={t("Valid until", lang)} type="date" />
      </div>
      <FilePick name="file" label={t("Copy of the licence", lang)} accept=".pdf,.jpg,.jpeg,.png" hint={t("PDF, JPG or PNG, up to 5 MB. Kept private: only you and our verification team see it.", lang)} required />
      <FormMessage error={state.error} ok={state.ok} />
      <div className="flex gap-2">
        <button disabled={pending} className="btn btn-primary">{pending ? t("Adding…", lang) : <><Plus /> {t("Add licence", lang)}</>}</button>
        {!first && <button type="button" onClick={() => { setOpen(false); setReopenedAfter(undefined); }} className="btn btn-ghost">{t("Cancel", lang)}</button>}
      </div>
    </form>
  );
}

// ---------- 3. Pharmacist ----------

export function PharmacistStep({ s, councilDefault, lang }: { s: SetupStore; councilDefault: string; lang: Lang }) {
  return (
    <StepForm action={savePharmacistAction} live={s.status === "live"} backHref="/dashboard/setup/licence" lang={lang}>
      <Heading n={3} title="Registered pharmacist" text="The pharmacist who works at your counter. These details and the photo appear on your website." lang={lang} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="pharmacist_name" label={t("Full name", lang)} defaultValue={s.pharmacist_name} />
        <div>
          <label className="label-pp" htmlFor="pharmacist_qualification">{t("Qualification", lang)} *</label>
          <select id="pharmacist_qualification" name="pharmacist_qualification" defaultValue={s.pharmacist_qualification || "D.Pharm"} className="input-pp">
            <option value="D.Pharm">{t("D.Pharm", lang)}</option><option value="B.Pharm">{t("B.Pharm", lang)}</option><option value="M.Pharm">{t("M.Pharm", lang)}</option><option value="Pharm.D">{t("Pharm.D", lang)}</option>
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="pharmacist_reg_no" label={t("Registration number", lang)} defaultValue={s.pharmacist_reg_no} />
        <Field name="pharmacist_council" label={t("State pharmacy council", lang)} defaultValue={s.pharmacist_council || councilDefault} />
      </div>
      <Field name="pharmacist_valid_until" label={t("Registration valid until", lang)} type="date" required={false} defaultValue={s.pharmacist_valid_until} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FilePick name="photo" label={t("Pharmacist photo", lang)} accept=".jpg,.jpeg,.png,.webp" image current={s.pharmacist_photo} hint={t("Clear face photo. JPG, PNG or WebP. We resize it for you.", lang)} required />
        <FilePick name="certificate" label={t("Registration certificate", lang)} accept=".pdf,.jpg,.jpeg,.png" current={s.pharmacist_cert} hint={pickLang(lang, { en: "Required. PDF, JPG or PNG, up to 5 MB. Private.", hi: "अनिवार्य। PDF, JPG या PNG, अधिकतम 5 MB। निजी।", mr: "आवश्यक. PDF, JPG किंवा PNG, कमाल 5 MB. खाजगी." })} required />
      </div>
    </StepForm>
  );
}

// ---------- 4. Location & timings ----------

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function LocationStep({ s, states, lang }: { s: SetupStore; states: readonly string[]; lang: Lang }) {
  const [hours, setHours] = useState(s.hours);
  const [open24, setOpen24] = useState(s.open_24h);
  const [loc, setLoc] = useState<{ lat: number | null; lng: number | null }>({ lat: s.latitude, lng: s.longitude });
  const [locMsg, setLocMsg] = useState("");

  const setDay = (i: number, patch: Partial<(typeof hours)[number]>) => setHours((h) => h.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  return (
    <StepForm action={saveLocationAction} live={s.status === "live"} backHref="/dashboard/setup/pharmacist" lang={lang}>
      <Heading n={4} title="Location & timings" text="Where patients can find you, and when you are open." lang={lang} />
      <div>
        <label className="label-pp" htmlFor="address">{t("Full shop address", lang)} *</label>
        <textarea id="address" name="address" required rows={2} defaultValue={s.address} className="input-pp" placeholder="Shop no., building, street, area, landmark" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label-pp" htmlFor="state">{t("State", lang)} *</label>
          <select id="state" name="state" defaultValue={s.state || "Uttar Pradesh"} className="input-pp">
            {states.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <Field name="district" label={t("District", lang)} defaultValue={s.district} />
        <Field name="pincode" label={t("PIN code", lang)} defaultValue={s.pincode} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} title="6-digit PIN code" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field name="phone" label={t("Contact mobile", lang)} defaultValue={s.phone} inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} title="10-digit mobile number" hint={t("Shown on your website", lang)} />
        <Field name="whatsapp" label={t("WhatsApp", lang)} required={false} defaultValue={s.whatsapp} inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} placeholder={t("Optional", lang)} />
        <Field name="emergency_phone" label={t("Emergency number", lang)} required={false} defaultValue={s.emergency_phone} inputMode="numeric" maxLength={11} placeholder={t("Optional", lang)} />
      </div>

      <div className="rounded-2xl bg-muted p-4">
        <input type="hidden" name="latitude" value={loc.lat ?? ""} />
        <input type="hidden" name="longitude" value={loc.lng ?? ""} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="size-5 text-brand" />
            {loc.lat !== null ? (
              <span>{t("Map location saved", lang)} <span className="text-muted-foreground">({loc.lat.toFixed(5)}, {loc.lng?.toFixed(5)})</span></span>
            ) : (
              <span>{t("Map location not set. Directions will use your address.", lang)}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (!navigator.geolocation) { setLocMsg("This browser cannot share its location."); return; }
              setLocMsg(t("Finding your location…", lang));
              navigator.geolocation.getCurrentPosition(
                (p) => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocMsg(t("Location found. Save to keep it.", lang)); },
                () => setLocMsg(t("Location permission was not given. You can skip this.", lang)),
                { enableHighAccuracy: true, timeout: 15000 },
              );
            }}
          >
            <LocateFixed /> {t("Use my current location", lang)}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{locMsg || t("Press this while you are at the shop, so the pin is exact.", lang)}</p>
      </div>

      <div>
        <p className="label-pp">{t("Store timings", lang)} *</p>
        <label className="mb-3 flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="open_24h" checked={open24} onChange={(e) => setOpen24(e.target.checked)} className="peer sr-only" />
          <span className="relative h-6 w-11 rounded-full bg-border transition peer-checked:bg-brand after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          <span className="font-semibold">{t("Open 24×7", lang)}</span>
        </label>
        {!open24 && (
          <div className="overflow-hidden rounded-2xl border border-border">
            {hours.map((d, i) => (
              <div key={DAY_NAMES[i]} className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2.5 last:border-0">
                <span className="w-24 text-sm font-semibold">{DAY_NAMES[i]}</span>
                <input type="time" name={`day_${i}_open`} value={d.open} disabled={d.closed} onChange={(e) => setDay(i, { open: e.target.value })} className="input-pp w-32 py-1.5 disabled:opacity-40" />
                <span className="text-sm text-muted-foreground">to</span>
                <input type="time" name={`day_${i}_close`} value={d.close} disabled={d.closed} onChange={(e) => setDay(i, { close: e.target.value })} className="input-pp w-32 py-1.5 disabled:opacity-40" />
                <label className="ml-auto flex items-center gap-2 text-sm">
                  <input type="checkbox" name={`day_${i}_closed`} checked={d.closed} onChange={(e) => setDay(i, { closed: e.target.checked })} className="size-4 accent-[var(--brand)]" /> {t("Closed", lang)}
                </label>
              </div>
            ))}
            <div className="bg-muted px-4 py-2.5">
              <button type="button" onClick={() => setHours((h) => h.map((d, j) => (j === 0 ? d : { ...h[0] })))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                <Copy className="size-4" /> {t("Copy Monday's timing to all days", lang)}
              </button>
            </div>
          </div>
        )}
      </div>
    </StepForm>
  );
}

// ---------- 5. Logo & theme ----------

function HeroSlotPicker({
  label,
  name,
  removeName,
  removeLabel,
  title,
  hint,
  previewUrl,
  hasSaved,
  removed,
  onToggleRemove,
  onPick,
  maxSide,
  fallback,
}: {
  label: string;
  name: string;
  removeName: string;
  removeLabel: string;
  title: string;
  hint: string;
  previewUrl: string | null;
  hasSaved: boolean;
  removed: boolean;
  onToggleRemove: (checked: boolean) => void;
  onPick: (url: string) => void;
  maxSide: number;
  fallback: React.ReactNode;
}) {
  return (
    <div>
      <span className="label-pp">{label}</span>
      <label className={cn(
        "flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition",
        previewUrl ? "border-brand bg-brand-soft/40" : "border-input hover:border-brand hover:bg-mint",
      )}>
        <span className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-border">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="size-full object-cover" />
          ) : (
            fallback
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{title}</span>
          <span className="block text-xs text-muted-foreground">{hint}</span>
        </span>
        <input
          type="file"
          name={name}
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={async (e) => {
            const input = e.currentTarget;
            const f = input.files?.[0];
            if (!f) return;
            const small = await compressImage(f, maxSide);
            setInputFiles(input, [small]);
            onPick(URL.createObjectURL(small));
          }}
        />
      </label>
      {hasSaved && (
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name={removeName}
            checked={removed}
            onChange={(e) => onToggleRemove(e.target.checked)}
            className="size-4 accent-[var(--brand)]"
          />
          {removeLabel}
        </label>
      )}
    </div>
  );
}

export function BrandingStep({ s, colors, maxGallery: _maxGallery, lang }: { s: SetupStore; colors: ReadonlyArray<{ value: string; label: string }>; maxGallery: number; lang: Lang }) {
  void _maxGallery;
  const [color, setColor] = useState(s.theme_color);
  const [template, setTemplate] = useState<StoreTemplateId>(s.template);
  const [logoUrl, setLogoUrl] = useState<string | null>(s.logo);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [heroBgUrl, setHeroBgUrl] = useState<string | null>(s.hero_bg);
  const [removeHeroBg, setRemoveHeroBg] = useState(false);
  const [heroCardUrl, setHeroCardUrl] = useState<string | null>(s.hero_card ?? s.store_photo);
  const [removeHeroCard, setRemoveHeroCard] = useState(false);

  const shownLogo = removeLogo ? null : logoUrl;
  const shownHeroBg = removeHeroBg ? null : heroBgUrl;
  const shownHeroCard = removeHeroCard ? null : heroCardUrl;
  const hi = lang === "hi";
  const mr = lang === "mr";
  const activeTemplate = STORE_TEMPLATES.find((tpl) => tpl.value === template) ?? STORE_TEMPLATES[0];

  return (
    <StepForm action={saveBrandingAction} live={s.status === "live"} backHref="/dashboard/setup/location" lang={lang}>
      <Heading n={5} title="Photos, logo & theme" text="Make your website look like your shop. A real photo of your store builds trust at first glance." lang={lang} />

      {/* Storefront Website Template Selector (3 Templates) */}
      <div className="space-y-3 rounded-2xl border border-border bg-mint/45 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
              <LayoutTemplate className="size-4 text-brand" />
              {pickLang(lang, { en: "Choose your website template", hi: "वेबसाइट डिज़ाइन टेम्पलेट चुनें", mr: "तुमचे वेबसाइट डिझाइन टेम्प्लेट निवडा" })} *
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {pickLang(lang, {
                en: "Pick any of these 3 storefront designs for your store website — switch anytime.",
                hi: "इन 3 प्रीमियम डिज़ाइनों में से अपनी पसंद का टेम्पलेट चुनें — आप इसे कभी भी बदल सकते हैं।",
                mr: "या ३ प्रीमियम डिझाइन्सपैकी तुमच्या पसंतीचे टेम्प्लेट निवडा — तुम्ही ते कधीही बदलू शकता.",
              })}
            </p>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand ring-1 ring-border">
            {activeTemplate.badge}: {hi || mr ? activeTemplate.hiName : activeTemplate.name}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {STORE_TEMPLATES.map((tpl) => {
            const selected = template === tpl.value;
            return (
              <label
                key={tpl.value}
                className={cn(
                  "group relative flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-3.5 transition",
                  selected
                    ? "border-brand ring-2 ring-brand/20 shadow-sm"
                    : "border-border hover:border-brand/50",
                )}
              >
                <input
                  type="radio"
                  name="template"
                  value={tpl.value}
                  checked={selected}
                  onChange={() => setTemplate(tpl.value)}
                  className="sr-only"
                />
                <div>
                  {/* Miniature Template Visual Preview Header */}
                  <div
                    className="mb-3 overflow-hidden rounded-xl border p-2"
                    style={{
                      borderColor: tpl.value === "modern" ? "#DCECED" : "#cfe2fa",
                      backgroundColor: tpl.value === "modern" ? "#F6FAFA" : tpl.value === "clinical" ? "#eef6ff" : "#0d3c91",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="h-2 w-12 rounded-full"
                        style={{ backgroundColor: tpl.value === "modern" ? "#123B46" : tpl.value === "clinical" ? "#091c47" : "#ffffff" }}
                      />
                      <span
                        className="h-2 w-5 rounded-full"
                        style={{ backgroundColor: tpl.swatches[1] }}
                      />
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      <span
                        className="col-span-2 h-4 rounded-md"
                        style={{
                          backgroundColor: tpl.value === "modern" || tpl.value === "clinical" ? "#FFFFFF" : "rgba(255,255,255,0.16)",
                        }}
                      />
                      <span
                        className="h-4 rounded-md"
                        style={{ backgroundColor: tpl.value === "clinical" ? "#1772d4" : tpl.swatches[0] }}
                      />
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold tracking-wider text-brand uppercase">
                        {tpl.badge}
                      </span>
                      <p className="text-sm font-extrabold text-ink">
                        {hi || mr ? tpl.hiName : tpl.name}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-border bg-white text-transparent",
                      )}
                    >
                      <Check className="size-3 stroke-[3]" />
                    </span>
                  </div>

                  <p className="mt-1.5 inline-block rounded-full bg-brand-soft/80 px-2.5 py-0.5 text-[10.5px] font-bold text-brand">
                    {mr ? `उपयुक्त: ${tpl.hiBestFor}` : hi ? `उपयुक्त: ${tpl.hiBestFor}` : `Best for: ${tpl.bestFor}`}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                    {hi || mr ? tpl.hiDesc : tpl.desc}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                  <span className="flex items-center gap-1">
                    {tpl.swatches.map((sw) => (
                      <span
                        key={sw}
                        className="size-3 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: sw }}
                      />
                    ))}
                  </span>
                  <Link
                    href={`/s/${tpl.previewSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
                  >
                    {pickLang(lang, { en: "Live demo", hi: "डेमो देखें", mr: "लाइव्ह डेमो" })} <ExternalLink className="size-3" />
                  </Link>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Live preview, switches dynamically based on selected website template */}
      <div className="overflow-hidden rounded-2xl ring-1 ring-border">
        {template === "modern" ? (
          <div className="relative overflow-hidden border-b border-[#DCECED] bg-[#F6FAFA] p-5 sm:p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shownHeroBg || "/images/store-hero-bg.jpg"}
              alt=""
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-22"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#F6FAFA]/90 via-[#F6FAFA]/78 to-[#EFF7F7]/65" />
            <div className="relative grid items-center gap-5 sm:grid-cols-[1.2fr_0.9fr]">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  {shownLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={shownLogo} alt="" className="size-11 shrink-0 rounded-xl border border-[#DCECED] bg-white object-contain p-1" />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#087E83] text-sm font-extrabold text-white">
                      {(s.name || "S").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="rounded-full border border-[#087E83]/25 bg-[#E6F4F4] px-2.5 py-0.5 text-[11px] font-bold text-[#087E83]">
                    {t("Stock updated this week", lang)}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#123B46] sm:text-2xl">
                  {s.name || "Your store"}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#476770]">
                  {s.type || "Retail Medical Store"} · {[s.district, s.state].filter(Boolean).join(", ") || "Your address"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#087E83] px-3 py-1 text-[11px] font-bold text-white">
                    {pickLang(lang, { en: "Medicine Catalogue", hi: "दवाई कैटलॉग", mr: "औषध कॅटलॉग" })}
                  </span>
                  <span className="rounded-full border border-[#DCECED] bg-white px-3 py-1 text-[11px] font-semibold text-[#123B46]">
                    {pickLang(lang, { en: "Licence & Pharmacist", hi: "लाइसेंस व फ़ार्मासिस्ट", mr: "परवाना आणि फार्मासिस्ट" })}
                  </span>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#DCECED] bg-white p-1.5 shadow-xs">
                {shownHeroCard ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shownHeroCard} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-[#E6F4F4] text-xs font-bold text-[#087E83]">
                    {s.name || "Storefront Photo"}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : template === "clinical" ? (
          <div className="relative overflow-hidden border-b border-[#cfe2fa] bg-linear-to-br from-[#eef6ff] via-white to-[#ecfdf5] p-5 sm:p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shownHeroBg || "/images/store-hero-bg.jpg"}
              alt=""
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-22"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#eef6ff]/88 via-white/76 to-[#ecfdf5]/62" />
            <div className="relative grid items-center gap-5 sm:grid-cols-[1.2fr_0.9fr]">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  {shownLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={shownLogo} alt="" className="size-11 shrink-0 rounded-xl border border-[#cfe2fa] bg-white object-contain p-1" />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1772d4] text-sm font-extrabold text-white">
                      {(s.name || "S").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="rounded-full border border-[#bbf7d0] bg-[#e6f7ec] px-2.5 py-0.5 text-[11px] font-bold text-[#15803d]">
                    {t("Stock updated this week", lang)}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold tracking-tight text-[#091c47] sm:text-2xl">
                  {s.name || "Your store"}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#465a78]">
                  {s.type || "Hospital / Retail Pharmacy"} · {[s.district, s.state].filter(Boolean).join(", ") || "Your address"}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-[#d6e4f7] bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#0d3c91]">Form 20/21</div>
                  <div className="rounded-lg border border-[#d6e4f7] bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#15803d]">Pharmacist</div>
                  <div className="rounded-lg border border-[#d6e4f7] bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#1772d4]">PTR &amp; MRP</div>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#cfe2fa] bg-white p-1.5 shadow-xs">
                {shownHeroCard ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shownHeroCard} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-[#eef6ff] text-xs font-bold text-[#1772d4]">
                    {s.name || "Clinical Portal"}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <StoreHero
            compact
            name={s.name || "Your store"}
            type={s.type || "Retail Medical Store"}
            address={[s.district, s.state].filter(Boolean).join(", ") || "Your address"}
            theme={color}
            logoUrl={shownLogo}
            photoUrl={shownHeroCard}
            heroBgUrl={shownHeroBg}
            badges={<span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">{t("Stock updated this week", lang)}</span>}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 text-xs text-muted-foreground">
          <span>{t("Live preview of the top of your website.", lang)}</span>
          <span className="font-bold text-brand">{activeTemplate.badge}: {hi || mr ? activeTemplate.hiName : activeTemplate.name}</span>
        </div>
      </div>

      {/* Hero background image (replaces the default blue hero template) */}
      <HeroSlotPicker
        label={t("Hero background image (optional)", lang)}
        name="hero_bg"
        removeName="remove_hero_bg"
        removeLabel={t("Use default blue background again", lang)}
        title={shownHeroBg ? t("Change hero background image", lang) : t("Choose a custom hero background image", lang)}
        hint={t("JPG, PNG or WebP · replaces the blue background on your website hero", lang)}
        previewUrl={shownHeroBg}
        hasSaved={Boolean(s.hero_bg)}
        removed={removeHeroBg}
        onToggleRemove={setRemoveHeroBg}
        onPick={(url) => { setHeroBgUrl(url); setRemoveHeroBg(false); }}
        maxSide={1920}
        fallback={
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/images/store-hero-bg.jpg" alt="" className="size-full object-cover" />
        }
      />

      {/* Hero right glass card image (also used as store front photo) */}
      <HeroSlotPicker
        label={t("Hero showcase card & store front image", lang)}
        name="hero_card"
        removeName="remove_hero_card"
        removeLabel={t("Remove custom showcase card image", lang)}
        title={shownHeroCard ? t("Change hero showcase card image", lang) : t("Choose an image for the right-side hero card", lang)}
        hint={t("JPG, PNG or WebP · shown in your hero card and on store directory cards", lang)}
        previewUrl={shownHeroCard}
        hasSaved={Boolean(s.hero_card || s.store_photo)}
        removed={removeHeroCard}
        onToggleRemove={setRemoveHeroCard}
        onPick={(url) => { setHeroCardUrl(url); setRemoveHeroCard(false); }}
        maxSide={1600}
        fallback={
          <span className="flex size-full items-center justify-center bg-[#0d3b7a]/90 text-white">
            <ImagePlus className="size-5" />
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <HeroSlotPicker
          label={t("Store logo", lang)}
          name="logo"
          removeName="remove_logo"
          removeLabel={t("Remove current logo", lang)}
          title={shownLogo ? t("Change store logo", lang) : t("Choose a square image", lang)}
          hint="JPG, PNG or WebP"
          previewUrl={shownLogo}
          hasSaved={Boolean(s.logo)}
          removed={removeLogo}
          onToggleRemove={setRemoveLogo}
          onPick={(url) => { setLogoUrl(url); setRemoveLogo(false); }}
          maxSide={512}
          fallback={
            <span className="flex size-full items-center justify-center bg-brand-soft text-brand">
              <ImagePlus className="size-5" />
            </span>
          }
        />
        <div>
          <span className="label-pp">{t("Brand colour", lang)} *</span>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <label key={c.value} className="cursor-pointer" title={c.label}>
                <input type="radio" name="theme_color" value={c.value} checked={color === c.value} onChange={() => setColor(c.value)} className="peer sr-only" />
                <span className="flex size-11 items-center justify-center rounded-full ring-2 ring-transparent ring-offset-2 transition peer-checked:ring-ink" style={{ backgroundColor: c.value }}>
                  {color === c.value && <Check className="size-5 text-white" />}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm">
        <input type="checkbox" name="show_selling_price" defaultChecked={s.show_selling_price} className="mt-0.5 size-4 accent-[var(--brand)]" />
        <span><strong>{t("Show my selling price as well as the MRP", lang)}</strong><span className="block text-xs text-muted-foreground">{t("Untick to show only the MRP on your stock page.", lang)}</span></span>
      </label>
    </StepForm>
  );
}

// ---------- 6. Website address ----------

export function WebsiteStep({
  s,
  host,
  subdomainHost,
  isDev,
  lang,
}: {
  s: SetupStore;
  host: string;
  subdomainHost: string;
  isDev: boolean;
  lang: Lang;
}) {
  const [value, setValue] = useState(s.slug);
  const [check, setCheck] = useState<SlugCheck | null>(null);
  const [checking, startCheck] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = s.status === "live";

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const onChange = (v: string) => {
    setValue(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => startCheck(async () => setCheck(await checkSlugAction(v))), 400);
  };
  const changed = value !== s.slug;
  const cleanedValue = value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");

  return (
    <div>
      <StepForm action={saveWebsiteAction} live={live} backHref="/dashboard/setup/branding" lang={lang}>
        <Heading n={6} title="Website address" text="Choose a short, easy address. It goes on your QR poster." lang={lang} />
        <p className="text-xs font-bold tracking-widest text-brand uppercase">{t("Option 1 · Free Subdomain", lang)}</p>
        <div>
          <label className="label-pp" htmlFor="slug">{t("Your website address", lang)} *</label>
          <div className="flex items-stretch overflow-hidden rounded-xl border border-input bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
            <span className="flex items-center bg-muted px-3 text-sm text-muted-foreground"><Globe className="mr-1.5 size-4" /></span>
            <input id="slug" name="slug" value={value} onChange={(e) => onChange(e.target.value)} required minLength={3} maxLength={40} className="min-w-0 flex-1 px-3 py-2.5 text-[15px] font-semibold outline-none" />
            <span className="flex items-center bg-muted px-3 text-sm font-medium text-muted-foreground">.{subdomainHost}</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm">
            {checking ? (
              <><LoaderCircle className="size-4 animate-spin text-muted-foreground" /> {t("Checking…", lang)}</>
            ) : check && check.slug === cleanedValue ? (
              check.available ? (
                <span className="flex items-center gap-1.5 font-semibold text-[oklch(0.42_0.13_145)]"><Check className="size-4" /> {check.slug}.{subdomainHost} {t("is free", lang)}</span>
              ) : (
                <span className="flex flex-wrap items-center gap-1.5 text-red-700">
                  <X className="size-4" /> {check.reason}
                  {check.suggestion && (
                    <button type="button" onClick={() => onChange(check.suggestion!)} className="font-semibold text-brand underline">{t("Use", lang)} {check.suggestion}</button>
                  )}
                </span>
              )
            ) : (
              <span className="text-muted-foreground">{t("Letters, numbers and hyphens only. Example: guptamedical", lang)}</span>
            )}
          </p>
          {cleanedValue && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("Also works at:", lang)} <span className="font-mono">{host}/s/{cleanedValue}</span>
            </p>
          )}
        </div>
        {live && changed && (
          <label className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <input type="checkbox" name="confirm_change" className="mt-0.5 size-4 accent-[var(--brand)]" />
            {t("I understand my old QR posters will stop working and I will print a new one.", lang)}
          </label>
        )}
      </StepForm>

      <CustomDomainCard
        domain={s.custom_domain}
        verified={s.domain_verified}
        txtToken={s.domain_txt}
        isDev={isDev}
        lang={lang}
      />
    </div>
  );
}

// ---------- 7. Publish ----------

export function PublishForm({ blocked, label, lang }: { blocked: boolean; label?: string; lang: Lang }) {
  const [state, action, pending] = useActionState<StepState, FormData>(publishAction, {});
  return (
    <form action={action} className="space-y-4">
      <label className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm">
        <input type="checkbox" name="declaration" required disabled={blocked} className="mt-0.5 size-4 accent-[var(--brand)]" />
        <span>{t("I declare that the details and documents I have given are true and belong to my store, and that I will keep my stock and prices up to date every week.", lang)}</span>
      </label>
      <FormMessage error={state.error} />
      <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
        <Link href="/dashboard/setup/website" className="btn btn-outline">{t("Back", lang)}</Link>
        <button disabled={pending || blocked} className="btn btn-lg btn-saffron">{pending ? t("Publishing…", lang) : <><Rocket /> {label ?? t("Publish my website", lang)}</>}</button>
      </div>
    </form>
  );
}
