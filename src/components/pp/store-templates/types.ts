import type { Lang } from "@/lib/i18n";
import type { DayHours } from "@/lib/setup";
import type { StockTableCol, VisibleStockCols } from "@/lib/stock-fields";
import type { Licence, StockItem, StoreListItem } from "@/lib/stores";

/** Computed view props shared across custom storefront templates. */
export type StoreTemplateProps = {
  store: StoreListItem;
  preview: boolean;
  lang: Lang;
  visibleCols: VisibleStockCols;
  colOrder: StockTableCol[];
  licences: Licence[];
  hours: DayHours[];
  logo: string | null;
  photo: string | null;
  showcasePhoto: string | null;
  heroBg: string | null;
  status: { open: boolean; text: string };
  stock: StockItem[];
  fresh: boolean;
  qr: string;
  mapUrl: string;
  batches: number;
  medicines: number;
};
