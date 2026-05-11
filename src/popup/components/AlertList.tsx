import type { AlertRecord } from "../../shared/types";

interface Props {
  alerts: AlertRecord[];
}

const ICONS: Record<AlertRecord["type"], string> = {
  stock_in: "🟢",
  stock_out: "🔴",
  price_change: "💰",
};

const LABELS: Record<AlertRecord["type"], string> = {
  stock_in: "Back In Stock",
  stock_out: "Sold Out",
  price_change: "Price Changed",
};

export default function AlertList({ alerts }: Props) {
  if (alerts.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔔</div>
        <div className="empty-title">No alerts yet</div>
        <div className="empty-desc">
          Alerts will appear here when a tracked product changes stock status or
          price. Add items to your watchlist to get started.
        </div>
      </div>
    );
  }

  return (
    <>
      {alerts.map((alert) => (
        <div key={alert.id} className="alert-item">
          <div className={`alert-icon-wrap ${alert.type}`}>
            {ICONS[alert.type]}
          </div>
          <div className="alert-body">
            <div className="alert-title">{alert.itemTitle}</div>
            <div className="alert-detail">
              {LABELS[alert.type]}
              {alert.type === "price_change" &&
                alert.oldValue &&
                alert.newValue && (
                  <> &mdash; {alert.oldValue} → {alert.newValue}</>
                )}
              {(alert.type === "stock_in" || alert.type === "stock_out") &&
                alert.newValue && (
                  <> &mdash; {alert.newValue}</>
                )}
            </div>
            <div className="alert-time">{formatTime(alert.timestamp)}</div>
          </div>
          <a
            href={alert.itemUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost btn-sm"
            style={{ flexShrink: 0 }}
          >
            View →
          </a>
        </div>
      ))}
    </>
  );
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return (
    d.toLocaleDateString([], { month: "short", day: "numeric" }) +
    " " +
    d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
}
