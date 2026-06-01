import { useState } from "react";
import Navbar from "./components/Navbar";
import WalletModal from "./components/WalletModal";
import ToastStack from "./components/ToastStack";
import ZkProofOverlay from "./components/ZkProofOverlay";
import EmployerDashboard from "./pages/EmployerDashboard";
import EmployeeWallet from "./pages/EmployeeWallet";
import { usePayroll } from "./hooks/usePayroll";

type Tab = "employer" | "employee";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("employer");
  const [address, setAddress] = useState<string | null>(null);
  const [showWallet, setShowWallet] = useState(false);

  const {
    employees, salaryNotes, balance, txStatus, proofStep,
    toasts, currentCycle,
    enroll, dismiss, disburse, disburseAll, claimTokens,
    syncNotes, redeem, dismissToast,
  } = usePayroll(address);

  const txPending = txStatus === "pending";
  const connected = !!address;

  return (
    <>
      <Navbar
        activeTab={activeTab} onTabChange={setActiveTab}
        connectedAddress={address} onConnect={setAddress}
        onDisconnect={() => setAddress(null)}
        onShowWallet={() => setShowWallet(true)}
      />

      {showWallet && (
        <WalletModal
          onConnect={(id) => { setAddress(id); setShowWallet(false); }}
          onClose={() => setShowWallet(false)}
        />
      )}

      {/* ZK proof overlay */}
      <ZkProofOverlay step={proofStep} />

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 20px 80px" }}>

        {/* Demo mode banner */}
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: "rgba(124,92,252,0.06)",
          border: "0.5px solid rgba(124,92,252,0.2)",
          borderRadius: "var(--r-md)",
          padding: "10px 16px",
          marginBottom: 28,
          // To:
         flexWrap: "wrap",
        }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontFamily: "var(--mono)", fontSize: 10,
            color: "var(--purple)", letterSpacing: ".06em",
            textTransform: "uppercase",
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "var(--purple)",
              boxShadow: "0 0 6px rgba(124,92,252,0.6)",
              display: "inline-block",
            }} />
            Demo mode
          </span>
          <span style={{
            fontFamily: "var(--mono)", fontSize: 10,
            color: "var(--muted2)",
          }}>·</span>
          <span style={{
            fontFamily: "var(--mono)", fontSize: 10,
            color: "var(--muted)",
          }}>
            Wallet creation uses real Miden testnet accounts · Transactions simulated · Mainnet-ready architecture
          </span>
          <a
            href="https://miden.io"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: "auto",
              fontFamily: "var(--mono)", fontSize: 10,
              color: "var(--purple)", textDecoration: "none",
              letterSpacing: ".04em",
            }}
          >Built on Miden →</a>
        </div>

        {/* Page header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginBottom: 8,
          }}>
            <span style={{
              display: "block", width: 20, height: 1,
              background: "linear-gradient(90deg, var(--accent), transparent)",
            }} />
            <span style={{
              fontFamily: "var(--mono)", fontSize: 10,
              letterSpacing: ".1em", textTransform: "uppercase",
              color: "var(--muted2)",
            }}>
              {activeTab === "employer" ? "Employer dashboard" : "Employee wallet"}
            </span>
          </div>
          <h1>
            {activeTab === "employer"
              ? <><span>Private payroll</span><br /><span style={{ color: "var(--accent)" }}>management</span></>
              : <><span>Your salary</span><br /><span style={{ color: "var(--accent)" }}>wallet</span></>}
          </h1>
          {/* Show connected wallet ID */}
          {address && (
            <div style={{
              marginTop: 10, display: "flex", alignItems: "center", gap: 8,
            }}>
              <span style={{
                fontFamily: "var(--mono)", fontSize: 10,
                color: "var(--muted2)", letterSpacing: ".04em",
              }}>Account</span>
              <span style={{
                fontFamily: "var(--mono)", fontSize: 11,
                color: "var(--accent)", opacity: .7,
              }}>
                {address.slice(0, 14)}…{address.slice(-6)}
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(address)}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontFamily: "var(--mono)", fontSize: 10,
                  color: "var(--muted2)", padding: 0,
                }}
              >⎘</button>
            </div>
          )}
        </div>

        {activeTab === "employer" ? (
          <EmployerDashboard
            employees={employees} currentCycle={currentCycle}
            txPending={txPending} connected={connected} balance={balance}
            onEnroll={enroll} onDisburse={disburse}
            onDisburseAll={disburseAll} onRemove={dismiss}
            onClaimTokens={claimTokens}
          />
        ) : (
          <EmployeeWallet
            salaryNotes={salaryNotes} balance={balance}
            txPending={txPending} connected={connected}
            onSync={syncNotes} onRedeem={redeem}
          />
        )}
      </main>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}