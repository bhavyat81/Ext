import {
  getStorageData,
  saveTrackedItems,
  addAlert,
} from "../shared/storage";
import { parsePage } from "../shared/detector";
import type { TrackedItem, AlertRecord, StockStatus } from "../shared/types";

const ALARM_NAME = "tcg-drop-check";
const MIN_CHECK_INTERVAL = 1; // minutes

// ── Init ──────────────────────────────────────────────────────────────────────
chrome.runtime.onInstalled.addListener(() => {
  scheduleAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  scheduleAlarm();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkAllItems();
  }
});

// Re-schedule when settings change
chrome.storage.onChanged.addListener((changes) => {
  if (changes.settings) {
    scheduleAlarm();
  }
});

async function scheduleAlarm() {
  const { settings } = await getStorageData();
  await chrome.alarms.clear(ALARM_NAME);
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: Math.max(
      MIN_CHECK_INTERVAL,
      settings.defaultCheckInterval
    ),
  });
}

// ── Core check loop ───────────────────────────────────────────────────────────
async function checkAllItems() {
  const { trackedItems, settings } = await getStorageData();
  if (!trackedItems.length) return;

  const now = Date.now();
  const updatedItems: TrackedItem[] = [];

  for (const item of trackedItems) {
    const intervalMs = item.checkInterval * 60 * 1000;
    if (item.lastChecked && now - item.lastChecked < intervalMs) {
      updatedItems.push(item);
      continue;
    }

    try {
      const { title, price, stockStatus } = await fetchAndParse(item.url);
      const changes: AlertRecord[] = [];

      // Detect stock change
      if (
        item.stockStatus !== "unknown" &&
        stockStatus !== "unknown" &&
        stockStatus !== item.stockStatus
      ) {
        const type =
          stockStatus === "in_stock" ? "stock_in" : "stock_out";
        changes.push(makeAlert(item, type, stockStatusLabel(item.stockStatus), stockStatusLabel(stockStatus)));
      }

      // Detect price change
      if (
        price &&
        item.price &&
        price !== item.price
      ) {
        changes.push(makeAlert(item, "price_change", item.price, price));
      }

      // Save alerts & notify
      for (const change of changes) {
        await addAlert(change);
        if (settings.notificationsEnabled) {
          sendNotification(change);
        }
      }

      updatedItems.push({
        ...item,
        title: title ?? item.title,
        price: price ?? item.price,
        stockStatus,
        lastChecked: now,
        error: null,
      });
    } catch (err) {
      updatedItems.push({
        ...item,
        lastChecked: now,
        error: err instanceof Error ? err.message : "Failed to fetch",
      });
    }
  }

  await saveTrackedItems(updatedItems);
}

async function fetchAndParse(url: string) {
  const resp = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const html = await resp.text();
  return parsePage(url, html);
}

function makeAlert(
  item: TrackedItem,
  type: AlertRecord["type"],
  oldValue: string | null,
  newValue: string | null
): AlertRecord {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    itemId: item.id,
    itemTitle: item.title,
    itemUrl: item.url,
    type,
    oldValue,
    newValue,
    timestamp: Date.now(),
  };
}

function stockStatusLabel(status: StockStatus): string {
  switch (status) {
    case "in_stock":
      return "In Stock";
    case "out_of_stock":
      return "Out of Stock";
    default:
      return "Unknown";
  }
}

function sendNotification(alert: AlertRecord) {
  let title = "";
  let message = "";

  switch (alert.type) {
    case "stock_in":
      title = "🟢 Back In Stock!";
      message = `${alert.itemTitle} is now available!`;
      break;
    case "stock_out":
      title = "🔴 Now Out of Stock";
      message = `${alert.itemTitle} just sold out.`;
      break;
    case "price_change":
      title = "💰 Price Changed";
      message = `${alert.itemTitle}: ${alert.oldValue} → ${alert.newValue}`;
      break;
  }

  chrome.notifications.create({
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon128.png"),
    title,
    message,
    priority: 2,
  });
}

// Allow popup to trigger an immediate check
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "CHECK_NOW") {
    checkAllItems().then(() => sendResponse({ ok: true }));
    return true; // async
  }
  if (msg.type === "CHECK_ITEM") {
    const itemId: string = msg.itemId;
    getStorageData().then(async ({ trackedItems, settings }) => {
      const item = trackedItems.find((i) => i.id === itemId);
      if (!item) return sendResponse({ ok: false });
      try {
        const { title, price, stockStatus } = await fetchAndParse(item.url);
        const now = Date.now();
        const changes: AlertRecord[] = [];

        if (
          item.stockStatus !== "unknown" &&
          stockStatus !== "unknown" &&
          stockStatus !== item.stockStatus
        ) {
          const type = stockStatus === "in_stock" ? "stock_in" : "stock_out";
          changes.push(makeAlert(item, type, stockStatusLabel(item.stockStatus), stockStatusLabel(stockStatus)));
        }
        if (price && item.price && price !== item.price) {
          changes.push(makeAlert(item, "price_change", item.price, price));
        }

        for (const change of changes) {
          await addAlert(change);
          if (settings.notificationsEnabled) sendNotification(change);
        }

        const updated = trackedItems.map((i) =>
          i.id === itemId
            ? { ...i, title: title ?? i.title, price: price ?? i.price, stockStatus, lastChecked: now, error: null }
            : i
        );
        await saveTrackedItems(updated);
        sendResponse({ ok: true });
      } catch (err) {
        const updated = trackedItems.map((i) =>
          i.id === itemId ? { ...i, lastChecked: Date.now(), error: err instanceof Error ? err.message : "Failed" } : i
        );
        await saveTrackedItems(updated);
        sendResponse({ ok: false, error: err instanceof Error ? err.message : "Failed" });
      }
    });
    return true;
  }
});
