# KdenPayroll

Private on-chain payroll built on [Miden](https://miden.xyz) — a ZK-first Layer 1.  
Employee salaries, recipients, and pay cycles live in a **private StorageMap**. Only ZK commitments reach the chain.

---

## Project structure

```
kdenpayroll/
├── src/
│   ├── lib/
│   │   ├── constants.ts       ← network endpoints + contract IDs
│   │   ├── midenClient.ts     ← SDK singleton (lazy WASM init)
│   │   └── payroll.ts         ← all contract interaction functions
│   ├── hooks/
│   │   └── usePayroll.ts      ← React state + all actions
│   ├── components/
│   │   ├── Navbar.tsx          ← wallet connect button + tab switcher
│   │   ├── EnrollModal.tsx     ← enroll employee form
│   │   └── ToastStack.tsx      ← tx status notifications
│   ├── pages/
│   │   ├── EmployerDashboard.tsx
│   │   └── EmployeeWallet.tsx
│   ├── styles/global.css
│   ├── App.tsx
│   └── main.tsx               ← WalletProvider setup
├── vite.config.ts             ← WASM plugins required
├── .env.example
└── package.json
```

---

## Prerequisites

```bash
# 1. Install Miden toolchain (for contract build + deploy)
curl -L https://install.miden.xyz | bash
midenup

# 2. Node.js ≥ 18
node --version
```

---

## Setup

```bash
# Clone / open in VS Code
cd kdenpayroll

# Install dependencies
npm install

# Copy env template
cp .env.example .env
```

---

## Deploy the payroll contract (one-time)

```bash
# From the contracts/payroll-account directory:
miden build
miden account deploy \
  --package target/miden/payroll-account.masp \
  --private

# Copy the printed Account ID into .env:
# VITE_PAYROLL_CONTRACT_ID=0x...
```

---

## Run dev server

```bash
npm run dev
# → http://localhost:5173
```

---

## Key files to edit

| File | What to change |
|------|---------------|
| `src/lib/constants.ts` | RPC endpoint, faucet ID |
| `src/lib/payroll.ts` | Contract method args (if you change the Rust contract) |
| `src/hooks/usePayroll.ts` | Business logic, cycle counting |
| `.env` | Contract ID, faucet ID after deploy |

---

## How it works

1. **Enroll** — HR calls `enroll_employee()`. Data packed into private `StorageMap` locally.
2. **Disburse** — Employer sends `PayrollDisburseNote`. Contract runs `run_payroll()`, emits P2ID output note, stamps cycle.
3. **Proof** — STARK proof generated in-browser (WASM) or via remote prover. Only proof + commitment hash submitted to Miden node.
4. **Relay** — P2ID note delivered to employee via Note Transport (off-chain relay).
5. **Redeem** — Employee syncs, discovers note, redeems → balance credited.

---

## Tech stack

- React 18 + TypeScript + Vite
- `@miden-sdk/miden-sdk` — WebClient, TransactionProver, AccountId, Felt
- `@miden-sdk/miden-wallet-adapter` — WalletProvider + WalletMultiButton
- `vite-plugin-wasm` + `vite-plugin-top-level-await` — required for WASM
