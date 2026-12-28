import "server-only";
import { getDbAndEnsureSeed } from "./db";
import type { Db, Collection } from "mongodb";
import { nextId } from "./mongodb";
import { getStaticSampleLicences, getStaticSampleStock, getStaticSampleStoreBySlug } from "./sample-stores";

export type Store = {
  id: number;
  owner_id: number | null;
  slug: string;
  name: string;
  type: string;
  phone: string;
  whatsapp: string | null;
  address: string;
  district: string;
  state: string;
  pincode: string;
  licence_20: string;
  licence_21: string | null;
  licence_holder: string;
  licence_valid_until: string;
  licence_verified: number;
  pharmacist_name: string;
  pharmacist_qualification: string;
  pharmacist_reg_no: string;
  pharmacist_council: string;
  open_time: string;
  close_time: string;
  sunday_open: string | null;
  sunday_close: string | null;
  open_24h: number;
  is_sample: number;
  trial_ends_at: string;
  plan_type?: string | null;
  plan_expires_at?: string | null;
  created_at: string;
  status: "draft" | "live";
  owner_name: string | null;
  owner_mobile: string | null;
  firm_name: string | null;
  gstin: string | null;
  emergency_phone: string | null;
  latitude: number | null;
  longitude: number | null;
  hours_json: string | null;
  logo_file: string | null;
  theme_color: string | null;
  template: string | null;
  show_selling_price: number;
  visible_stock_cols?: string | null;
  stock_col_order?: string | null;
  pharmacist_photo: string | null;
  pharmacist_cert: string | null;
  pharmacist_valid_until: string | null;
  steps_done: string;
  terms_accepted_at: string | null;
  published_at: string | null;
  column_map: string | null;
  store_photo: string | null;
  hero_bg: string | null;
  hero_card: string | null;
  gallery_json: string;
  custom_domain: string | null;
  domain_verified: number;
  domain_txt: string | null;
};

export type Licence = {
  id: number;
  store_id: number;
  form: string;
  number: string;
  holder: string;
  premises: string | null;
  issued_on: string | null;
  valid_until: string;
  file: string | null;
};

export type StoreListItem = Store & {
  last_published: string | null;
  item_count: number | null;
};

export type StockItem = {
  id: number;
  medicine: string;
  form?: string | null;
  strength?: string | null;
  pack?: string | null;
  generic_name: string | null;
  manufacturer: string | null;
  batch: string | null;
  expiry: string | null;
  mrp: number | null;
  ptr?: number | null;
  price: number | null;
  quantity: number | null;
};

export type MedicineHit = {
  medicine: string;
  generic_name: string | null;
  price: number | null;
  mrp: number | null;
  store_name: string;
  slug: string;
  district: string;
  phone: string;
  published_at: string | null;
};

export const STORE_TYPES = [
  "Retail Medical Store",
  "Hospital / In-patient Pharmacy",
  "Wholesale Pharmacy",
  "Pharmacy Chain",
] as const;

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

export function isFresh(lastPublished: string | null): boolean {
  if (!lastPublished) return false;
  const t = new Date(lastPublished.endsWith("Z") ? lastPublished : lastPublished + "Z").getTime();
  return Number.isFinite(t) && Date.now() - t < 7 * 24 * 60 * 60 * 1000;
}

export type StoreFilters = {
  q?: string;
  state?: string;
  district?: string;
  type?: string;
  fresh?: boolean;
  verified?: boolean;
  open24?: boolean;
  page?: number;
};

