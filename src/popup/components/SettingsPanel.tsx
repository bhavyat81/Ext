import type { AppSettings, ThemeName } from "../../shared/types";

interface Props {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}

const THEMES: { value: ThemeName; label: string }[] = [
  { value: "midnight", label: "🌌 Midnight" },
  { value: "neon", label: "⚡ Neon" },
  { value: "purple", label: "🔮 Purple" },
  { value: "gold", label: "✨ Gold" },
  { value: "light", label: "☀️ Light" },
];

const INTERVALS = [
  { value: 1, label: "1 minute" },
  { value: 2, label: "2 minutes" },
  { value: 5, label: "5 minutes" },
  { value: 10, label: "10 minutes" },
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 60, label: "1 hour" },
];

export default function SettingsPanel({ settings, onChange }: Props) {
  const update = (patch: Partial<AppSettings>) =>
    onChange({ ...settings, ...patch });

  return (
    <>
      <div className="settings-section">
        <div className="settings-title">Appearance</div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Theme</div>
            <div className="setting-desc">Choose your preferred look</div>
          </div>
          <select
            className="select-field"
            value={settings.theme}
            onChange={(e) => update({ theme: e.target.value as ThemeName })}
          >
            {THEMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-title">Tracking</div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Check interval</div>
            <div className="setting-desc">How often to poll tracked pages</div>
          </div>
          <select
            className="select-field"
            value={settings.defaultCheckInterval}
            onChange={(e) =>
              update({ defaultCheckInterval: Number(e.target.value) })
            }
          >
            {INTERVALS.map((i) => (
              <option key={i.value} value={i.value}>
                {i.label}
              </option>
            ))}
          </select>
        </div>

        <hr className="divider" />

        <div className="setting-row">
          <div>
            <div className="setting-label">Notifications</div>
            <div className="setting-desc">
              Browser push alerts for stock/price changes
            </div>
          </div>
          <label className="toggle-wrap">
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                update({ notificationsEnabled: e.target.checked })
              }
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-title">About</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.7 }}>
          <p>
            <strong style={{ color: "var(--text-secondary)" }}>TCG Drop Alert v1.0</strong>
          </p>
          <p>Tracks Pokémon, TCGPlayer, and other product pages for stock and price changes.</p>
          <p style={{ marginTop: 8 }}>
            🔒 All monitoring is read-only. No automated buying or checkout.
          </p>
          <p style={{ marginTop: 4 }}>
            📦 Supports: Pokémon Center, TCGPlayer, Amazon, Target, Walmart, and any generic product page.
          </p>
        </div>
      </div>
    </>
  );
}
