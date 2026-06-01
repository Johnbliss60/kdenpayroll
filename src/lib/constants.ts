/// <reference types="vite/client" />export const RPC_ENDPOINT = "https://rpc.testnet.miden.io:443";
export const TX_PROVER_ENDPOINT = "https://tx-prover.testnet.miden.io";
export const NOTE_TRANSPORT_ENDPOINT = "https://note-relay.testnet.miden.io";

// ── KdenPayroll contract ───────────────────────────────────────
// Set this after deploying the payroll-account contract.
export const PAYROLL_CONTRACT_ID =
  import.meta.env.VITE_PAYROLL_CONTRACT_ID ?? "";

// ── Token faucet ───────────────────────────────────────────────
// Miden testnet faucet — bech32 address from https://faucet.testnet.miden.io
export const FAUCET_ID = "mtst1aq9869676clv2gq0kt8dsmm255zs6hs3";
  import.meta.env.VITE_FAUCET_ID ??
  "mtst1aq9869676clv2gq0kt8dsmm255zs6hs3";

// ── Pay cycle config ───────────────────────────────────────────
export const BLOCKS_PER_CYCLE = 100;
