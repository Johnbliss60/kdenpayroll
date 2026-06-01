import { useState } from "react";
import type { Employee } from "../lib/payroll";

interface EnrollModalProps {
  onClose: () => void;
  onSubmit: (emp: Omit<Employee, "lastPaidCycle">) => Promise<boolean>;
  nextId: string;
  pending: boolean;
}

export default function EnrollModal({
  onClose,
  onSubmit,
  nextId,
  pending,
}: EnrollModalProps) {
  const [name, setName] = useState("");
  const [salary, setSalary] = useState("");
  const [recipientId, setRecipientId] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !salary || !recipientId) return;
    const ok = await onSubmit({
      id: nextId,
      name,
      salary: BigInt(salary),
      recipientId,
    });
    if (ok) onClose();
  }

  return (
    // Backdrop
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(6,6,8,.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      {/* Modal card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="card fade-in"
        style={{
          width: "100%",
          maxWidth: 480,
          background: "var(--card2)",
          border: "0.5px solid var(--border2)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <div>
            <h2 style={{ marginBottom: 4 }}>Enroll employee</h2>
            <p style={{ margin: 0 }}>New record in the private StorageMap</p>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon"
            style={{ flexShrink: 0 }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Employee ID (auto) */}
          <div className="field">
            <label className="label">Employee ID</label>
            <input
              className="input"
              value={nextId}
              readOnly
              style={{ opacity: .5, cursor: "not-allowed" }}
            />
          </div>

          {/* Name */}
          <div className="field">
            <label className="label">Full name <span style={{ color: "var(--muted2)" }}>(off-chain only)</span></label>
            <input
              className="input"
              placeholder="e.g. Ada Lovelace"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Salary */}
          <div className="field">
            <label className="label">Salary (token units / cycle)</label>
            <input
              className="input"
              type="number"
              placeholder="e.g. 5000"
              min="1"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              required
            />
          </div>

          {/* Recipient AccountId */}
          <div className="field">
            <label className="label">Employee wallet ID (bech32 / hex)</label>
            <input
              className="input"
              placeholder="0x… or mm1q…"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              required
            />
          </div>

          {/* Privacy note */}
          <div
            style={{
              background: "var(--accent-dim)",
              border: "0.5px solid rgba(127,255,143,.15)",
              borderRadius: "var(--r-sm)",
              padding: "10px 14px",
              fontFamily: "var(--mono)",
              fontSize: 11,
              color: "var(--accent)",
              lineHeight: 1.6,
            }}
          >
            Salary and recipient data go into a private StorageMap.
            Only the root commitment is posted on-chain.
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={pending || !name || !salary || !recipientId}
            >
              {pending ? <><span className="spinner" /> Proving…</> : "Enroll →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
