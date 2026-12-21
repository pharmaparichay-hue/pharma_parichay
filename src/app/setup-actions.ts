"use server";

import crypto from "node:crypto";
import { resolve4, resolveCname, resolveTxt } from "node:dns/promises";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Db, Collection } from "mongodb";
import { getDbAndEnsureSeed } from "@/lib/db";
import { nextId } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { cleanCustomDomain, CNAME_TARGET, SERVER_IP } from "@/lib/domains";
import { BRAND } from "@/lib/brand";
import { getLicences, getStoreByOwner, hasActiveTrial, hasPaidPlan, STATES, STORE_TYPES, type StoreListItem } from "@/lib/stores";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { sendStoreLiveEmail } from "@/lib/notifications";
import { getAgentByCode, linkStoreToAgentCode } from "@/lib/referrals";
import {
  cleanSlug, DAYS, LICENCE_FORMS, missingForPublish, RESERVED_SLUGS, SETUP_STEPS, stepsDone, STORE_TEMPLATES, THEME_COLORS, type StepKey,
} from "@/lib/setup";
import { slugify } from "@/lib/seed";

export type StepState = { error?: string; ok?: string };

const PHONE_RE = /^[6-9]\d{9}$/;
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Loose collection handle so numeric surrogate ids pass type-checks. */
function col(db: Db, name: string): Collection<any> {
  return db.collection(name) as unknown as Collection<any>;
}

function field(form: FormData, key: string, max = 200): string {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

function fileField(form: FormData, key: string): File | null {
  const f = form.get(key);
  return f instanceof File && f.size > 0 ? f : null;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function ownerStore(): Promise<StoreListItem | undefined> {
  const user = await requireUser();
  return getStoreByOwner(user.id);
}

async function requireOwnerStore(): Promise<StoreListItem> {
  const store = await ownerStore();
  if (!store) redirect("/dashboard/setup/business");
  return store;
}

async function setStepsDone(storeId: number, done: Set<StepKey>) {
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: storeId }, { $set: { steps_done: [...done].join(",") } });
}

async function markStep(storeId: number, key: StepKey) {
  const db = await getDbAndEnsureSeed();
  const store = (await col(db, "stores").findOne({ _id: storeId })) as any;
  const done = stepsDone(store ?? {});
  done.add(key);
  await setStepsDone(storeId, done);
}

function nextStep(key: StepKey): string {
  const i = SETUP_STEPS.findIndex((s) => s.key === key);
  return `/dashboard/setup/${SETUP_STEPS[Math.min(i + 1, SETUP_STEPS.length - 1)].key}`;
}

function afterSave(store: StoreListItem, key: StepKey): never {
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
  if (store.status === "live") redirect(`/dashboard/setup/${key}?saved=1`);
  redirect(nextStep(key));
}

async function uniqueSlug(base: string, exceptId?: number): Promise<string> {
  const db = await getDbAndEnsureSeed();
  const root = cleanSlug(slugify(base)) || "medical-store";
  let slug = RESERVED_SLUGS.has(root) ? `${root}-store` : root;
  for (let n = 2; ; n++) {
    const row = await col(db, "stores").findOne({ slug });
    if (!row || row._id === exceptId) return slug;
    slug = `${root}-${n}`;
  }
}

// ---------- Step 1: business ----------

