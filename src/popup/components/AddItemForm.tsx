import { useState } from "react";
import type { TrackedItem } from "../../shared/types";

interface Props {
  defaultInterval: number;
  onAdd: (item: TrackedItem) => Promise<void>;
}

export default function AddItemForm({ defaultInterval, onAdd }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = url.trim();
    if (!trimmed) return;

    // Basic URL validation
    try {
      new URL(trimmed);
    } catch {
      setError("Please enter a valid URL");
      return;
    }

    setLoading(true);
    try {
      const newItem: TrackedItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        url: trimmed,
        title: hostnameLabel(trimmed),
        price: null,
        stockStatus: "unknown",
        lastChecked: null,
        addedAt: Date.now(),
        checkInterval: defaultInterval,
        error: null,
      };
      await onAdd(newItem);
      setUrl("");
    } catch {
      setError("Failed to add item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <div className="add-form-title">➕ Track a Product</div>
      <div className="input-row">
        <input
          className="input-field"
          type="url"
          placeholder="Paste product URL (pokemoncenter.com, tcgplayer.com…)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
        />
        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading || !url.trim()}
        >
          {loading ? <span className="spinner" /> : "Track"}
        </button>
      </div>
      {error && (
        <div style={{ fontSize: 11, color: "var(--out-stock)" }}>{error}</div>
      )}
    </form>
  );
}

function hostnameLabel(url: string): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] ?? "";
    const slug = last
      .replace(/[-_]/g, " ")
      .replace(/\.[^.]+$/, "")
      .trim();
    if (slug.length > 4) {
      return slug.charAt(0).toUpperCase() + slug.slice(1);
    }
    return u.hostname.replace(/^www\./, "");
  } catch {
    return url.slice(0, 40);
  }
}
