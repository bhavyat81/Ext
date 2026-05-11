import { useState } from "react";
import type { TrackedItem } from "../../shared/types";

interface Props {
  item: TrackedItem;
  onRemove: (id: string) => Promise<void>;
  onRefresh: (id: string) => void;
}

export default function ItemCard({ item, onRemove, onRefresh }: Props) {
  const [removing, setRemoving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    await onRemove(item.id);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh(item.id);
    setTimeout(() => setRefreshing(false), 3000);
  };

  return (
    <div className={`item-card ${item.stockStatus}`}>
      <div className="item-card-header">
        <div className="item-title">
          <a href={item.url} target="_blank" rel="noreferrer">
            {item.title}
          </a>
        </div>
        <div className="item-card-actions">
          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Check now"
            data-tip="Check now"
          >
            {refreshing ? <span className="spinner" /> : "🔄"}
          </button>
          <button
            className="btn btn-danger btn-icon btn-sm"
            onClick={handleRemove}
            disabled={removing}
            title="Remove"
            data-tip="Remove"
          >
            {removing ? <span className="spinner" /> : "✕"}
          </button>
        </div>
      </div>

      <div className="item-meta">
        <StockBadge status={item.stockStatus} />
        {item.price && (
          <span className="price-chip">💰 {item.price}</span>
        )}
      </div>

      <div className="item-url">{item.url}</div>

      <div className="item-footer">
        <span className="last-checked">
          {item.lastChecked
            ? `Checked ${timeAgo(item.lastChecked)}`
            : "Not checked yet"}
        </span>
        {item.error && (
          <span className="error-chip" title={item.error}>
            ⚠ Error
          </span>
        )}
      </div>
    </div>
  );
}

function StockBadge({ status }: { status: TrackedItem["stockStatus"] }) {
  const labels = {
    in_stock: "In Stock",
    out_of_stock: "Out of Stock",
    unknown: "Unknown",
  };
  return (
    <span className={`stock-badge ${status}`}>
      <span className="stock-dot" />
      {labels[status]}
    </span>
  );
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins === 1) return "1 min ago";
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours === 1) return "1 hr ago";
  if (hours < 24) return `${hours} hrs ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