export async function saveBusinessAction(_: StepState, form: FormData): Promise<StepState> {
  const user = await requireUser();
  const existing = await getStoreByOwner(user.id);
  const v = {
    owner_name: field(form, "owner_name", 100),
    owner_mobile: field(form, "owner_mobile", 10),
    name: field(form, "name", 120),
    firm_name: field(form, "firm_name", 160),
    type: field(form, "type"),
    gstin: field(form, "gstin", 15).toUpperCase(),
    referral_code: field(form, "referral_code", 32).toUpperCase(),
  };
  if (!v.owner_name || !v.name || !v.firm_name) return { error: "Fill your name, the store name and the firm name." };
  if (!PHONE_RE.test(v.owner_mobile)) return { error: "Enter your 10-digit mobile number." };
  if (!STORE_TYPES.includes(v.type as (typeof STORE_TYPES)[number])) return { error: "Choose the type of pharmacy." };
  if (v.gstin && !GSTIN_RE.test(v.gstin)) return { error: "The GSTIN does not look right. It has 15 characters, e.g. 09ABCDE1234F1Z5. Leave it empty if you are not registered." };
  const termsNow = form.get("terms") === "on";
  if (!existing?.terms_accepted_at && !termsNow) return { error: "Please accept the Terms and Privacy Policy to continue." };
  if (v.referral_code) {
    const agent = await getAgentByCode(v.referral_code);
    if (!agent) return { error: "Referral code not found. Leave it blank if you do not have one." };
    if (agent.user_id === user.id) return { error: "You cannot use your own agent referral code." };
  }

  const db = await getDbAndEnsureSeed();
  const storesCol = col(db, "stores");

  if (!existing) {
    const id = await nextId("stores");
    const now = new Date().toISOString();
    await storesCol.insertOne({
      _id: id,
      owner_id: user.id,
      slug: await uniqueSlug(v.name, undefined),
      name: v.name,
      type: v.type,
      phone: v.owner_mobile,
      whatsapp: null,
      address: "",
      district: "",
      state: "Uttar Pradesh",
      pincode: "",
      licence_20: "",
      licence_21: null,
      licence_holder: "",
      licence_valid_until: "",
      licence_verified: 0,
      pharmacist_name: "",
      pharmacist_qualification: "D.Pharm",
      pharmacist_reg_no: "",
      pharmacist_council: "",
      open_time: "09:00",
      close_time: "21:00",
      sunday_open: null,
      sunday_close: null,
      open_24h: 0,
      is_sample: 0,
      trial_ends_at: null,
      created_at: now,
      status: "draft",
      owner_name: v.owner_name,
      owner_mobile: v.owner_mobile,
      firm_name: v.firm_name,
      gstin: v.gstin || null,
      emergency_phone: null,
      latitude: null,
      longitude: null,
      hours_json: null,
      logo_file: null,
      theme_color: null,
      template: "classic",
      show_selling_price: 1,
      pharmacist_photo: null,
      pharmacist_cert: null,
      pharmacist_valid_until: null,
      steps_done: "business",
      terms_accepted_at: now,
      published_at: null,
      column_map: null,
      store_photo: null,
      hero_bg: null,
      hero_card: null,
      gallery_json: "[]",
    });
    if (v.referral_code) {
      await linkStoreToAgentCode(id, user.id, v.referral_code);
    }
    redirect(nextStep("business"));
  }

  if (v.referral_code) {
    await linkStoreToAgentCode(existing.id, user.id, v.referral_code);
  }
  await storesCol.updateOne(
    { _id: existing.id },
    { $set: { owner_name: v.owner_name, owner_mobile: v.owner_mobile, name: v.name, firm_name: v.firm_name, type: v.type, gstin: v.gstin || null }, $setOnInsert: {} },
  );
  await storesCol.updateOne({ _id: existing.id }, { $set: { terms_accepted_at: existing.terms_accepted_at ?? new Date().toISOString() } });
  await markStep(existing.id, "business");
  afterSave(existing, "business");
}

// ---------- Step 2: licences ----------

async function syncLicenceColumns(storeId: number) {
  const list = await getLicences(storeId);
  const main = list.find((l) => ["20", "20B", "20F", "20G", "20A"].includes(l.form)) ?? list[0];
  const second = list.find((l) => ["21", "21B", "21A"].includes(l.form));
  const db = await getDbAndEnsureSeed();
  const update: any = {
    licence_20: main?.number ?? "",
    licence_21: second?.number ?? null,
    licence_holder: main?.holder ?? "",
    licence_valid_until: main?.valid_until ?? "",
  };
  if (list.length === 0) update.licence_verified = 0;
  await col(db, "stores").updateOne({ _id: storeId }, { $set: update });
}

