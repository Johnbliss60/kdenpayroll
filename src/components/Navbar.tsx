interface NavbarProps {
  activeTab: "employer" | "employee";
  onTabChange: (tab: "employer" | "employee") => void;
  connectedAddress: string | null;
  onConnect: (id: string) => void;
  onDisconnect: () => void;
  onShowWallet: () => void;
}

export default function Navbar({
  activeTab, onTabChange, connectedAddress, onDisconnect, onShowWallet,
}: NavbarProps) {
  const short = connectedAddress
    ? connectedAddress.slice(0, 10) + "…" + connectedAddress.slice(-4)
    : null;

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      borderBottom: "0.5px solid var(--border)",
      background: "rgba(2,2,10,0.85)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
    }}>
      <div style={{
        maxWidth: 1100, margin: "0 auto",
        padding: "0 20px",
        height: 56,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 16,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 28, height: 28,
            background: "var(--accent-dim)",
            border: "0.5px solid rgba(0,229,160,0.3)",
            borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14,
          }}>⬟</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{
              fontFamily: "var(--sans)", fontWeight: 800,
              fontSize: 15, letterSpacing: "-.02em", color: "var(--white)",
            }}>KdenPayroll</span>
            <span style={{
              fontFamily: "var(--mono)", fontSize: 10,
              color: "var(--muted2)", letterSpacing: ".04em",
            }}>v0.14</span>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: "flex", alignItems: "center",
          background: "var(--card)",
          border: "0.5px solid var(--border)",
          borderRadius: "var(--r-sm)",
          padding: 3,
          gap: 2,
        }}>
          {(["employer", "employee"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              style={{
                fontFamily: "var(--mono)",
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: ".06em",
                textTransform: "uppercase",
                padding: "5px 14px",
                borderRadius: 4,
                border: "none",
                cursor: "pointer",
                transition: "all .15s",
                background: activeTab === tab ? "var(--card3)" : "transparent",
                color: activeTab === tab ? "var(--white)" : "var(--muted)",
                boxShadow: activeTab === tab ? "0 0 0 0.5px var(--border2)" : "none",
              }}
            >{tab}</button>
          ))}
        </div>

        {/* Wallet */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {connectedAddress ? (
            <>
              <div style={{
                display: "flex", alignItems: "center", gap: 7,
                background: "var(--card)",
                border: "0.5px solid var(--border2)",
                borderRadius: "var(--r-sm)",
                padding: "6px 12px",
              }}>
                <span className="dot dot-green" />
                <span style={{
                  fontFamily: "var(--mono)", fontSize: 11,
                  color: "var(--white)", letterSpacing: ".02em",
                }}>{short}</span>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={onDisconnect}
              >Disconnect</button>
            </>
          ) : (
            <button
              className="btn btn-primary"
              onClick={onShowWallet}
              style={{ gap: 6 }}
            >
              <span style={{ fontSize: 13 }}>⬡</span>
              Connect wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}