import type { SalaryNote } from "../lib/payroll";

interface EmployeeWalletProps {
  salaryNotes: SalaryNote[];
  balance: bigint;
  txPending: boolean;
  connected: boolean;
  onSync: () => Promise<void>;
  onRedeem: (noteId: string) => Promise<boolean>;
}

export default function EmployeeWallet({
  salaryNotes, balance, txPending, connected, onSync, onRedeem,
}: EmployeeWalletProps) {
  function fmt(n: bigint) { return Number(n).toLocaleString(); }

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Balance card */}
      <div style={{
        background: balance > 0n
          ? "linear-gradient(135deg, var(--card) 0%, rgba(0,229,160,0.05) 100%)"
          : "var(--card)",
        border: `0.5px solid ${balance > 0n ? "rgba(0,229,160,0.2)" : "var(--border)"}`,
        borderRadius: "var(--r-lg)",
        padding: "28px 24px",
        display: "flex", alignItems: "center",
        justifyContent: "space-between", flexWrap: "wrap", gap: 20,
        boxShadow: balance > 0n ? "var(--shadow-glow)" : "var(--shadow-card)",
        transition: "all .3s",
      }}>
        <div>
          <div style={{
            fontFamily: "var(--mono)", fontSize: 10,
            letterSpacing: ".08em", textTransform: "uppercase",
            color: "var(--muted2)", marginBottom: 8,
          }}>Wallet balance</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{
              fontFamily: "var(--sans)", fontSize: 40, fontWeight: 800,
              letterSpacing: "-.04em", lineHeight: 1,
              color: balance > 0n ? "var(--accent)" : "var(--white)",
            }}>{fmt(balance)}</span>
            <span style={{
              fontFamily: "var(--mono)", fontSize: 13,
              color: "var(--muted)",
            }}>tokens</span>
          </div>
        </div>
        <button
          className="btn btn-ghost"
          onClick={onSync}
          disabled={!connected || txPending}
        >
          {txPending
            ? <><span className="spinner" />Syncing…</>
            : <>↻ Sync notes</>}
        </button>
      </div>

      {/* Pending notes */}
      <div style={{
        background: "var(--card)",
        border: "0.5px solid var(--border)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
      }}>
        <div style={{
          padding: "14px 20px",
          borderBottom: "0.5px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <h3>Pending salary notes</h3>
          {salaryNotes.length > 0 && (
            <span className="badge badge-amber">{salaryNotes.length} pending</span>
          )}
        </div>

        {!connected ? (
          <div style={{
            padding: "52px 24px", textAlign: "center",
            fontFamily: "var(--mono)", fontSize: 12, color: "var(--muted2)", lineHeight: 2,
          }}>
            <div style={{ fontSize: 24, marginBottom: 12, opacity: .3 }}>⬡</div>
            Connect your Miden wallet to view incoming salary notes.
          </div>
        ) : salaryNotes.length === 0 ? (
          <div style={{
            padding: "52px 24px", textAlign: "center",
            fontFamily: "var(--mono)", fontSize: 12, color: "var(--muted2)", lineHeight: 2,
          }}>
            <div style={{ fontSize: 24, marginBottom: 12, opacity: .3 }}>⬡</div>
            No pending notes.<br />
            Click "↻ Sync notes" to check for new salary payments.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Note ID</th>
                  <th>Amount</th>
                  <th className="hide-mobile">Faucet</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {salaryNotes.map(note => (
                  <tr key={note.noteId}>
                    <td>
                      <span style={{
                        fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)",
                      }}>{note.noteId.slice(0, 14)}…</span>
                    </td>
                    <td>
                      <span style={{
                        fontFamily: "var(--mono)", fontSize: 15,
                        fontWeight: 500, color: "var(--accent)",
                      }}>{fmt(note.amount)}</span>
                      <span style={{
                        fontFamily: "var(--mono)", fontSize: 10,
                        color: "var(--muted2)", marginLeft: 4,
                      }}>tkn</span>
                    </td>
                    <td className="hide-mobile">
                      <span style={{
                        fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)",
                      }}>{note.faucetId.slice(0, 14)}…</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => onRedeem(note.noteId)}
                          disabled={txPending}
                        >
                          {txPending ? <span className="spinner" /> : "Redeem →"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* How it works */}
      <div style={{
        background: "var(--card)",
        border: "0.5px solid var(--border)",
        borderRadius: "var(--r-lg)",
        padding: "20px 24px",
      }}>
        <h3 style={{ marginBottom: 16 }}>How your salary arrives</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { step: "01", title: "Employer runs payroll", desc: "A ZK-proven P2ID note addressed to your wallet is generated locally and submitted to Miden testnet." },
            { step: "02", title: "Note routed via relay", desc: "The encrypted note payload is delivered via Miden's note transport layer — only you can read it." },
            { step: "03", title: "You sync & redeem", desc: "Sync to discover the note, then redeem to prove consumption locally and credit your balance." },
          ].map(item => (
            <div key={item.step} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <span style={{
                fontFamily: "var(--mono)", fontSize: 10,
                color: "var(--accent)", letterSpacing: ".06em",
                flexShrink: 0, paddingTop: 2, opacity: .7,
              }}>{item.step}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--white)", marginBottom: 3 }}>
                  {item.title}
                </div>
                <p style={{ margin: 0, fontSize: 12 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}