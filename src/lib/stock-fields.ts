export type Field =
  | "medicine"
  | "generic_name"
  | "manufacturer"
  | "form"
  | "strength"
  | "pack"
  | "batch"
  | "expiry"
  | "mrp"
  | "ptr"
  | "price"
  | "quantity";

export const STOCK_FIELDS: Array<{ key: Field; label: string; required?: boolean }> = [
  { key: "medicine", label: "Medicine / item name", required: true },
  { key: "generic_name", label: "Generic / salt" },
  { key: "manufacturer", label: "Manufacturer / Co." },
  { key: "form", label: "Form (Tablet / Syrup)" },
  { key: "strength", label: "Strength (mg / ml)" },
  { key: "pack", label: "Pack / Packing" },
  { key: "batch", label: "Batch" },
  { key: "expiry", label: "Expiry" },
  { key: "mrp", label: "MRP" },
  { key: "ptr", label: "PTR (Purchase rate)" },
  { key: "price", label: "Selling price (PTC)" },
  { key: "quantity", label: "Quantity in stock" },
];

/** A saved mapping: field → header text, as the owner chose it. */
export type ColumnMap = Partial<Record<Field, string>>;

/** Toggleable medicine columns shown on the store owner's public website. */
export type StockDisplayCol =
  | "generic_name"
  | "manufacturer"
  | "form"
  | "strength"
  | "pack"
  | "batch"
  | "expiry"
  | "quantity"
  | "mrp"
  | "ptr"
  | "price";

export type StockTableCol = "medicine" | StockDisplayCol;

export type VisibleStockCols = Record<StockDisplayCol, boolean>;

export const STOCK_DISPLAY_COLUMNS: Array<{
  key: StockDisplayCol;
  en: string;
  hi: string;
  mr: string;
}> = [
  { key: "generic_name", en: "Generic / salt", hi: "सॉल्ट / जेनेरिक", mr: "सॉल्ट / जेनेरिक" },
  { key: "manufacturer", en: "Manufacturer", hi: "कंपनी", mr: "कंपनी" },
  { key: "form", en: "Form", hi: "फॉर्म (रूप)", mr: "फॉर्म (प्रकार)" },
  { key: "strength", en: "Strength", hi: "स्ट्रेंथ", mr: "स्ट्रेंथ" },
  { key: "pack", en: "Pack", hi: "पैक", mr: "पॅक" },
  { key: "batch", en: "Batch no.", hi: "बैच नं.", mr: "बॅच क्र." },
  { key: "expiry", en: "Expiry (MM/YY)", hi: "एक्सपायरी (MM/YY)", mr: "एक्सपायरी (MM/YY)" },
  { key: "quantity", en: "Quantity", hi: "मात्रा", mr: "प्रमाण" },
  { key: "mrp", en: "MRP", hi: "MRP", mr: "MRP" },
  { key: "ptr", en: "Purchase rate (PTR)", hi: "खरीद दर (PTR)", mr: "खरेदी दर (PTR)" },
  { key: "price", en: "Selling price (PTC)", hi: "बिक्री मूल्य (PTC)", mr: "विक्री किंमत (PTC)" },
];

export const STOCK_ALL_COLUMNS: Array<{
  key: StockTableCol;
  en: string;
  hi: string;
  mr: string;
  required?: boolean;
}> = [
  { key: "medicine", en: "Medicine name", hi: "दवा का नाम", mr: "औषधाचे नाव", required: true },
  ...STOCK_DISPLAY_COLUMNS,
];

export const DEFAULT_STOCK_COL_ORDER: StockTableCol[] = STOCK_ALL_COLUMNS.map((c) => c.key);

export function parseStockColOrder(raw: string | null | undefined): StockTableCol[] {
  const valid = new Set<StockTableCol>(DEFAULT_STOCK_COL_ORDER);
  const out: StockTableCol[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && valid.has(item as StockTableCol) && !out.includes(item as StockTableCol)) {
            out.push(item as StockTableCol);
          }
        }
      }
    } catch {
      // ignore malformed JSON
    }
  }
  for (const key of DEFAULT_STOCK_COL_ORDER) {
    if (!out.includes(key)) out.push(key);
  }
  return out;
}

export const DEFAULT_VISIBLE_STOCK_COLS: VisibleStockCols = {
  generic_name: true,
  manufacturer: true,
  form: true,
  strength: true,
  pack: true,
  batch: true,
  expiry: true,
  quantity: true,
  mrp: true,
  ptr: true,
  price: true,
};

export function parseVisibleStockCols(
  raw: string | null | undefined,
  showSellingPrice?: number,
): VisibleStockCols {
  const out: VisibleStockCols = { ...DEFAULT_VISIBLE_STOCK_COLS };
  let hasPriceSetting = false;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      for (const col of STOCK_DISPLAY_COLUMNS) {
        if (typeof parsed[col.key] === "boolean") {
          out[col.key] = parsed[col.key] as boolean;
          if (col.key === "price") hasPriceSetting = true;
        }
      }
    } catch {
      // ignore malformed JSON
    }
  }
  if (!hasPriceSetting && showSellingPrice === 0) {
    out.price = false;
  }
  return out;
}
