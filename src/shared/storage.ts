import type { StorageData, TrackedItem, AlertRecord, AppSettings } from "./types";
import { DEFAULT_SETTINGS } from "./types";

export async function getStorageData(): Promise<StorageData> {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      ["trackedItems", "alerts", "settings"],
      (result) => {
        resolve({
          trackedItems: result.trackedItems ?? [],
          alerts: result.alerts ?? [],
          settings: { ...DEFAULT_SETTINGS, ...(result.settings ?? {}) },
        });
      }
    );
  });
}

export async function saveTrackedItems(items: TrackedItem[]): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ trackedItems: items }, resolve);
  });
}

export async function saveAlerts(alerts: AlertRecord[]): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ alerts }, resolve);
  });
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ settings }, resolve);
  });
}

export async function addAlert(alert: AlertRecord): Promise<void> {
  const data = await getStorageData();
  const alerts = [alert, ...data.alerts].slice(0, 100); // keep last 100
  await saveAlerts(alerts);
}

export async function clearAlerts(): Promise<void> {
  await saveAlerts([]);
}
