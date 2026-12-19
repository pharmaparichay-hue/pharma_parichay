export type Field = "medicine" | "generic_name" | "manufacturer" | "batch" | "expiry" | "mrp" | "ptr" | "price" | "quantity";

export const STOCK_FIELDS: Array<{ key: Field; label: string; required?: boolean }> = [
  { key: "medicine", label: "Medicine / item name", required: true },
  { key: "generic_name", label: "Generic / salt" },
  { key: "manufacturer", label: "Company" },
  { key: "batch", label: "Batch" },
  { key: "expiry", label: "Expiry" },
  { key: "mrp", label: "MRP" },
  { key: "ptr", label: "PTR (Purchase rate)" },
  { key: "price", label: "Selling price" },
  { key: "quantity", label: "Quantity in stock" },
];

/** A saved mapping: field → header text, as the owner chose it. */
export type ColumnMap = Partial<Record<Field, string>>;
