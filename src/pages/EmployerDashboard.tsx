import { useState } from "react";
import type { Employee } from "../lib/payroll";
import EnrollModal from "../components/EnrollModal";

interface EmployerDashboardProps {
  employees: Employee[];
  currentCycle: bigint;
  txPending: boolean;
  connected: boolean;
  balance: bigint;
  onEnroll: (emp: Omit<Employee, "lastPaidCycle">) => Promise<boolean>;
  onDisburse: (id: string) => Promise<boolean>;
  onDisburseAll: () => Promise<void>;
  onRemove: (id: string) => Promise<boolean>;
  onClaimTokens: () => Promise<boolean>;
}

export default function EmployerDashboard({
  employees, currentCycle, txPending, connected, balance,
  onEnroll, onDisburse, onDisburseAll, onRemove, onClaimTokens,
}: EmployerDashboardProps) {
  const [showEnroll, setShowEnroll] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const nextId = String(employees.length + 1);
  const unpaidCount = employees.filter(e => e.lastPaidCycle < currentCycle).length;
  const totalSalary = employees.reduce((acc, e) => acc + e.salary, 0n);

  function fmt(n: bigint) { return Number(n).toLocaleString(); }

  const stats = [
    { label: "Employees", value: String(employees.length), accent: false },
    { label: "Unpaid this cycle", value: String(unpaidCount), accent: unpaidCount > 0, amber: true },
    { label: "Total / cycle", value: fmt(totalSalary) + " tkn", accent: false },
    { label: "Current cycle", value: `#${currentCycle}`, accent: false },
  ];

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Stats grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 10,
      }}>
        {stats.map(s => (
          <div key={s.label} className={`stat-card${s.accent && s.amber ? "" : ""}`} style={{
            borderColor: s.accent ? "rgba(240,165,0,0.25)" : undefined,
            background: s.accent ? "linear-gradient(135deg, var(--card) 0%, rgba(240,165,0,0.03) 100%)" : undefined,
          }}>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-value${s.accent ? " stat-value--amber" : ""}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Balance + Claim row */}
      {connected && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: balance > 0n
            ? "linear-gradient(135deg, var(--card) 0%, rgba(0,229,160,0.04) 100%)"
            : "var(--card)",
          border: `0.5px solid ${balance > 0n ? "rgba(0,229,160,0.2)" : "var(--border)"}`,
          borderRadius: "var(--r-md)",
          
// REPLACE WITH:
          padding: "14px 20px",
          gap: 16, flexWrap: "wrap",
          borderLeft: balance > 0n ? "2px solid var(--accent)" : "2px solid var(--border)",
          transition: "all .3s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div>
              <div style={{
                fontFamily: "var(--mono)", fontSize: 10,
                letterSpacing: ".08em", textTransform: "uppercase",
                color: "var(--muted2)", marginBottom: 4,
              }}>Employer balance</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{
                  fontFamily: "var(--sans)", fontSize: 22, fontWeight: 800,
                  letterSpacing: "-.03em",
                  color: balance > 0n ? "var(--accent)" : "var(--amber)",
                }}>{fmt(balance)}</span>
                <span style={{
                  fontFamily: "var(--mono)", fontSize: 11,
                  color: "var(--muted)",
                }}>tokens</span>
              </div>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onClaimTokens}
            disabled={txPending}
          >
            {txPending
              ? <><span className="spinner" />Claiming…</>
              : <>⬇ Claim tokens</>}
          </button>
        </div>
      )}

      {/* Action bar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button
          className="btn btn-primary"
          onClick={() => setShowEnroll(true)}
          disabled={!connected || txPending}
        >+ Enroll employee</button>

        {unpaidCount > 0 && (
          <button
            className="btn btn-ghost"
            onClick={onDisburseAll}
            disabled={!connected || txPending}
          >
            {txPending
              ? <><span className="spinner" />Processing…</>
              : `Run payroll (${unpaidCount} unpaid)`}
          </button>
        )}

        {!connected && (
          <span style={{
            fontFamily: "var(--mono)", fontSize: 11,
            color: "var(--muted)",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <span className="dot dot-amber" />
            Connect wallet to transact
          </span>
        )}
      </div>

      {/* Employee table */}
      <div style={{
        background: "var(--card)",
        border: "0.5px solid var(--border)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
      }}>
        {/* Table header */}
        <div style={{
          padding: "14px 20px",
          borderBottom: "0.5px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <h3>Employee roster</h3>
          <span style={{
            fontFamily: "var(--mono)", fontSize: 10,
            color: "var(--muted2)", letterSpacing: ".04em",
          }}>
            Private StorageMap · {employees.length} records
          </span>
        </div>

        {employees.length === 0 ? (
          <div style={{
            padding: "52px 24px", textAlign: "center",
            fontFamily: "var(--mono)", fontSize: 12,
            color: "var(--muted2)", lineHeight: 2,
          }}>
            <div style={{ fontSize: 24, marginBottom: 12, opacity: .3 }}>⬡</div>
            No employees enrolled yet.<br />
            Click "+ Enroll employee" to add the first record.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Salary / cycle</th>
                  <th>Status</th>
                  <th className="hide-mobile">Last paid</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => {
                  const paid = emp.lastPaidCycle >= currentCycle;
                  return (
                    <tr key={emp.id}>
                      <td>
                        <span style={{
                          fontFamily: "var(--mono)", fontSize: 11,
                          color: "var(--muted2)",
                        }}>#{emp.id}</span>
                      </td>
                      <td style={{ fontWeight: 600, fontSize: 13 }}>{emp.name}</td>
                      <td>
                        <span style={{ fontFamily: "var(--mono)", fontSize: 13 }}>
                          {fmt(emp.salary)}
                        </span>
                        <span style={{
                          fontFamily: "var(--mono)", fontSize: 10,
                          color: "var(--muted2)", marginLeft: 4,
                        }}>tkn</span>
                      </td>
                      <td>
                        <span className={`badge ${paid ? "badge-green" : "badge-amber"}`}>
                          <span className={`dot ${paid ? "dot-green" : "dot-amber"}`} />
                          {paid ? "Paid" : "Unpaid"}
                        </span>
                      </td>
                      <td className="hide-mobile">
                        <span style={{
                          fontFamily: "var(--mono)", fontSize: 11,
                          color: "var(--muted)",
                        }}>
                          {emp.lastPaidCycle === 0n ? "—" : `Cycle #${emp.lastPaidCycle}`}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          {!paid && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => onDisburse(emp.id)}
                              disabled={!connected || txPending}
                            >Pay</button>
                          )}
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmRemove(emp.id)}
                            disabled={!connected || txPending}
                          >Remove</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Privacy banner */}
      <div style={{
        display: "flex", alignItems: "flex-start", gap: 12,
        background: "var(--accent-dim)",
        border: "0.5px solid rgba(0,229,160,0.12)",
        borderRadius: "var(--r-md)",
        padding: "14px 18px",
      }}>
        <span style={{ color: "var(--accent)", fontSize: 16, flexShrink: 0, marginTop: 1 }}>⬡</span>
        <p style={{
          margin: 0, fontFamily: "var(--mono)", fontSize: 11,
          color: "var(--accent)", lineHeight: 1.8, opacity: .85,
        }}>
          All salary data lives in a private StorageMap on your device.
          The Miden network only stores a commitment hash.
          ZK proofs are generated locally before any transaction is submitted.
        </p>
      </div>

      {/* Enroll modal */}
      {showEnroll && (
        <EnrollModal
          nextId={nextId} pending={txPending}
          onClose={() => setShowEnroll(false)}
          onSubmit={onEnroll}
        />
      )}

      {/* Confirm remove */}
      {confirmRemove && (
        <div
          onClick={() => setConfirmRemove(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            background: "rgba(2,2,10,.9)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="card fade-in"
            style={{
              maxWidth: 380, width: "100%",
              background: "var(--card2)",
              border: "0.5px solid rgba(255,69,96,.25)",
              boxShadow: "var(--shadow-modal)",
            }}
          >
            <h3 style={{ marginBottom: 8 }}>Remove employee #{confirmRemove}?</h3>
            <p style={{ marginBottom: 20 }}>
              This removes the record from the private StorageMap. The action is irreversible without re-enrolling.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn btn-ghost" onClick={() => setConfirmRemove(null)}>Cancel</button>
              <button
                className="btn btn-danger"
                onClick={async () => { await onRemove(confirmRemove); setConfirmRemove(null); }}
                disabled={txPending}
              >
                {txPending ? <><span className="spinner" />Removing…</> : "Remove →"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}