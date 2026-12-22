import Link from "next/link";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AlertCircle, ArrowRight, BadgeCheck, Camera, CheckCircle2, CreditCard, ExternalLink, FileText, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { BRAND, displayUrl, formatDate, SITE_URL } from "@/lib/brand";
import { subdomainUrl } from "@/lib/domains";
import { getLicences, getStoreByOwner, hasActiveTrial, hasPaidPlan, STATES, STORE_TYPES } from "@/lib/stores";
import { getStoreReferral } from "@/lib/referrals";
import { calculatePlanQuote, isRazorpayConfigured, isReferralDiscountEligible } from "@/lib/payments";
import { LICENCE_FORMS, MAX_GALLERY, missingForPublish, SETUP_STEPS, STORE_TEMPLATES, storeHours, THEME_COLORS, type StepKey, type StoreTemplateId } from "@/lib/setup";
import { fileUrl, galleryFiles } from "@/lib/uploads";
import { continueFromLicenceAction, deleteLicenceAction } from "@/app/setup-actions";
import {
  AddLicenceForm, BrandingStep, BusinessStep, LocationStep, PharmacistStep, PublishForm, WebsiteStep, type SetupStore,
} from "@/components/pp/setup/steps";
import { PayPlanButton } from "@/components/pp/razorpay-checkout";
import { FormMessage } from "@/components/pp/form-message";
import { getLang } from "@/app/get-lang";
import { pickLang, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Params = Promise<{ step: string }>;
type SP = Promise<{ saved?: string; need?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const key = (await params).step;
  const step = SETUP_STEPS.find((s) => s.key === key);
  const lang = await getLang();
  return { title: step ? `${t(step.title, lang)} · Pharma Parichay` : "Setup" };
}

export default async function SetupStepPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const key = (await params).step as StepKey;
  const { saved, need } = await searchParams;
  if (!SETUP_STEPS.some((s) => s.key === key)) notFound();

  const user = await requireUser();
  const store = await getStoreByOwner(user.id);
  if (!store && key !== "business") redirect("/dashboard/setup/business");
  if (store?.status === "live" && key === "publish") redirect("/dashboard");
  const [licences, referral, hasRefEligible, jar] = await Promise.all([
    store ? getLicences(store.id) : Promise.resolve([]),
    store ? getStoreReferral(store.id) : Promise.resolve(null),
    store ? isReferralDiscountEligible(store.id) : Promise.resolve(false),
    cookies(),
  ]);
  const cookieRef = jar.get("pp_ref")?.value ?? "";
  const resolvedTemplate: StoreTemplateId =
    STORE_TEMPLATES.some((tpl) => tpl.value === store?.template)
      ? (store?.template as StoreTemplateId)
      : store?.slug === "arogya-wellness-chemist"
        ? "modern"
        : store?.slug === "medlife-hospital-pharmacy"
          ? "clinical"
          : "classic";

  const s: SetupStore = {
    status: store?.status ?? null,
    owner_name: store?.owner_name ?? "",
    owner_mobile: store?.owner_mobile ?? "",
    name: store?.name ?? "",
    firm_name: store?.firm_name ?? "",
    type: store?.type ?? "",
    gstin: store?.gstin ?? "",
    terms: !!store?.terms_accepted_at,
    pharmacist_name: store?.pharmacist_name ?? "",
    pharmacist_qualification: store?.pharmacist_qualification ?? "D.Pharm",
    pharmacist_reg_no: store?.pharmacist_reg_no ?? "",
    pharmacist_council: store?.pharmacist_council ?? "",
    pharmacist_valid_until: store?.pharmacist_valid_until ?? "",
    pharmacist_photo: fileUrl(store?.pharmacist_photo),
    pharmacist_cert: fileUrl(store?.pharmacist_cert),
    address: store?.address ?? "",
    state: store?.state ?? "Uttar Pradesh",
    district: store?.district ?? "",
    pincode: store?.pincode ?? "",
    phone: store?.phone || store?.owner_mobile || "",
    whatsapp: store?.whatsapp ?? "",
    emergency_phone: store?.emergency_phone ?? "",
    latitude: store?.latitude ?? null,
    longitude: store?.longitude ?? null,
    open_24h: store?.open_24h === 1,
    hours: store ? storeHours(store) : [],
    logo: fileUrl(store?.logo_file),
    theme_color: store?.theme_color ?? THEME_COLORS[0].value,
    template: resolvedTemplate,
    show_selling_price: store ? store.show_selling_price === 1 : true,
    slug: store?.slug ?? "",
    custom_domain: store?.custom_domain ?? null,
    domain_verified: store?.domain_verified === 1,
    domain_txt: store?.domain_txt ?? null,
    store_photo: fileUrl(store?.store_photo),
    hero_bg: fileUrl(store?.hero_bg),
    hero_card: fileUrl(store?.hero_card),
    gallery: galleryFiles(store?.gallery_json).map((f) => ({ file: f, url: fileUrl(f)! })),
  };
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const subdomainHost = subdomainUrl("x", SITE_URL).replace(/^https?:\/\/x\./, "");
  const isDev = process.env.NODE_ENV !== "production";
  const lang = await getLang();

  return (
    <div className="card-pp p-4 sm:p-8">
      {saved && <div className="mb-5"><FormMessage ok={t("Saved. Your website is updated.", lang)} /></div>}

      {key === "business" && (
        <BusinessStep
          s={s}
          types={STORE_TYPES}
          lang={lang}
          referralCode={cookieRef}
          linkedReferralCode={referral?.agent_code ?? ""}
        />
      )}

      {key === "licence" && store && (() => {
        return (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold tracking-widest text-brand">{t("Step", lang)} 2 {t("of", lang)} 7</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{t("Drug licence", lang)}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{t("Add every licence of this premises exactly as printed. Retail stores usually have both Form 20 and Form 21.", lang)}</p>
            </div>
            {need && licences.length === 0 && <FormMessage error={t("Add at least one licence to continue.", lang)} />}
            {licences.length > 0 && (
              <ul className="space-y-3">
                {licences.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-mint p-4 ring-1 ring-border sm:gap-4">
                    <span className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-extrabold whitespace-nowrap text-brand ring-1 ring-border">{l.form}</span>
                    <div className="min-w-0 flex-1">
                      {l.number && <p className="font-mono text-sm font-bold break-all">{l.number}</p>}
                      <p className="text-xs text-muted-foreground">
                        {[
                          l.holder,
                          `valid until ${formatDate(l.valid_until)}`,
                          l.issued_on ? `issued ${formatDate(l.issued_on)}` : null,
                        ].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {l.file && (
                      <a href={fileUrl(l.file)!} target="_blank" rel="noopener noreferrer" className="btn btn-ghost px-3 text-xs"><FileText /> {t("Copy", lang)}</a>
                    )}
                    <form action={deleteLicenceAction}>
                      <input type="hidden" name="id" value={l.id} />
                      <button className="btn btn-ghost px-3 text-xs text-red-700 hover:bg-red-50" aria-label={`Remove licence ${l.number}`}><Trash2 /> {t("Remove", lang)}</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <AddLicenceForm forms={LICENCE_FORMS} defaultHolder={store.owner_name ?? ""} defaultPremises={store.address} first={licences.length === 0} lang={lang} />
            <p className="text-xs text-muted-foreground">{t("Our team checks each licence. The \"Licence verified\" badge appears on your website after that check. Changing a licence later removes the badge until it is checked again.", lang)}</p>
            <form action={continueFromLicenceAction} className="flex items-center justify-between gap-3 border-t border-border pt-5">
              <Link href="/dashboard/setup/business" className="btn btn-outline">{t("Back", lang)}</Link>
              <button disabled={licences.length === 0} className="btn btn-lg btn-primary">{store.status === "live" ? t("Done", lang) : t("Continue", lang)} <ArrowRight /></button>
            </form>
          </div>
        );
      })()}

      {key === "pharmacist" && <PharmacistStep s={s} councilDefault={`${s.state} State Pharmacy Council`} lang={lang} />}
      {key === "location" && <LocationStep s={s} states={STATES} lang={lang} />}
      {key === "branding" && <BrandingStep s={s} colors={THEME_COLORS} maxGallery={MAX_GALLERY} lang={lang} />}
      {key === "website" && <WebsiteStep s={s} host={host} subdomainHost={subdomainHost} isDev={isDev} lang={lang} />}

      {key === "publish" && store && (() => {
        const missing = missingForPublish(store, licences.length);
        const rows: Array<[string, string, StepKey]> = [
          [t("Store", lang), `${store.name} (${store.type})`, "business"],
          [t("Firm", lang), store.firm_name ?? "—", "business"],
          [t("Licences", lang), licences.map((l) => `Form ${l.form}: ${l.number}`).join(", ") || "—", "licence"],
          [t("Pharmacist", lang), store.pharmacist_name ? `${store.pharmacist_name}, ${store.pharmacist_qualification}, ${store.pharmacist_reg_no}` : "—", "pharmacist"],
          [t("Address", lang), store.address ? `${store.address}, ${store.district}, ${store.state} ${store.pincode}` : "—", "location"],
          [t("Contact", lang), store.phone || "—", "location"],
          [t("Template", lang), (() => {
            const tpl = STORE_TEMPLATES.find((x) => x.value === resolvedTemplate) ?? STORE_TEMPLATES[0];
            return `${tpl.badge} · ${lang === "hi" || lang === "mr" ? tpl.hiName : tpl.name}`;
          })(), "branding"],
          [t("Website", lang), displayUrl(store.slug, store.custom_domain, store.domain_verified), "website"],
        ];
        return (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold tracking-widest text-brand">{t("Step", lang)} 7 {t("of", lang)} 7</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{t("Check and publish", lang)}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{t("Your website goes live the moment you publish. You can change any detail later.", lang)}</p>
            </div>
            {missing.length > 0 ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="flex items-center gap-2 font-bold text-red-800"><AlertCircle className="size-5" /> {t("Still needed before you can publish", lang)}</p>
                <ul className="mt-3 space-y-2">
                  {missing.map((m) => (
                    <li key={m.text} className="flex items-center justify-between gap-3 text-sm">
                      <span>{m.text}</span>
                      <Link href={`/dashboard/setup/${m.step}`} className="font-semibold text-brand hover:underline">{t("Fix it →", lang)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="flex items-center gap-2 rounded-2xl bg-saffron-soft p-4 font-semibold text-[oklch(0.42_0.13_145)]"><CheckCircle2 className="size-5" /> {t("Everything required is filled. You are ready to publish.", lang)}</p>
            )}
            {!store.store_photo && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <span className="flex items-center gap-2"><Camera className="size-5 shrink-0" /> <span><strong>{t("Add a photo of your shop.", lang)}</strong> {t("Websites with a real store photo look more trustworthy. You can publish without it.", lang)}</span></span>
                <Link href="/dashboard/setup/branding" className="btn btn-outline bg-white">{t("Add photo", lang)}</Link>
              </div>
            )}
            <dl className="divide-y divide-border rounded-2xl ring-1 ring-border">
              {rows.map(([k, v, step]) => (
                <div key={k} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-4 py-3 text-sm">
                  <dt className="w-28 text-muted-foreground">{k}</dt>
                  <dd className="min-w-0 flex-1 font-semibold break-words">{v}</dd>
                  <Link href={`/dashboard/setup/${step}`} className="text-xs font-semibold text-brand hover:underline">{t("Edit", lang)}</Link>
                </div>
              ))}
            </dl>
            <Link href={`/s/${store.slug}?preview=1`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><ExternalLink className="size-4" /> {t("Preview my website", lang)}</Link>
            {(() => {
              const planExp = store.plan_expires_at;
              const hasPaid = hasPaidPlan(store);
              const hasTrial = hasActiveTrial(store);
              const canStartTrial = !hasPaid && !store.trial_ends_at;
              const hasRef = hasRefEligible;
              const halfQ = calculatePlanQuote("half_yearly", hasRef);
              const yearQ = calculatePlanQuote("yearly", hasRef);
              const rzpReady = isRazorpayConfigured();

              if (hasPaid) {
                return (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
                      <BadgeCheck className="size-5 text-emerald-700" />
                      Plan active until {formatDate(planExp)} — ready to publish your website!
                    </div>
                    <PublishForm blocked={missing.length > 0} lang={lang} />
                  </div>
                );
              }

              if (hasTrial) {
                return (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
                      <BadgeCheck className="size-5 text-emerald-700" />
                      {BRAND.trialDays}-Day Free Trial active until {formatDate(store.trial_ends_at)} — ready to publish your website!
                    </div>
                    <PublishForm blocked={missing.length > 0} lang={lang} />
                  </div>
                );
              }

              return (
                <div className="space-y-5">
                  {canStartTrial && (
                    <div className="space-y-4 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="flex items-center gap-2 text-base font-extrabold text-emerald-950">
                            <CheckCircle2 className="size-5 text-emerald-700" />
                            {pickLang(lang, {
                              en: `Start ${BRAND.trialDays}-Day Free Trial on Subdomain`,
                              hi: `${BRAND.trialDays}-दिन का मुफ़्त ट्रायल (सबडोमेन)`,
                              mr: `${BRAND.trialDays}-दिवसांचा मोफत ट्रायल (सबडोमेन)`,
                            })}
                          </p>
                          <p className="mt-0.5 text-xs text-emerald-900/80">
                            {pickLang(lang, {
                              en: `Go live on yourstore.${BRAND.domain} for ${BRAND.trialDays} days with ₹0 upfront. Custom domain requires the ₹${BRAND.priceYearly}/year plan.`,
                              hi: `बिना किसी भुगतान के ${BRAND.trialDays} दिनों के लिए yourstore.${BRAND.domain} पर लाइव करें। कस्टम डोमेन के लिए ₹${BRAND.priceYearly}/साल प्लान आवश्यक है।`,
                              mr: `कोणत्याही पेमेंटशिवाय ${BRAND.trialDays} दिवसांसाठी yourstore.${BRAND.domain} वर लाइव्ह व्हा. कस्टम डोमेनसाठी ₹${BRAND.priceYearly}/वर्ष प्लॅन आवश्यक आहे.`,
                            })}
                          </p>
                        </div>
                        <span className="chip chip-green">₹0 · {BRAND.trialDays} Days</span>
                      </div>
                      <PublishForm
                        blocked={missing.length > 0}
                        label={pickLang(lang, {
                          en: `Start ${BRAND.trialDays}-Day Free Trial & Publish`,
                          hi: `${BRAND.trialDays}-दिन फ्री ट्रायल शुरू करें और पब्लिश करें`,
                          mr: `${BRAND.trialDays}-दिवस मोफत ट्रायल सुरू करा आणि प्रकाशित करा`,
                        })}
                        lang={lang}
                      />
                    </div>
                  )}

                  <div className="space-y-4 rounded-2xl border border-brand/25 bg-brand-soft/35 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-2 text-base font-extrabold text-ink">
                          <CreditCard className="size-5 text-brand" />{" "}
                          {canStartTrial
                            ? "Or Activate a 1-Year Paid Plan Directly"
                            : "Trial Ended — Choose a 1-Year Plan to Publish Website"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {hasRef
                            ? `Partner code ${referral?.agent_code} applied — instant referral discount included!`
                            : "Choose 1 Year Subdomain or 1 Year Custom Domain plan. Includes WhatsApp tech support & onboarding."}
                        </p>
                      </div>
                      <span className={`chip ${rzpReady ? "chip-green" : "chip-amber"}`}>
                        {rzpReady ? "Razorpay Secure" : "Local Test Checkout"}
                      </span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="card-pp flex flex-col justify-between bg-white p-4">
                        <div>
                          <p className="text-xs font-bold text-brand uppercase">1 Year · Subdomain Plan</p>
                          <p className="mt-1 text-2xl font-extrabold text-ink">
                            ₹{halfQ.totalAmount.toLocaleString("en-IN")}
                            <span className="ml-1 text-xs font-normal text-muted-foreground">(incl. GST · {BRAND.trialDays}-day trial)</span>
                          </p>
                          {hasRef && <p className="text-xs font-semibold text-emerald-700">₹{halfQ.discountAmount} referral discount applied</p>}
                        </div>
                        <div className="mt-4">
                          <PayPlanButton planType="half_yearly" label={`Pay ₹${halfQ.totalAmount.toLocaleString("en-IN")}`} variant="outline" />
                        </div>
                      </div>
                      <div className="card-pp flex flex-col justify-between bg-white p-4 ring-2 ring-brand">
                        <div>
                          <p className="text-xs font-bold text-brand uppercase">1 Year · Custom Domain Plan</p>
                          <p className="mt-1 text-2xl font-extrabold text-ink">
                            ₹{yearQ.totalAmount.toLocaleString("en-IN")}
                            <span className="ml-1 text-xs font-normal text-muted-foreground">(incl. GST · No {BRAND.trialDays}-day trial)</span>
                          </p>
                          {hasRef && <p className="text-xs font-semibold text-emerald-700">₹{yearQ.discountAmount} referral discount applied</p>}
                        </div>
                        <div className="mt-4">
                          <PayPlanButton planType="yearly" label={`Pay ₹${yearQ.totalAmount.toLocaleString("en-IN")}`} variant="primary" />
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Need help? Contact {BRAND.supportEmail}. Once payment completes, click Publish below to go live.
                    </p>
                    {!canStartTrial && <PublishForm blocked={true} lang={lang} />}
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
    </div>
  );
}