export async function addLicenceAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const v = {
    form: field(form, "form", 10),
    number: field(form, "number", 60),
    holder: field(form, "holder", 120),
    premises: field(form, "premises", 300),
    issued_on: field(form, "issued_on", 10),
    valid_until: field(form, "valid_until", 10),
  };
  if (!LICENCE_FORMS.some((f) => f.value === v.form)) return { error: "Choose the licence form." };
  if (!v.number || !v.holder || !v.premises) return { error: "Fill the licence number, licence holder and licensed premises." };
  if (!DATE_RE.test(v.valid_until)) return { error: "Enter the 'valid until' date." };
  if (v.valid_until < today()) return { error: "This licence has expired. Only a valid licence can be added." };
  if (v.issued_on && (!DATE_RE.test(v.issued_on) || v.issued_on > today())) return { error: "The date of issue cannot be in the future." };

  const db = await getDbAndEnsureSeed();
  const dup = await col(db, "licences").findOne({ store_id: store.id, form: v.form, number: v.number });
  if (dup) return { error: "This licence is already added." };
  const copy = fileField(form, "file");
  if (!copy) return { error: "Upload a copy of the licence (PDF, JPG or PNG)." };
  const saved = await saveUpload(store.id, copy, "document", "The licence copy", 5);
  if (!saved.ok) return { error: saved.error };

  const id = await nextId("licences");
  await col(db, "licences").insertOne({
    _id: id,
    store_id: store.id,
    form: v.form,
    number: v.number,
    holder: v.holder,
    premises: v.premises,
    issued_on: v.issued_on || null,
    valid_until: v.valid_until,
    file: saved.file,
  });
  // A changed licence needs a fresh check by the team.
  await col(db, "stores").updateOne({ _id: store.id, status: "live" }, { $set: { licence_verified: 0 } });
  await syncLicenceColumns(store.id);
  await markStep(store.id, "licence");
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
  return { ok: `Licence ${v.number} added.` };
}

export async function deleteLicenceAction(form: FormData) {
  const store = await requireOwnerStore();
  const id = Number(form.get("id"));
  const db = await getDbAndEnsureSeed();
  const row = (await col(db, "licences").findOne({ _id: id, store_id: store.id })) as any;
  if (!row) return;
  await col(db, "licences").deleteOne({ _id: id });
  deleteUpload(row.file);
  await syncLicenceColumns(store.id);
  if ((await getLicences(store.id)).length === 0) {
    const done = stepsDone(store);
    done.delete("licence");
    await setStepsDone(store.id, done);
  }
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
}

export async function continueFromLicenceAction() {
  const store = await requireOwnerStore();
  if ((await getLicences(store.id)).length === 0) redirect("/dashboard/setup/licence?need=1");
  redirect(store.status === "live" ? "/dashboard" : nextStep("licence"));
}

// ---------- Step 3: pharmacist ----------

export async function savePharmacistAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const v = {
    name: field(form, "pharmacist_name", 120),
    qualification: field(form, "pharmacist_qualification", 20),
    reg: field(form, "pharmacist_reg_no", 60),
    council: field(form, "pharmacist_council", 120),
    valid: field(form, "pharmacist_valid_until", 10),
  };
  if (!v.name || !v.reg || !v.council) return { error: "Fill the pharmacist's name, registration number and pharmacy council." };
  if (!["D.Pharm", "B.Pharm", "M.Pharm", "Pharm.D"].includes(v.qualification)) return { error: "Choose the qualification." };
  if (v.valid && (!DATE_RE.test(v.valid) || v.valid < today())) return { error: "The registration validity date has passed. Check the date or leave it empty." };

  let photo = store.pharmacist_photo;
  const photoFile = fileField(form, "photo");
  if (photoFile) {
    const saved = await saveUpload(store.id, photoFile, "image", "The pharmacist photo", 10, 600);
    if (!saved.ok) return { error: saved.error };
    deleteUpload(photo);
    photo = saved.file;
  }
  if (!photo) return { error: "Add a photo of the pharmacist. The order asks for it on your website." };

  let cert = store.pharmacist_cert;
  const certFile = fileField(form, "certificate");
  if (certFile) {
    const saved = await saveUpload(store.id, certFile, "document", "The registration certificate", 5);
    if (!saved.ok) return { error: saved.error };
    deleteUpload(cert);
    cert = saved.file;
  }
  if (!cert) return { error: "Upload the pharmacist registration certificate." };

  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: store.id }, {
    $set: {
      pharmacist_name: v.name,
      pharmacist_qualification: v.qualification,
      pharmacist_reg_no: v.reg,
      pharmacist_council: v.council,
      pharmacist_valid_until: v.valid || null,
      pharmacist_photo: photo,
      pharmacist_cert: cert,
    },
  });
  await markStep(store.id, "pharmacist");
  afterSave(store, "pharmacist");
}

