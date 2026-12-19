import type { Store } from "./stores";

export const SETUP_STEPS = [
  { key: "business", title: "Business details", short: "Business" },
  { key: "licence", title: "Drug licence", short: "Licence" },
  { key: "pharmacist", title: "Registered pharmacist", short: "Pharmacist" },
  { key: "location", title: "Location & timings", short: "Location" },
  { key: "branding", title: "Photos, logo & theme", short: "Photos" },
  { key: "website", title: "Website address", short: "Address" },
  { key: "publish", title: "Publish", short: "Publish" },
] as const;

export type StepKey = (typeof SETUP_STEPS)[number]["key"];

export const LICENCE_FORMS = [
  { value: "20", label: "Form 20: retail (non-Schedule C/C1)" },
  { value: "21", label: "Form 21: retail (Schedule C/C1)" },
  { value: "20B", label: "Form 20B: wholesale (non-Schedule C/C1)" },
  { value: "21B", label: "Form 21B: wholesale (Schedule C/C1)" },
  { value: "20F", label: "Form 20F: retail, Schedule X" },
  { value: "20G", label: "Form 20G: wholesale, Schedule X" },
  { value: "20A", label: "Form 20A: restricted licence" },
  { value: "21A", label: "Form 21A: restricted licence" },
  { value: "other", label: "Other" },
] as const;

export const THEME_COLORS = [
  { value: "#0d3b7a", label: "Navy" },
  { value: "#1f7fd0", label: "Sky blue" },
  { value: "#2e9e3a", label: "Pharmacy green" },
  { value: "#0f766e", label: "Teal" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#be123c", label: "Ruby" },
] as const;

/** Extra photos (inside the store) shown below the hero photo. */
export const MAX_GALLERY = 4;

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export type DayHours = { closed: boolean; open: string; close: string };

/** Hours for each day; falls back to the older open/close + Sunday columns. */
export function storeHours(s: Pick<Store, "hours_json" | "open_time" | "close_time" | "sunday_open" | "sunday_close">): DayHours[] {
  if (s.hours_json) {
    try {
      const parsed = JSON.parse(s.hours_json) as DayHours[];
      if (Array.isArray(parsed) && parsed.length === 7) return parsed;
    } catch {
      // fall through to the older columns
    }
  }
  return DAYS.map((d) =>
    d === "Sunday"
      ? { closed: !s.sunday_open, open: s.sunday_open ?? "09:00", close: s.sunday_close ?? "14:00" }
      : { closed: false, open: s.open_time, close: s.close_time },
  );
}

/** Whether the store is open right now (Indian time), and when it opens or closes next. */
export function openStatus(hours: DayHours[], open24: boolean, now: Date = new Date()): { open: boolean; text: string } {
  if (open24) return { open: true, text: "Open 24 hours" };
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const dayIdx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const nowMin = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  const fmt = (t: string) => {
    const h = Number(t.slice(0, 2));
    return `${h % 12 || 12}:${t.slice(3, 5)} ${h < 12 ? "AM" : "PM"}`;
  };
  const today = hours[dayIdx];
  const yesterday = hours[(dayIdx + 6) % 7];
  // Still open from a shift that started yesterday and runs past midnight.
  if (yesterday && !yesterday.closed && mins(yesterday.close) < mins(yesterday.open) && nowMin < mins(yesterday.close)) {
    return { open: true, text: `Open now · closes ${fmt(yesterday.close)}` };
  }
  if (today && !today.closed) {
    const o = mins(today.open);
    const c = mins(today.close);
    const overnight = c < o;
    if (nowMin >= o && (overnight || nowMin < c)) return { open: true, text: `Open now · closes ${fmt(today.close)}` };
    if (nowMin < o) return { open: false, text: `Closed · opens ${fmt(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = hours[(dayIdx + i) % 7];
    if (d && !d.closed) return { open: false, text: `Closed · opens ${i === 1 ? "tomorrow" : DAYS[(dayIdx + i) % 7]} ${fmt(d.open)}` };
  }
  return { open: false, text: "Closed" };
}

export function stepsDone(store: Pick<Store, "steps_done"> | null | undefined): Set<StepKey> {
  return new Set((store?.steps_done ?? "").split(",").filter(Boolean) as StepKey[]);
}

export const RESERVED_SLUGS = new Set([
  "admin", "api", "www", "app", "login", "dashboard", "help", "support", "files", "stores", "search", "plans",
  "partner", "about", "terms", "privacy", "pharmaparichay", "mail", "static", "assets",
]);

export function cleanSlug(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

export type MissingItem = { step: StepKey; text: string };

/** Everything a store must have before its website can be published. */
export function missingForPublish(store: Store, licenceCount: number): MissingItem[] {
  const m: MissingItem[] = [];
  if (!store.owner_name || !store.owner_mobile) m.push({ step: "business", text: "Your name and mobile number" });
  if (!store.name || !store.firm_name) m.push({ step: "business", text: "Store name and firm name" });
  if (!store.terms_accepted_at) m.push({ step: "business", text: "Accept the Terms and Privacy Policy" });
  if (licenceCount === 0) m.push({ step: "licence", text: "At least one drug licence" });
  if (!store.pharmacist_name || !store.pharmacist_reg_no) m.push({ step: "pharmacist", text: "Pharmacist name and registration number" });
  if (!store.pharmacist_photo) m.push({ step: "pharmacist", text: "Pharmacist photo" });
  if (!store.pharmacist_cert) m.push({ step: "pharmacist", text: "Pharmacist registration certificate" });
  if (!store.address || !store.district || !store.pincode || !store.phone) m.push({ step: "location", text: "Address, PIN code and contact number" });
  if (!stepsDone(store).has("location")) m.push({ step: "location", text: "Store timings" });
  if (!stepsDone(store).has("website")) m.push({ step: "website", text: "Choose your website address" });
  return m;
}
