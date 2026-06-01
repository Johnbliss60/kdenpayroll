import type { ProofStep } from "../hooks/usePayroll";

interface ZkProofOverlayProps {
  step: ProofStep;
}

const STEPS = [
  { key: "building",   label: "Building transaction",     detail: "Constructing inputs & outputs" },
  { key: "proving",    label: "Generating ZK proof",      detail: "Local STARK prover running…"   },
  { key: "submitting", label: "Submitting to Miden",      detail: "Broadcasting proven transaction" },
  { key: "done",       label: "Transaction confirmed",    detail: "Committed to Miden testnet"     },
];

export default function ZkProofOverlay({ step }: ZkProofOverlayProps) {
  if (step === "idle") return null;

  const currentIdx = STEPS.findIndex(s => s.key === step);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 300,
      background: "rgba(2,2,10,0.92)",
      backdropFilter: "blur(12px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20,
    }}>
      <div style={{
        width: "100%", maxWidth: 400,
        background: "var(--card2)",
        border: "0.5px solid var(--border2)",
        borderRadius: "var(--r-lg)",
        padding: "28px 24px",
        boxShadow: "var(--shadow-modal), 0 0 60px rgba(0,229,160,0.06)",
        animation: "fade-in .2s ease",
      }}>
        {/* Header */}
        <div style={{ marginBottom: 24, textAlign: "center" }}>
          <div style={{
            width: 44, height: 44,
            background: "var(--accent-dim)",
            border: "0.5px solid rgba(0,229,160,0.2)",
            borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 14px",
            fontSize: 18,
          }}>
            {step === "done" ? "✓" : <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />}
          </div>
          <h3 style={{ marginBottom: 4, color: "var(--white)" }}>
            {step === "done" ? "Proof verified" : "ZK Proof Generation"}
          </h3>
          <p style={{ fontSize: 12 }}>
            {step === "done"
              ? "Transaction successfully submitted on-chain"
              : "Proving transaction locally — no data leaves your device"}
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {STEPS.map((s, i) => {
            const isActive = s.key === step;
            const isDone = i < currentIdx || step === "done";
            const isPending = i > currentIdx && step !== "done";

            return (
              <div key={s.key} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 12px",
                borderRadius: "var(--r-sm)",
                background: isActive ? "rgba(0,229,160,0.06)" : "transparent",
                border: isActive ? "0.5px solid rgba(0,229,160,0.15)" : "0.5px solid transparent",
                transition: "all .2s",
              }}>
                {/* Step indicator */}
                <div style={{
                  width: 22, height: 22, flexShrink: 0,
                  borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: isDone
                    ? "rgba(0,229,160,0.15)"
                    : isActive
                      ? "rgba(0,229,160,0.08)"
                      : "var(--card)",
                  border: `0.5px solid ${
                    isDone ? "rgba(0,229,160,0.4)"
                    : isActive ? "rgba(0,229,160,0.3)"
                    : "var(--border2)"
                  }`,
                  fontSize: 10,
                  color: isDone || isActive ? "var(--accent)" : "var(--muted2)",
                  transition: "all .3s",
                }}>
                  {isDone ? "✓" : isActive ? <span className="spinner" style={{ width: 10, height: 10, borderWidth: 1.5 }} /> : <span style={{ fontFamily: "var(--mono)", fontSize: 9 }}>{i + 1}</span>}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    fontFamily: "var(--mono)", fontSize: 11, fontWeight: 500,
                    color: isDone || isActive ? "var(--white)" : "var(--muted2)",
                    letterSpacing: ".02em", marginBottom: 1,
                    transition: "color .2s",
                  }}>{s.label}</div>
                  {isActive && (
                    <div style={{
                      fontFamily: "var(--mono)", fontSize: 10,
                      color: "var(--accent)", opacity: .7,
                    }}>{s.detail}</div>
                  )}
                </div>

                {isDone && (
                  <div style={{
                    fontFamily: "var(--mono)", fontSize: 10,
                    color: "var(--accent)", opacity: .6,
                  }}>done</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 20, paddingTop: 16,
          borderTop: "0.5px solid var(--border)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{
            display: "inline-block", width: 6, height: 6,
            borderRadius: "50%",
            background: step === "done" ? "var(--accent)" : "var(--amber)",
            boxShadow: step === "done" ? "0 0 6px var(--accent)" : "none",
          }} />
          <span style={{
            fontFamily: "var(--mono)", fontSize: 10,
            color: "var(--muted)", letterSpacing: ".04em",
          }}>
            {step === "done"
              ? "MIDEN TESTNET · CONFIRMED"
              : "MIDEN TESTNET · PROVING LOCALLY"}
          </span>
        </div>
      </div>
    </div>
  );
}