// ---------- Step 4: location & timings ----------

function toTitleCase(s: string): string {
  return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export async function saveLocationAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const v = {
    address: field(form, "address", 300),
    state: field(form, "state", 60),
    district: toTitleCase(field(form, "district", 80)),
    pincode: field(form, "pincode", 6),
    phone: field(form, "phone", 10),
    whatsapp: field(form, "whatsapp", 10),
    emergency: field(form, "emergency_phone", 11),
  };
  if (!v.address || !v.district) return { error: "Fill the full address and district." };
  if (!STATES.includes(v.state as (typeof STATES)[number])) return { error: "Choose the state." };
  if (!/^\d{6}$/.test(v.pincode)) return { error: "Enter a 6-digit PIN code." };
  if (!PHONE_RE.test(v.phone)) return { error: "Enter a 10-digit contact mobile number." };
  if (v.whatsapp && !PHONE_RE.test(v.whatsapp)) return { error: "Enter a 10-digit WhatsApp number, or leave it empty." };
  if (v.emergency && !/^\d{10,11}$/.test(v.emergency)) return { error: "Enter a 10 or 11 digit emergency number, or leave it empty." };

  const lat = Number(field(form, "latitude", 20));
  const lng = Number(field(form, "longitude", 20));
  const hasLoc = field(form, "latitude") !== "" && Number.isFinite(lat) && Number.isFinite(lng) && lat > 6 && lat < 38 && lng > 68 && lng < 98;

  // Normalise the district to Title Case so "lucknow" and "Lucknow" are one place.
  const normDistrict = toTitleCase(v.district);
  const oldDistrict = (store.district || "").toLowerCase();
  const newDistrict = normDistrict.toLowerCase();
  const db = await getDbAndEnsureSeed();
  if (oldDistrict && oldDistrict !== newDistrict) {
    await col(db, "stores").updateOne({ district: { $regex: `^${oldDistrict}$`, $options: "i" } }, { $set: { district: normDistrict } });
  }

  const open24 = form.get("open_24h") === "on" ? 1 : 0;
  const hours = DAYS.map((_, i) => ({
    closed: form.get(`day_${i}_closed`) === "on",
    open: field(form, `day_${i}_open`, 5) || "09:00",
    close: field(form, `day_${i}_close`, 5) || "21:00",
  }));
  if (!open24) {
    if (hours.every((h) => h.closed)) return { error: "Your store cannot be closed on all days. Untick 'Closed' for the days you open." };
    for (const [i, h] of hours.entries()) {
      if (h.closed) continue;
      if (!TIME_RE.test(h.open) || !TIME_RE.test(h.close)) return { error: `Check the time on ${DAYS[i]}.` };
      if (h.open === h.close) return { error: `Opening and closing time on ${DAYS[i]} are the same.` };
    }
  }
  const sunday = hours[6];
  await col(db, "stores").updateOne({ _id: store.id }, {
    $set: {
      address: v.address,
      state: v.state,
      district: normDistrict,
      pincode: v.pincode,
      phone: v.phone,
      whatsapp: v.whatsapp || null,
      emergency_phone: v.emergency || null,
      latitude: hasLoc ? lat : store.latitude,
      longitude: hasLoc ? lng : store.longitude,
      open_24h: open24,
      hours_json: JSON.stringify(hours),
      open_time: hours[0].open,
      close_time: hours[0].close,
      sunday_open: sunday.closed ? null : sunday.open,
      sunday_close: sunday.closed ? null : sunday.close,
    },
  });
  await markStep(store.id, "location");
  afterSave(store, "location");
}

// ---------- Step 5: photos, logo & theme ----------

