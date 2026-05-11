# TCG Drop Alert — Chrome Extension

> Track Pokémon & TCG product pages for stock and price changes. Get instant browser alerts when items drop back in stock or prices change.

---

## ✨ Features

- 🎴 **Watchlist** — Add any product URL to track (Pokémon Center, TCGPlayer, Amazon, Target, Walmart, or any site)
- 🔔 **Instant Alerts** — Browser notifications when stock or price changes
- 💰 **Price Tracking** — Detect price drops and increases
- 📊 **Dashboard** — Clean UI showing stock status for all tracked items
- 🎨 **5 Themes** — Midnight, Neon, Purple, Gold, Light
- ⚙️ **Configurable** — Set check intervals, toggle notifications
- 🔒 **Safe** — Read-only monitoring only. No auto-checkout or bot behavior.

---

## 🏗 Tech Stack

- **Manifest V3** Chrome Extension
- **React 19 + TypeScript** — Popup UI
- **Vite** — Build tool
- **Chrome Storage API** — Local data persistence
- **Chrome Alarms API** — Background periodic checks
- **Chrome Notifications API** — Push alerts

---

## 🚀 Setup & Build

### Prerequisites

- Node.js 18+
- npm 9+

### Install Dependencies

```bash
npm install
```

### Build the Extension

```bash
npm run build
```

This outputs the built extension to the `dist/` folder.

### Development (watch mode)

```bash
npm run dev
```

---

## 📦 Loading in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder from this project
5. The **TCG Drop Alert** extension icon will appear in your toolbar

---

## 🎮 How to Use

1. Click the extension icon in Chrome toolbar
2. Paste a product URL in the **Track a Product** field and click **Track**
3. The extension will immediately check the page and show stock/price status
4. Background checks run automatically at your configured interval
5. Browser notifications fire when stock or price changes
6. View all recent alerts in the **Alerts** tab

### Supported Sites (with enhanced parsing)
- pokemoncenter.com
- tcgplayer.com
- amazon.com
- target.com
- walmart.com
- Any product page with standard HTML (generic heuristics)

---

## 🏛 Project Structure

```
src/
├── popup/              # React popup UI
│   ├── index.html      # HTML entry point
│   ├── main.tsx        # React root
│   ├── App.tsx         # Main app component
│   ├── styles.css      # All styles + theme variables
│   └── components/
│       ├── AddItemForm.tsx    # Add tracked item form
│       ├── AlertList.tsx      # Recent alerts list
│       ├── ItemCard.tsx       # Tracked item card
│       ├── SettingsPanel.tsx  # Settings & theme
│       └── ThemeSwitcher.tsx  # Theme dot switcher
├── background/
│   └── service-worker.ts  # Background checks + notifications
└── shared/
    ├── types.ts         # TypeScript types
    ├── storage.ts       # Chrome storage helpers
    └── detector.ts      # Page parsing heuristics
public/
├── manifest.json        # Extension manifest (MV3)
└── icons/               # Extension icons (16/32/48/128px)
```

---

## 🎨 Themes

| Theme | Description |
|-------|-------------|
| 🌌 Midnight | Dark navy with violet accent (default) |
| ⚡ Neon | Deep black with cyan/magenta neon glow |
| 🔮 Purple | Rich dark purple with gold highlights |
| ✨ Gold | Dark warm gold collector aesthetic |
| ☀️ Light | Clean white with purple accents |

---

## 🔧 Extensibility

The detection logic in `src/shared/detector.ts` uses a **site adapters** pattern. To add a new site:

```typescript
const SITE_ADAPTERS: SiteAdapter[] = [
  // ... existing adapters ...
  {
    hostname: /mynewsite\.com/i,
    parse: parseMyNewSite,
  },
];

function parseMyNewSite(html: string): ParsedPageData {
  // custom parsing logic
}
```

---

## ⚠️ Important Notes

- This extension performs **read-only** page fetches — no automated purchasing
- Some sites may block fetch requests from extensions (CORS/bot protection)
- Check intervals below 1 minute are not supported (Chrome Alarms API minimum)
- Notification permissions must be granted in Chrome settings

---

## 📄 License

ISC
