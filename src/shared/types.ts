export type StockStatus = "in_stock" | "out_of_stock" | "unknown";

export interface TrackedItem {
  id: string;
  url: string;
  title: string;
  price: string | null;
  stockStatus: StockStatus;
  lastChecked: number | null;
  addedAt: number;
  checkInterval: number; // minutes
  error: string | null;
}

export interface AlertRecord {
  id: string;
  itemId: string;
  itemTitle: string;
  itemUrl: string;
  type: "stock_in" | "stock_out" | "price_change";
  oldValue: string | null;
  newValue: string | null;
  timestamp: number;
}

export type ThemeName = "midnight" | "neon" | "purple" | "gold" | "light";

export interface AppSettings {
  theme: ThemeName;
  defaultCheckInterval: number; // minutes
  notificationsEnabled: boolean;
}

export interface StorageData {
  trackedItems: TrackedItem[];
  alerts: AlertRecord[];
  settings: AppSettings;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "midnight",
  defaultCheckInterval: 5,
  notificationsEnabled: true,
};