export async function saveBrandingAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const color = field(form, "theme_color", 7);
  if (!THEME_COLORS.some((c) => c.value === color)) return { error: "Choose a colour." };
  const rawTemplate = field(form, "template", 24);
  const template = STORE_TEMPLATES.some((tpl) => tpl.value === rawTemplate) ? rawTemplate : (store.template ?? "classic");

  // New files are saved first; if anything fails, the ones saved in this request are removed again.
  const created: string[] = [];
  const fail = (error: string): StepState => {
    created.forEach((f) => deleteUpload(f));
    return { error };
  };
  const upload = async (file: File, label: string, maxSide: number) => {
    const saved = await saveUpload(store.id, file, "image", label, 10, maxSide);
    if (saved.ok) created.push(saved.file);
    return saved;
  };

  const resolveImage = async (
    fieldName: string,
    removeName: string,
    current: string | null,
    label: string,
    maxSide: number,
  ): Promise<{ ok: true; next: string | null; drop: string | null } | { ok: false; error: string }> => {
    let next = current;
    let drop: string | null = null;
    if (form.get(removeName) === "on") {
      drop = current;
      next = null;
    }
    const file = fileField(form, fieldName);
    if (file) {
      const saved = await upload(file, label, maxSide);
      if (!saved.ok) return saved;
      drop = current;
      next = saved.file;
    }
    return { ok: true, next, drop };
  };

  // Hero background image (optional custom backdrop)
  const heroBgRes = await resolveImage("hero_bg", "remove_hero_bg", store.hero_bg, "Hero background image", 1920);
  if (!heroBgRes.ok) return fail(heroBgRes.error);

  // Hero right card image (also used as Store front photo in directory)
  const heroCardRes = await resolveImage("hero_card", "remove_hero_card", store.hero_card ?? store.store_photo, "Hero showcase card image", 1600);
  if (!heroCardRes.ok) return fail(heroCardRes.error);

  // Logo
  const logoRes = await resolveImage("logo", "remove_logo", store.logo_file, "The logo", 512);
  if (!logoRes.ok) return fail(logoRes.error);

  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: store.id }, {
    $set: {
      theme_color: color,
      template,
      logo_file: logoRes.next,
      store_photo: heroCardRes.next,
      hero_bg: heroBgRes.next,
      hero_card: heroCardRes.next,
      show_selling_price: form.get("show_selling_price") === "on" ? 1 : 0,
    },
  });
  deleteUpload(heroBgRes.drop);
  deleteUpload(heroCardRes.drop);
  deleteUpload(logoRes.drop);
  await markStep(store.id, "branding");
  afterSave(store, "branding");
}

// ---------- Step 6: website address ----------

export type SlugCheck = { slug: string; available: boolean; reason?: string; suggestion?: string };

export async function checkSlugAction(raw: string): Promise<SlugCheck> {
  const store = await ownerStore();
  const slug = cleanSlug(raw);
  if (slug.length < 3) return { slug, available: false, reason: "Use at least 3 letters or numbers." };
  if (RESERVED_SLUGS.has(slug)) return { slug, available: false, reason: "This name is reserved.", suggestion: await uniqueSlug(`${slug}-medical`, store?.id) };
  const db = await getDbAndEnsureSeed();
  const row = await col(db, "stores").findOne({ slug });
  if (row && row._id !== store?.id) return { slug, available: false, reason: "This address is taken.", suggestion: await uniqueSlug(slug, store?.id) };
  return { slug, available: true };
}

export async function saveWebsiteAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const check = await checkSlugAction(field(form, "slug", 60));
  if (!check.available) return { error: `${check.reason ?? "Choose another address."}${check.suggestion ? ` Try "${check.suggestion}".` : ""}` };
  if (check.slug !== store.slug && store.status === "live" && form.get("confirm_change") !== "on") {
    return { error: "Changing the address of a live website breaks your printed QR posters. Tick the box to confirm, then print a new poster." };
  }
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne({ _id: store.id }, { $set: { slug: check.slug } });
  await markStep(store.id, "website");
  revalidatePath(`/s/${store.slug}`);
  afterSave({ ...store, slug: check.slug }, "website");
}