export const PAGE_SIZE = 12;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Map a raw Mongo document to the app's Store shape (id from _id). */
function toStore(doc: any): Store {
  return {
    id: doc._id,
    owner_id: doc.owner_id ?? null,
    slug: doc.slug ?? "",
    name: doc.name ?? "",
    type: doc.type ?? "",
    phone: doc.phone ?? "",
    whatsapp: doc.whatsapp ?? null,
    address: doc.address ?? "",
    district: doc.district ?? "",
    state: doc.state ?? "",
    pincode: doc.pincode ?? "",
    licence_20: doc.licence_20 ?? "",
    licence_21: doc.licence_21 ?? null,
    licence_holder: doc.licence_holder ?? "",
    licence_valid_until: doc.licence_valid_until ?? "",
    licence_verified: doc.licence_verified ?? 0,
    pharmacist_name: doc.pharmacist_name ?? "",
    pharmacist_qualification: doc.pharmacist_qualification ?? "",
    pharmacist_reg_no: doc.pharmacist_reg_no ?? "",
    pharmacist_council: doc.pharmacist_council ?? "",
    open_time: doc.open_time ?? "09:00",
    close_time: doc.close_time ?? "21:00",
    sunday_open: doc.sunday_open ?? null,
    sunday_close: doc.sunday_close ?? null,
    open_24h: doc.open_24h ?? 0,
    is_sample: doc.is_sample ?? 0,
    trial_ends_at: doc.trial_ends_at ?? "",
    plan_type: doc.plan_type ?? null,
    plan_expires_at: doc.plan_expires_at ?? null,
    created_at: doc.created_at ?? new Date().toISOString(),
    status: doc.status ?? "draft",
    owner_name: doc.owner_name ?? null,
    owner_mobile: doc.owner_mobile ?? null,
    firm_name: doc.firm_name ?? null,
    gstin: doc.gstin ?? null,
    emergency_phone: doc.emergency_phone ?? null,
    latitude: doc.latitude ?? null,
    longitude: doc.longitude ?? null,
    hours_json: doc.hours_json ?? null,
    logo_file: doc.logo_file ?? null,
    theme_color: doc.theme_color ?? null,
    template: doc.template ?? null,
    show_selling_price: doc.show_selling_price ?? 1,
    visible_stock_cols: doc.visible_stock_cols ?? null,
    stock_col_order: doc.stock_col_order ?? null,
    pharmacist_photo: doc.pharmacist_photo ?? null,
    pharmacist_cert: doc.pharmacist_cert ?? null,
    pharmacist_valid_until: doc.pharmacist_valid_until ?? null,
    steps_done: doc.steps_done ?? "",
    terms_accepted_at: doc.terms_accepted_at ?? null,
    published_at: doc.published_at ?? null,
    column_map: doc.column_map ?? null,
    store_photo: doc.store_photo ?? null,
    hero_bg: doc.hero_bg ?? null,
    hero_card: doc.hero_card ?? null,
    gallery_json: doc.gallery_json ?? "[]",
    custom_domain: doc.custom_domain ?? null,
    domain_verified: doc.domain_verified ?? 0,
    domain_txt: doc.domain_txt ?? null,
  };
}

function toLicence(doc: any): Licence {
  return {
    id: doc._id,
    store_id: doc.store_id,
    form: doc.form,
    number: doc.number,
    holder: doc.holder,
    premises: doc.premises ?? null,
    issued_on: doc.issued_on ?? null,
    valid_until: doc.valid_until,
    file: doc.file ?? null,
  };
}

/** A collection typed loosely so numeric surrogate `_id`s pass type-checks. */
function col(db: Db, name: string): Collection<any> {
  return db.collection(name) as unknown as Collection<any>;
}

/** Latest publication for a store, or undefined. */
async function latestPub(db: Db, storeId: number) {
  const pub = await col(db, "stock_publications")
    .find({ store_id: storeId })
    .sort({ published_at: -1, _id: -1 })
    .limit(1)
    .next();
  return pub;
}

async function enrich(doc: any): Promise<StoreListItem> {
  const db = await getDbAndEnsureSeed();
  const store = toStore(doc);
  const pub = await latestPub(db, store.id);
  return { ...store, last_published: pub?.published_at ?? null, item_count: pub?.item_count ?? null };
}

// ---------- Listing ----------

