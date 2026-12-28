import "server-only";
import { readSheet } from "read-excel-file/node";

export type ParsedStockRow = {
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

import type { ColumnMap, Field } from "./stock-fields";
export { STOCK_FIELDS, type ColumnMap, type Field } from "./stock-fields";
import { searchMedicineCatalog } from "./default-medicines";

// Header names used by common billing software exports, matched loosely.
const ALIASES: Record<Field, string[]> = {
  medicine: [
    "medicine", "item", "itemname", "itemdescription", "itemdesc", "product", "productname",
    "productdescription", "particulars", "descriptionofgoods", "name", "drug", "drugname",
    "brand", "brandname", "description",
  ],
  generic_name: ["generic", "genericname", "salt", "composition", "molecule"],
  manufacturer: ["manufacturer", "company", "coname", "comp", "compname", "co", "coy", "mfr", "mfg", "mfgby", "make", "companyname"],
  form: ["form", "dosageform", "type", "category"],
  strength: ["strength", "power", "dose", "potency"],
  pack: ["pack", "packing", "pkg", "packsize", "strip", "unit", "units"],
  batch: ["batch", "batchno", "bno", "batchnumber", "lot", "lotno"],
  expiry: ["expiry", "exp", "expirydate", "expdate", "expiry date"],
  mrp: ["mrp", "maxretailprice"],
  ptr: ["ptr", "prate", "purrate", "purrt", "purt", "purprice", "purchaserate", "costprice", "netrate", "wholesalerate", "pricetoretailer"],
  price: ["price", "srate", "salerate", "rate", "sellingprice", "saleprice", "sp", "ptc", "pricetoconsumer"],
  quantity: ["qty", "quantity", "clqty", "cloqty", "clstock", "closingqty", "closingstock", "balqty", "stock", "stockqty", "balance", "closing", "currentstock"],
};

const EXCEL_FORM_PATTERNS: Array<[RegExp, string]> = [
  [/\b(?:TABLETS?|TABS?|TABL)\b/i, "Tablet"],
  [/\b(?:CAPSULES?|CAPS?)\b/i, "Capsule"],
  [/\b(?:SYRUPS?|SYP)\b/i, "Syrup"],
  [/\b(?:SUSPENSIONS?|SUSP)\b/i, "Suspension"],
  [/\b(?:INJECTIONS?|INJ)\b/i, "Injection"],
  [/\b(?:DROPS?|DRP)\b/i, "Drops"],
  [/\b(?:CREAMS?|CRM)\b/i, "Cream"],
  [/\b(?:OINTMENTS?|OINT)\b/i, "Ointment"],
  [/\bGEL\b/i, "Gel"],
  [/\b(?:POWDER|PWD|SACHET|ORS)\b/i, "Powder"],
  [/\b(?:INHALER|ROTACAP)\b/i, "Inhaler"],
  [/\bRESPULES?\b/i, "Respules"],
  [/\b(?:SOLUTION|SOLN)\b/i, "Solution"],
  [/\bLOTION\b/i, "Lotion"],
  [/\bSPRAY\b/i, "Spray"],
];

function inferFromMedicineName(medicine: string): { form: string | null; strength: string | null; generic_name: string | null } {
  let form: string | null = null;
  for (const [re, label] of EXCEL_FORM_PATTERNS) {
    if (re.test(medicine)) {
      form = label;
      break;
    }
  }

  const unitMatch = medicine.match(/\b(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)\s*(mg\/ml|mcg|mg|IU|ml|g|%)\b/i);
  const strength = unitMatch
    ? `${unitMatch[1]}${unitMatch[2] === "%" ? "%" : ` ${unitMatch[2].toLowerCase() === "iu" ? "IU" : unitMatch[2].toLowerCase()}`}`
    : null;

  let generic_name: string | null = null;
  const firstToken = medicine
    .replace(/^[\[\]()./\\*]+/, "")
    .split(/[\s\-=*+/]+/)
    .find((w) => w.length >= 3 && /^[A-Za-z]/.test(w));
  if (firstToken) {
    const hits = searchMedicineCatalog(firstToken, 1);
    if (hits[0]?.generic_name) generic_name = hits[0].generic_name;
  }

  return { form, strength, generic_name };
}

function normalise(header: string): string {
  return header.toLowerCase().replace(/[^a-z]/g, "");
}

export function matchColumns(headers: string[]): Partial<Record<Field, number>> {
  const map: Partial<Record<Field, number>> = {};
  const norm = headers.map(normalise);
  (Object.keys(ALIASES) as Field[]).forEach((field) => {
    const aliases = ALIASES[field].map(normalise);
    let idx = norm.findIndex((h) => aliases.includes(h));
    if (idx === -1) idx = norm.findIndex((h) => h && aliases.some((a) => a.length > 2 && h.includes(a)));
    if (idx !== -1 && !Object.values(map).includes(idx)) map[field] = idx;
  });
  return map;
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const delimiter = text.split("\n", 1)[0].includes("\t") ? "\t" : text.split("\n", 1)[0].includes(";") && !text.split("\n", 1)[0].includes(",") ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const n = Number(String(value).replace(/[₹,\s]/g, ""));
  return Number.isFinite(n) ? n : null;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function toExpiry(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return value.toISOString().slice(0, 7);
  // Excel date serial number (days since 1899-12-30)
  if (typeof value === "number" && value > 20000 && value < 80000) {
    return new Date(Math.round((value - 25569) * 86400000)).toISOString().slice(0, 7);
  }
  const s = String(value).trim();
  // Mar-27, MAR 2027, March/2027, 31-Mar-2027
  const mm = s.match(/^(?:\d{1,2}[\s/-])?([A-Za-z]{3,9})[\s/'-]*(\d{2}|\d{4})$/);
  if (mm) {
    const mon = MONTHS.indexOf(mm[1].slice(0, 3).toLowerCase());
    if (mon !== -1) return `${mm[2].length === 2 ? "20" + mm[2] : mm[2]}-${String(mon + 1).padStart(2, "0")}`;
  }
  // 03/27, 03-2027, 2027-03, 31/03/2027
  let m = s.match(/^(\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (m) return `${m[2].length === 2 ? "20" + m[2] : m[2]}-${m[1].padStart(2, "0")}`;
  m = s.match(/^(\d{4})[/-](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}`;
  m = s.match(/^\d{1,2}[/-](\d{1,2})[/-](\d{4})$/);
  if (m) return `${m[2]}-${m[1].padStart(2, "0")}`;
  return s.slice(0, 20);
}

function text(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();
  return s ? s.slice(0, 200) : null;
}

export type ParseReport = { empty: number; totals: number; expired: number; negative: number; noPrice: number; priceAboveMrp: number; badExpiry: number };

export type ParseResult =
  | { ok: true; rows: ParsedStockRow[]; matched: Field[]; report: ParseReport; headers: string[]; usedMap: ColumnMap }
  | { ok: false; error: string; headers?: string[] };

const TOTAL_RE = /^(grand\s*)?(sub\s*)?total\b|^total\s*(items|amount|value|qty)/i;

/** Finds columns from a saved or chosen mapping (header text), else by known header names. */
function resolveMap(headers: string[], chosen?: ColumnMap): Partial<Record<Field, number>> | null {
  if (!chosen || !chosen.medicine) return null;
  const norm = headers.map((h) => h.trim().toLowerCase());
  const map: Partial<Record<Field, number>> = {};
  for (const [field, header] of Object.entries(chosen) as Array<[Field, string]>) {
    if (!header) continue;
    const idx = norm.indexOf(header.trim().toLowerCase());
    if (idx === -1) return null;
    map[field] = idx;
  }
  return map;
}

export async function parseStockFile(file: File, chosen?: ColumnMap): Promise<ParseResult> {
  const name = file.name.toLowerCase();
  let grid: unknown[][];
  try {
    if (name.endsWith(".xlsx")) {
      grid = (await readSheet(Buffer.from(await file.arrayBuffer()))) as unknown[][];
    } else if (name.endsWith(".csv") || name.endsWith(".txt") || name.endsWith(".tsv")) {
      grid = parseCsv((await file.text()).replace(/^﻿/, ""));
    } else {
      return { ok: false, error: "Please upload an Excel (.xlsx) or CSV file." };
    }
  } catch {
    return { ok: false, error: "We could not read this file. Save it again as .xlsx or .csv and retry." };
  }

  const top = grid.slice(0, 10).map((r) => r.map((c) => String(c ?? "").trim()));
  // With a chosen mapping, the header row is the first top row that has those headers.
  let headerIdx = -1;
  let map: Partial<Record<Field, number>> | null = null;
  if (chosen) {
    headerIdx = top.findIndex((h) => resolveMap(h, chosen) !== null);
    if (headerIdx !== -1) map = resolveMap(top[headerIdx], chosen);
  }
  if (!map) {
    // Pick the row in the top 10 that matches the most columns (and includes a medicine column)
    // so title/store-name rows at the top of Marg/Tally exports are safely skipped.
    let bestScore = 0;
    for (let i = 0; i < top.length; i++) {
      const m = matchColumns(top[i]);
      if (m.medicine === undefined) continue;
      const score = Object.keys(m).length;
      if (score > bestScore) {
        bestScore = score;
        headerIdx = i;
        map = m;
      }
    }
  }
  if (!map || headerIdx === -1) {
    const guess = top.find((h) => h.filter(Boolean).length >= 2) ?? [];
    return {
      ok: false,
      error: "We could not tell which column has the medicine name. Pick the columns below and upload again.",
      headers: guess.filter(Boolean),
    };
  }
  const headers = top[headerIdx];
  const get = (r: unknown[], f: Field) => (map![f] === undefined ? null : r[map![f]!]);
  const thisMonth = new Date().toISOString().slice(0, 7);

  const rows: ParsedStockRow[] = [];
  const report: ParseReport = { empty: 0, totals: 0, expired: 0, negative: 0, noPrice: 0, priceAboveMrp: 0, badExpiry: 0 };
  for (const r of grid.slice(headerIdx + 1)) {
    const rawMedicine = text(get(r, "medicine"));
    if (!rawMedicine) { report.empty++; continue; }
    if (TOTAL_RE.test(rawMedicine)) { report.totals++; continue; }
    const medicine = rawMedicine.replace(/^[\[\]()./\\]+\s*/, "").replace(/\)$/, "").trim() || rawMedicine;
    const expiry = toExpiry(get(r, "expiry"));
    if (expiry && /^\d{4}-\d{2}$/.test(expiry)) {
      if (expiry < thisMonth) { report.expired++; continue; }
    } else if (expiry) report.badExpiry++;
    let quantity = toNumber(get(r, "quantity"));
    if (quantity !== null && quantity < 0) { quantity = 0; report.negative++; }
    const mrp = toNumber(get(r, "mrp"));
    const ptr = toNumber(get(r, "ptr"));
    let price = toNumber(get(r, "price")) ?? mrp;
    if (price !== null && mrp !== null && price > mrp) { price = mrp; report.priceAboveMrp++; }
    if (mrp === null && price === null) report.noPrice++;
    const inferred = inferFromMedicineName(medicine);
    rows.push({
      medicine,
      generic_name: text(get(r, "generic_name")) ?? inferred.generic_name,
      manufacturer: text(get(r, "manufacturer")),
      form: text(get(r, "form")) ?? inferred.form,
      strength: text(get(r, "strength")) ?? inferred.strength,
      pack: text(get(r, "pack")),
      batch: text(get(r, "batch")),
      expiry,
      mrp,
      ptr,
      price,
      quantity,
    });
  }
  if (rows.length === 0) return { ok: false, error: "No medicines were found under the header row (expired batches and total rows are left out).", headers: headers.filter(Boolean) };
  if (rows.length > 20000) return { ok: false, error: "The file has more than 20,000 rows. Please upload one store's stock at a time." };
  const usedMap: ColumnMap = {};
  for (const [f, i] of Object.entries(map) as Array<[Field, number]>) usedMap[f] = headers[i];
  return { ok: true, rows, matched: Object.keys(map) as Field[], report, headers: headers.filter(Boolean), usedMap };
}