export async function saveCustomDomainAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const { domain, error } = cleanCustomDomain(field(form, "custom_domain", 120));
  if (error) return { error };

  const db = await getDbAndEnsureSeed();
  const clash = await col(db, "stores").findOne({ custom_domain: domain });
  if (clash && clash._id !== store.id) {
    return { error: "This domain is already connected to another store." };
  }

  const token = store.custom_domain === domain && store.domain_txt
    ? store.domain_txt
    : `pp-verify-${crypto.randomBytes(8).toString("hex")}`;

  await col(db, "stores").updateOne(
    { _id: store.id },
    { $set: { custom_domain: domain, domain_verified: 0, domain_txt: token } },
  );
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
  return { ok: `Domain ${domain} saved. Add the DNS records below at your registrar, then click Verify DNS.` };
}

export async function verifyCustomDomainAction(_: StepState, form: FormData): Promise<StepState> {
  const store = await requireOwnerStore();
  const domain = store.custom_domain;
  if (!domain) return { error: "Add a custom domain first." };

  const db = await getDbAndEnsureSeed();
  const simulate = process.env.NODE_ENV !== "production" && form.get("simulate") === "1";

  if (!simulate) {
    const parts = domain.split(".");
    const txtHost = parts.length === 2 ? `_pharma-parichay.${domain}` : `_pharma-parichay.${parts.slice(1).join(".")}`;
    let txtOk = false;
    let routeOk = false;

    try {
      const txtRows = await resolveTxt(txtHost);
      const flat = txtRows.map((r) => r.join(""));
      if (store.domain_txt && flat.includes(store.domain_txt)) txtOk = true;
    } catch { /* TXT not found yet */ }

    try {
      const cnames = await resolveCname(domain);
      if (cnames.some((c) => c.toLowerCase().replace(/\.$/, "") === CNAME_TARGET)) routeOk = true;
    } catch {
      try {
        const ips = await resolve4(domain);
        if (SERVER_IP && ips.includes(SERVER_IP)) routeOk = true;
      } catch { /* A record not found */ }
    }

    if (!txtOk && !routeOk) {
      return {
        error: `DNS records for ${domain} were not found yet. Make sure you added the TXT/A/CNAME records at your registrar and wait a few minutes for DNS propagation.`,
      };
    }
  }

  await col(db, "stores").updateOne({ _id: store.id }, { $set: { domain_verified: 1 } });
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
  revalidatePath(`/d/${domain}`);
  return { ok: `${domain} is verified and active!` };
}

export async function removeCustomDomainAction(): Promise<StepState> {
  const store = await requireOwnerStore();
  const old = store.custom_domain;
  const db = await getDbAndEnsureSeed();
  await col(db, "stores").updateOne(
    { _id: store.id },
    { $set: { custom_domain: null, domain_verified: 0, domain_txt: null } },
  );
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/s/${store.slug}`);
  if (old) revalidatePath(`/d/${old}`);
  return { ok: "Custom domain removed." };
}

// ---------- Step 7: publish ----------

export async function publishAction(_: StepState, form: FormData): Promise<StepState> {
  const user = await requireUser();
  const store = await requireOwnerStore();
  if (store.status === "live") redirect("/dashboard");
  const licences = await getLicences(store.id);
  const missing = missingForPublish(store, licences.length);
  if (missing.length) return { error: `Still missing: ${missing.map((m) => m.text).join(", ")}.` };
  const hasPaid = hasPaidPlan(store);
  const hasTrial = hasActiveTrial(store);
  const canStartTrial = !hasPaid && !store.trial_ends_at;
  if (!hasPaid && !hasTrial && !canStartTrial) {
    return { error: "Your 7-day free trial has ended. Please complete plan payment above to publish your website live." };
  }
  if (form.get("declaration") !== "on") return { error: "Please tick the declaration to publish." };
  const db = await getDbAndEnsureSeed();
  const updateFields: Record<string, unknown> = {
    status: "live",
    published_at: new Date().toISOString(),
  };
  if (canStartTrial) {
    updateFields.trial_ends_at = new Date(Date.now() + BRAND.trialDays * 24 * 60 * 60 * 1000).toISOString();
  }
  await col(db, "stores").updateOne({ _id: store.id }, { $set: updateFields });
  await markStep(store.id, "publish");
  await sendStoreLiveEmail(
    {
      ...store,
      trial_ends_at: (updateFields.trial_ends_at as string | undefined) ?? store.trial_ends_at,
    },
    user.email,
  );
  revalidatePath("/", "layout");
  redirect("/dashboard?welcome=1");
}
