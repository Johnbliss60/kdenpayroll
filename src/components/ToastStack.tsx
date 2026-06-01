import type { Toast } from "../hooks/usePayroll";

interface ToastStackProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

const ICONS: Record<Toast["type"], string> = {
  success: "✓",
  error:   "✕",
  info:    "·",
};

export default function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{
            fontFamily: "var(--mono)",
            fontSize: 12,
            color: t.type === "success" ? "var(--accent)"
                 : t.type === "error"   ? "var(--red)"
                 : "var(--purple)",
            flexShrink: 0,
            marginTop: 1,
          }}>{ICONS[t.type]}</span>
          <div className="toast-msg">
            {t.message}
            {t.txId && t.txId !== "local" && (
              <div className="toast-txid">
                <span style={{ color: "var(--muted2)" }}>txid </span>
                <a
                  href={`https://testnet.midenscan.com/tx/${t.txId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "var(--accent)", textDecoration: "none",
                    opacity: .7,
                  }}
                >
                  {t.txId.slice(0, 18)}…
                </a>
              </div>
            )}
          </div>
          <button
            className="toast-close"
            onClick={() => onDismiss(t.id)}
          >✕</button>
        </div>
      ))}
    </div>
  );
}