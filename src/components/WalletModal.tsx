import { useState, useRef } from "react";

interface WalletModalProps {
  onConnect: (accountId: string) => void;
  onClose: () => void;
}

type Step = "choose" | "creating" | "created" | "restoring";

export default function WalletModal({ onConnect, onClose }: WalletModalProps) {
  const [step, setStep] = useState<Step>("choose");
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [manualId, setManualId] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // ── Download helper ────────────────────────────────────────────
  function downloadBytes(bytes: Uint8Array, filename: string) {
// To:
  const blob = new Blob([bytes as BlobPart], { type: "application/octet-stream" });    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── Create new wallet ──────────────────────────────────────────
  async function handleCreate() {
    setStep("creating");
    setError("");
    try {
      setProgress("Initialising Miden client…");
      const { MidenClient } = await import("@miden-sdk/miden-sdk");

      setProgress("Connecting to testnet…");
      const client = await MidenClient.createTestnet();

      setProgress("Syncing with testnet…");
      try { await client.sync(); } catch {}

      setProgress("Creating wallet on testnet…");
      const account = await client.accounts.create();
      const id = account.id().toString();

      setProgress("Exporting wallet backup…");
      try {
        // Export the account to an AccountFile and download it
        const accountFile = await client.accounts.export(id);
        const bytes = accountFile.serialize();
        const safeId = id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);
        downloadBytes(bytes, `kdenpayroll-wallet-${safeId}.miden`);
      } catch (exportErr) {
        console.warn("Export failed — wallet still created:", exportErr);
      }

      setAccountId(id);
      localStorage.setItem("kdenpayroll_account_id", id);
      console.log("✅ Wallet created:", id);

      try { client.terminate(); } catch {}
      setStep("created");
    } catch (err: any) {
      console.error("Full error:", err);
      setError(err?.message ?? String(err));
      setStep("choose");
    }
  }

  // ── Restore from .miden backup file ───────────────────────────
  async function handleImport(file: File) {
    setStep("restoring");
    setError("");
    try {
      setProgress("Reading backup file…");
      const bytes = new Uint8Array(await file.arrayBuffer());

      setProgress("Deserialising account file…");
      const { MidenClient, AccountFile } = await import("@miden-sdk/miden-sdk") as any;

      // Deserialise the AccountFile from bytes
      const accountFile = AccountFile.deserialize(bytes);
      const id = accountFile.accountId().toString();

      setProgress("Connecting to testnet…");
      const client = await MidenClient.createTestnet();

      setProgress("Importing account…");
      // "already being tracked" = account is already in IndexedDB — treat as success
      try {
        await client.accounts.import({ file: accountFile });
      } catch (importErr: any) {
        const msg: string = importErr?.message ?? String(importErr);
        if (!msg.includes("already being tracked")) throw importErr;
        console.log("Account already in store — proceeding.");
      }

      setAccountId(id);
      localStorage.setItem("kdenpayroll_account_id", id);
      console.log("✅ Wallet restored:", id);

      try { client.terminate(); } catch {}
      setStep("created");
    } catch (err: any) {
      console.error("Restore error:", err);
      setError(err?.message ?? String(err));
      setStep("choose");
    }
  }

  // ── Connect with manual ID ─────────────────────────────────────
  function handleManual() {
    if (manualId.trim()) {
      onConnect(manualId.trim());
      onClose();
    }
  }

  function handleConfirm() {
    onConnect(accountId);
    onClose();
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(6,6,8,.88)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="card fade-in"
        style={{
          width: "100%", maxWidth: 480,
          background: "var(--card2)",
          border: "0.5px solid var(--border2)",
        }}
      >
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "center", marginBottom: 24,
        }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Connect wallet</h2>
            <p style={{ margin: 0 }}>Create a new Miden wallet or restore an existing one</p>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* ── CHOOSE ── */}
        {step === "choose" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button onClick={handleCreate} style={{
              background: "var(--accent-dim)",
              border: "0.5px solid rgba(127,255,143,.2)",
              borderRadius: "var(--r-md)", padding: "18px 20px",
              cursor: "pointer", textAlign: "left",
              display: "flex", alignItems: "flex-start", gap: 14,
            }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>✦</span>
              <div>
                <div style={{
                  fontFamily: "var(--sans)", fontWeight: 600,
                  fontSize: 14, color: "var(--accent)", marginBottom: 4,
                }}>Create new wallet</div>
                <div style={{
                  fontFamily: "var(--mono)", fontSize: 12,
                  color: "var(--muted)", lineHeight: 1.6,
                }}>
                  Generates a new Miden account on testnet.
                  A <strong style={{ color: "var(--white)" }}>.miden backup file</strong> is
                  downloaded automatically — keep it safe.
                </div>
              </div>
            </button>

            <button onClick={() => fileRef.current?.click()} style={{
              background: "var(--off-black)",
              border: "0.5px solid var(--border2)",
              borderRadius: "var(--r-md)", padding: "18px 20px",
              cursor: "pointer", textAlign: "left",
              display: "flex", alignItems: "flex-start", gap: 14,
            }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>↑</span>
              <div>
                <div style={{
                  fontFamily: "var(--sans)", fontWeight: 600,
                  fontSize: 14, color: "var(--white)", marginBottom: 4,
                }}>Restore from backup</div>
                <div style={{
                  fontFamily: "var(--mono)", fontSize: 12,
                  color: "var(--muted)", lineHeight: 1.6,
                }}>
                  Upload your <strong style={{ color: "var(--white)" }}>.miden</strong> backup
                  file to restore your wallet.
                </div>
              </div>
            </button>

            {/* Accept .miden binary files */}
            <input ref={fileRef} type="file" accept=".miden"
              style={{ display: "none" }}
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) handleImport(file);
              }}
            />

            <div style={{
              display: "flex", alignItems: "center", gap: 10, margin: "4px 0",
            }}>
              <div style={{ flex: 1, height: "0.5px", background: "var(--border)" }} />
              <span style={{
                fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted2)",
              }}>or connect with ID</span>
              <div style={{ flex: 1, height: "0.5px", background: "var(--border)" }} />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="input"
                style={{ fontSize: 12, padding: "8px 12px" }}
                placeholder="Paste Account ID (0x…)"
                value={manualId}
                onChange={e => setManualId(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleManual()}
              />
              <button
                onClick={handleManual}
                disabled={!manualId.trim()}
                className="btn btn-ghost btn-sm"
                style={{ flexShrink: 0 }}
              >Connect</button>
            </div>

            {error && (
              <div style={{
                background: "rgba(239,68,68,.08)",
                border: "0.5px solid rgba(239,68,68,.25)",
                borderRadius: "var(--r-sm)", padding: "10px 14px",
                fontFamily: "var(--mono)", fontSize: 12, color: "var(--red)",
              }}>✕ {error}</div>
            )}
          </div>
        )}

        {/* ── CREATING / RESTORING ── */}
        {(step === "creating" || step === "restoring") && (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", gap: 16, padding: "20px 0",
          }}>
            <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2 }} />
            <div style={{
              fontFamily: "var(--mono)", fontSize: 13,
              color: "var(--muted)", textAlign: "center",
            }}>{progress}</div>
            <div style={{
              fontFamily: "var(--mono)", fontSize: 11,
              color: "var(--muted2)", textAlign: "center", lineHeight: 1.6,
            }}>
              {step === "creating"
                ? <>Connecting to Miden testnet.<br />This may take a moment.</>
                : <>Restoring wallet from backup file.</>}
            </div>
          </div>
        )}

        {/* ── CREATED ── */}
        {step === "created" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{
              background: "var(--accent-dim)",
              border: "0.5px solid rgba(127,255,143,.2)",
              borderRadius: "var(--r-md)", padding: "16px 18px",
            }}>
              <div style={{
                fontFamily: "var(--mono)", fontSize: 11, color: "var(--muted)",
                letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 8,
              }}>Your Account ID</div>
              <div style={{
                fontFamily: "var(--mono)", fontSize: 12,
                color: "var(--accent)", wordBreak: "break-all", lineHeight: 1.6,
              }}>{accountId}</div>
              <button
                onClick={() => navigator.clipboard.writeText(accountId)}
                style={{
                  marginTop: 10, fontFamily: "var(--mono)", fontSize: 11,
                  background: "transparent", color: "var(--muted)",
                  border: "0.5px solid var(--border2)",
                  borderRadius: 4, padding: "4px 10px", cursor: "pointer",
                }}>Copy ID</button>
            </div>

            <div style={{
              background: "rgba(245,158,11,.06)",
              border: "0.5px solid rgba(245,158,11,.2)",
              borderRadius: "var(--r-sm)", padding: "12px 14px",
              fontFamily: "var(--mono)", fontSize: 12,
              color: "var(--amber)", lineHeight: 1.7,
            }}>
              ⚠ A <strong>.miden backup file</strong> was downloaded to your computer.
              Keep it safe — you'll need it to restore this wallet on another browser or device.
            </div>

            <button className="btn btn-primary" onClick={handleConfirm}>
              Enter KdenPayroll →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
