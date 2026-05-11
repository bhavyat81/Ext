import { useState, useEffect, useCallback } from "react";
import type { TrackedItem, AlertRecord, AppSettings, ThemeName } from "../shared/types";
import { DEFAULT_SETTINGS } from "../shared/types";
import {
  getStorageData,
  saveTrackedItems,
  saveSettings,
  clearAlerts,
} from "../shared/storage";
import ItemCard from "./components/ItemCard";
import AlertList from "./components/AlertList";
import AddItemForm from "./components/AddItemForm";
import SettingsPanel from "./components/SettingsPanel";
import ThemeSwitcher from "./components/ThemeSwitcher";

type Tab = "watch" | "alerts" | "settings";

export default function App() {
  const [tab, setTab] = useState<Tab>("watch");
  const [items, setItems] = useState<TrackedItem[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [checking, setChecking] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const loadData = useCallback(async () => {
    const data = await getStorageData();
    setItems(data.trackedItems);
    setAlerts(data.alerts);
    setSettings(data.settings);
    setLoaded(true);
  }, []);

  useEffect(() => {
    loadData();
    // Refresh data every 10s to pick up background worker updates
    const timer = setInterval(loadData, 10_000);
    return () => clearInterval(timer);
  }, [loadData]);

  // Keep chrome.storage in sync with local state changes
  const updateItems = useCallback(async (updated: TrackedItem[]) => {
    await saveTrackedItems(updated);
    setItems(updated);
  }, []);

  const handleAddItem = useCallback(
    async (item: TrackedItem) => {
      const updated = [...items, item];
      await updateItems(updated);
      // trigger immediate check for new item
      chrome.runtime.sendMessage({ type: "CHECK_ITEM", itemId: item.id }, () => {
        loadData();
      });
    },
    [items, updateItems, loadData]
  );

  const handleRemoveItem = useCallback(
    async (id: string) => {
      const updated = items.filter((i) => i.id !== id);
      await updateItems(updated);
    },
    [items, updateItems]
  );

  const handleRefreshItem = useCallback(
    async (id: string) => {
      chrome.runtime.sendMessage({ type: "CHECK_ITEM", itemId: id }, () => {
        loadData();
      });
    },
    [loadData]
  );

  const handleCheckAll = useCallback(async () => {
    setChecking(true);
    chrome.runtime.sendMessage({ type: "CHECK_NOW" }, () => {
      setTimeout(loadData, 1500);
      setChecking(false);
    });
  }, [loadData]);

  const handleClearAlerts = useCallback(async () => {
    await clearAlerts();
    setAlerts([]);
  }, []);

  const handleSettingsChange = useCallback(
    async (s: AppSettings) => {
      await saveSettings(s);
      setSettings(s);
    },
    []
  );

  const handleThemeChange = useCallback(
    (theme: ThemeName) => {
      const updated = { ...settings, theme };
      handleSettingsChange(updated);
    },
    [settings, handleSettingsChange]
  );

  const unreadAlerts = alerts.filter(
    (a) => a.timestamp > (Date.now() - 24 * 60 * 60 * 1000)
  ).length;

  const inStockCount = items.filter((i) => i.stockStatus === "in_stock").length;
  const outStockCount = items.filter((i) => i.stockStatus === "out_of_stock").length;

  if (!loaded) {
    return (
      <div data-theme="midnight" className="app" style={{ alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div data-theme={settings.theme} className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🃏</div>
          <div>
            <div className="header-title">TCG Drop Alert</div>
            <div className="header-subtitle">Pokémon &amp; TCG tracker</div>
          </div>
        </div>
        <div className="header-actions">
          <ThemeSwitcher current={settings.theme} onChange={handleThemeChange} />
        </div>
      </header>

      {/* ── Tabs ── */}
      <nav className="tabs">
        <button
          className={`tab-btn${tab === "watch" ? " active" : ""}`}
          onClick={() => setTab("watch")}
        >
          Watchlist
          {items.length > 0 && (
            <span className="tab-badge">{items.length}</span>
          )}
        </button>
        <button
          className={`tab-btn${tab === "alerts" ? " active" : ""}`}
          onClick={() => setTab("alerts")}
        >
          Alerts
          {unreadAlerts > 0 && (
            <span className="tab-badge">{unreadAlerts}</span>
          )}
        </button>
        <button
          className={`tab-btn${tab === "settings" ? " active" : ""}`}
          onClick={() => setTab("settings")}
        >
          Settings
        </button>
      </nav>

      {/* ── Content ── */}
      <main className="content">
        {tab === "watch" && (
          <>
            {/* Stats */}
            {items.length > 0 && (
              <div className="stats-bar">
                <div className="stat-card">
                  <div className="stat-value">{items.length}</div>
                  <div className="stat-label">Tracked</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value in">{inStockCount}</div>
                  <div className="stat-label">In Stock</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value out">{outStockCount}</div>
                  <div className="stat-label">Sold Out</div>
                </div>
              </div>
            )}

            {/* Add form */}
            <AddItemForm
              defaultInterval={settings.defaultCheckInterval}
              onAdd={handleAddItem}
            />

            {/* Toolbar */}
            {items.length > 0 && (
              <div className="toolbar">
                <span className="toolbar-left">
                  {items.length} item{items.length !== 1 ? "s" : ""} tracked
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={handleCheckAll}
                  disabled={checking}
                >
                  {checking ? (
                    <>
                      <span className="spinner" />
                      Checking…
                    </>
                  ) : (
                    "🔄 Check All"
                  )}
                </button>
              </div>
            )}

            {/* Items */}
            {items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🎴</div>
                <div className="empty-title">No items tracked yet</div>
                <div className="empty-desc">
                  Paste a Pokémon Center, TCGPlayer, Amazon, Target, or any
                  product URL above to start monitoring for drops &amp; price
                  changes.
                </div>
              </div>
            ) : (
              items.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemoveItem}
                  onRefresh={handleRefreshItem}
                />
              ))
            )}
          </>
        )}

        {tab === "alerts" && (
          <>
            {alerts.length > 0 && (
              <div className="toolbar">
                <span className="toolbar-left">
                  {alerts.length} alert{alerts.length !== 1 ? "s" : ""}
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={handleClearAlerts}
                >
                  Clear All
                </button>
              </div>
            )}
            <AlertList alerts={alerts} />
          </>
        )}

        {tab === "settings" && (
          <SettingsPanel settings={settings} onChange={handleSettingsChange} />
        )}
      </main>
    </div>
  );
}