export async function listStores(filters: StoreFilters): Promise<{ total: number; page: number; pages: number; stores: StoreListItem[] }> {
  const db = await getDbAndEnsureSeed();
  const where: any = { status: "live" };
  if (filters.q) {
    const q = filters.q.toLowerCase();
    where.$or = [
      { name: { $regex: q, $options: "i" } },
      { address: { $regex: q, $options: "i" } },
      { pincode: { $regex: q, $options: "i" } },
      { district: { $regex: q, $options: "i" } },
    ];
  }
  if (filters.state) where.state = filters.state;
  if (filters.district) where.district = { $regex: `^${escapeRegex(filters.district)}$`, $options: "i" };
  if (filters.type) where.type = filters.type;
  if (filters.verified) where.licence_verified = 1;
  if (filters.open24) where.open_24h = 1;

  const docs = await db.collection("stores").find(where).toArray();
  const storeIds = docs.map((d: any) => Number(d._id));
  const latestPubs = storeIds.length
    ? await db
        .collection("stock_publications")
        .aggregate([
          { $match: { store_id: { $in: storeIds } } },
          { $sort: { published_at: -1, _id: -1 } },
          {
            $group: {
              _id: "$store_id",
              published_at: { $first: "$published_at" },
              item_count: { $first: "$item_count" },
            },
          },
        ])
        .toArray()
    : [];
  const pubMap = new Map(latestPubs.map((p: any) => [Number(p._id), p]));

  let stores: StoreListItem[] = docs.map((d: any) => {
    const store = toStore(d);
    const pub = pubMap.get(store.id);
    return {
      ...store,
      last_published: pub?.published_at ?? null,
      item_count: pub?.item_count ?? null,
    };
  });

  if (filters.fresh) {
    stores = stores.filter((s) => isFresh(s.last_published));
  }

  stores.sort((a, b) => {
    const la = a.last_published ?? "";
    const lb = b.last_published ?? "";
    if (la !== lb) return lb.localeCompare(la);
    return a.name.localeCompare(b.name);
  });

  const total = stores.length;
  const page = Math.max(1, filters.page || 1);
  const paged = stores.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return { total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), stores: paged };
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function facetCounts() {
  const db = await getDbAndEnsureSeed();
  const storesCol = db.collection("stores");
  const states = await storesCol
    .aggregate<{ _id: string; n: number }>([
      { $match: { status: "live" } },
      { $group: { _id: "$state", n: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  const districts = await storesCol
    .aggregate<{ _id: string; label: string; state: string; n: number }>([
      { $match: { status: "live" } },
      { $group: { _id: "$district", label: { $first: "$district" }, state: { $first: "$state" }, n: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    .toArray();

  return {
    states: states.map((s) => ({ value: s._id, n: s.n })),
    districts: districts.map((d) => ({ value: d._id, label: d.label, state: d.state, n: d.n })),
  };
}

export async function platformStats() {
  const db = await getDbAndEnsureSeed();
  const storesCol = col(db, "stores");
  const pubsCol = col(db, "stock_publications");
  const stores = await storesCol.countDocuments({ status: "live" });
  const districts = (await storesCol.distinct("district", { status: "live" })).length;
  const weekAgo = new Date(Date.now() - WEEK_MS).toISOString();
  const pubStores = await pubsCol.distinct("store_id", { published_at: { $gte: weekAgo } });
  const fresh = await storesCol.countDocuments({ _id: { $in: pubStores }, status: "live" });
  return { stores, districts, fresh };
}

// ---------- Plan & trial access helpers ----------

export function hasPaidPlan(store: { plan_expires_at?: string | null }): boolean {
  return Boolean(store.plan_expires_at && new Date(store.plan_expires_at).getTime() > Date.now());
}

export function hasActiveTrial(store: { trial_ends_at?: string | null }): boolean {
  return Boolean(store.trial_ends_at && new Date(store.trial_ends_at).getTime() > Date.now());
}

export function hasActiveAccess(store: {
  plan_expires_at?: string | null;
  trial_ends_at?: string | null;
}): boolean {
  return hasPaidPlan(store) || hasActiveTrial(store);
}

export function isTrialExpired(store: {
  plan_expires_at?: string | null;
  trial_ends_at?: string | null;
}): boolean {
  return !hasPaidPlan(store) && Boolean(store.trial_ends_at && new Date(store.trial_ends_at).getTime() <= Date.now());
}

// ---------- Single store ----------

export async function getStoreBySlug(slug: string): Promise<StoreListItem | undefined> {
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({ slug, status: "live" } as any);
  if (!doc) return getStaticSampleStoreBySlug(slug);
  const item = await enrich(doc);
  if (item.is_sample === 1 || hasActiveAccess(item)) return item;
  return undefined;
}

export async function getAnyStoreBySlug(slug: string): Promise<StoreListItem | undefined> {
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({ slug } as any);
  return doc ? enrich(doc) : undefined;
}

function domainCandidates(domain: string): string[] {
  const clean = domain.trim().toLowerCase().split(":")[0];
  if (!clean) return [];
  const alt = clean.startsWith("www.") ? clean.slice(4) : `www.${clean}`;
  return [clean, alt];
}

export async function getStoreByCustomDomain(domain: string): Promise<StoreListItem | undefined> {
  const candidates = domainCandidates(domain);
  if (candidates.length === 0) return undefined;
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({
    custom_domain: { $in: candidates },
    domain_verified: 1,
    status: "live",
  } as any);
  if (!doc) return undefined;
  const item = await enrich(doc);
  if (item.is_sample === 1 || hasPaidPlan(item)) return item;
  return undefined;
}

export async function getAnyStoreByCustomDomain(domain: string): Promise<StoreListItem | undefined> {
  const candidates = domainCandidates(domain);
  if (candidates.length === 0) return undefined;
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({ custom_domain: { $in: candidates } } as any);
  return doc ? enrich(doc) : undefined;
}

export async function getStoreByOwner(ownerId: number | null): Promise<StoreListItem | undefined> {
  if (ownerId === null || ownerId === undefined) return undefined;
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({ owner_id: ownerId } as any);
  return doc ? enrich(doc) : undefined;
}

export async function getStoreById(id: number): Promise<Store | undefined> {
  const db = await getDbAndEnsureSeed();
  const doc = await db.collection("stores").findOne({ _id: id } as any);
  return doc ? toStore(doc) : undefined;
}

// ---------- Licences ----------

export async function getLicences(storeId: number): Promise<Licence[]> {
  if (storeId < 0) return getStaticSampleLicences(storeId);
  const db = await getDbAndEnsureSeed();
  const docs = await db.collection("licences")
    .find({ store_id: storeId })
    .sort({ form: 1, _id: 1 })
    .toArray();
  return docs.map(toLicence);
}

export async function addLicence(data: Omit<Licence, "id">): Promise<number> {
  const db = await getDbAndEnsureSeed();
  const id = await nextId("licences");
  await col(db, "licences").insertOne({ ...data, _id: id, id });
  return id;
}

export async function deleteLicence(id: number) {
  const db = await getDbAndEnsureSeed();
  await col(db, "licences").deleteOne({ _id: id });
}

// ---------- Stock ----------

export async function getLatestStock(storeId: number): Promise<StockItem[]> {
  if (storeId < 0) return getStaticSampleStock(storeId);
  const db = await getDbAndEnsureSeed();
  const pub = await latestPub(db, storeId);
  if (!pub) return [];
  const docs = await db.collection("stock_items")
    .find({ publication_id: pub._id })
    .sort({ medicine: 1, expiry: 1 })
    .toArray();
  return docs.map((d: any, idx: number) => ({
    id: typeof d._id === "number" ? d._id : idx + 1,
    medicine: d.medicine,
    form: d.form ?? null,
    strength: d.strength ?? null,
    pack: d.pack ?? null,
    generic_name: d.generic_name ?? null,
    manufacturer: d.manufacturer ?? null,
    batch: d.batch ?? null,
    expiry: d.expiry ?? null,
    mrp: d.mrp ?? null,
    ptr: d.ptr ?? null,
    price: d.price ?? null,
    quantity: d.quantity ?? null,
  }));
}

export async function getPublications(storeId: number) {
  const db = await getDbAndEnsureSeed();
  return db.collection("stock_publications")
    .find({ store_id: storeId })
    .sort({ published_at: -1 })
    .limit(12)
    .toArray();
}

export async function getLatestPublicationId(storeId: number): Promise<number | undefined> {
  const db = await getDbAndEnsureSeed();
  const pub = await latestPub(db, storeId);
  return pub?._id;
}

// ---------- Complaints ----------

export async function getComplaints(storeId: number) {
  const db = await getDbAndEnsureSeed();
  return db.collection("complaints")
    .find({ store_id: storeId })
    .sort({ created_at: -1 })
    .toArray();
}

export async function createComplaint(data: {
  store_id: number; name: string; phone: string; kind: string;
  message: string; to_department: number;
}) {
  const db = await getDbAndEnsureSeed();
  const id = await nextId("complaints");
  await col(db, "complaints").insertOne({
    ...data,
    _id: id,
    id,
    status: "open",
    created_at: new Date().toISOString(),
  });
  return id;
}

export async function updateComplaint(id: number, data: { status: string; resolved_at?: string | null }) {
  const db = await getDbAndEnsureSeed();
  await col(db, "complaints").updateOne({ _id: id }, { $set: data });
}

// ---------- Partner applications ----------

export async function createPartnerApplication(data: any) {
  const db = await getDbAndEnsureSeed();
  const id = await nextId("partner_applications");
  await col(db, "partner_applications").insertOne({
    ...data,
    _id: id,
    id,
    status: data.status || "new",
    created_at: new Date().toISOString(),
  });
  return id;
}

export async function getPartnerApplications() {
  const db = await getDbAndEnsureSeed();
  return col(db, "partner_applications").find({}).sort({ created_at: -1 }).toArray();
}

export async function updatePartnerApplication(id: number, data: any) {
  const db = await getDbAndEnsureSeed();
  await col(db, "partner_applications").updateOne({ _id: id }, { $set: data });
}

// ---------- Medicine price search (with store info joined) ----------

export async function searchMedicine(q: string, district?: string): Promise<MedicineHit[]> {
  const db = await getDbAndEnsureSeed();

  // Restrict to the latest publication of each store so we only surface current stock.
  const storeIdsForQ = await db.collection("stock_items")
    .distinct("store_id", { medicine: { $regex: q, $options: "i" } });
  if (district) storeIdsForQ.filter((id: any) => id !== null);

  const pubs = await db.collection("stock_publications")
    .find({ store_id: { $in: storeIdsForQ } })
    .sort({ store_id: 1, published_at: -1, _id: -1 })
    .toArray();
  const latestPubByStore = new Map<number, any>();
  for (const p of pubs) if (!latestPubByStore.has(p.store_id)) latestPubByStore.set(p.store_id, p);
  const latestIds = [...latestPubByStore.values()].map((p) => p._id);

  const items = await db.collection("stock_items")
    .find({ medicine: { $regex: q, $options: "i" }, publication_id: { $in: latestIds }, quantity: { $ne: 0 } })
    .limit(200)
    .toArray();
  if (items.length === 0) return [];

  const storeIds = [...new Set(items.map((i: any) => i.store_id))];
  const stores = await db.collection("stores").find({ _id: { $in: storeIds } }).toArray();
  const storeById = new Map<number, any>(stores.map((s: any) => [s._id, s]));

  let hits: MedicineHit[] = items.map((it: any) => {
    const s = storeById.get(it.store_id);
    const pub = latestPubByStore.get(it.store_id);
    return {
      medicine: it.medicine,
      generic_name: it.generic_name ?? null,
      price: it.price ?? null,
      mrp: it.mrp ?? null,
      store_name: s?.name ?? "",
      slug: s?.slug ?? "",
      district: s?.district ?? "",
      phone: s?.phone ?? "",
      published_at: pub?.published_at ?? null,
    };
  });
  if (district) hits = hits.filter((h) => h.district.toLowerCase() === district.toLowerCase());
  return hits;
}

export async function getStoreOwnerEmail(ownerId: number | null | undefined): Promise<string | null> {
  if (!ownerId) return null;
  const db = await getDbAndEnsureSeed();
  const user = await db.collection("users").findOne<{ email?: string }>({ _id: ownerId as any });
  return user?.email ?? null;
}

export { nextId };
