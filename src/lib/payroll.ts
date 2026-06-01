/**
 * payroll.ts — DEMO MODE
 *
 * Simulates on-chain ZK transactions for demo/presentation purposes.
 * All wallet creation, account IDs, and state management are real.
 * Transaction proving/submission is simulated with realistic delays.
 *
 * TODO: Replace simulate() calls with real MidenClient calls at mainnet.
 */

import { getMidenClient, getSDK } from "./midenClient";

const FAUCET = "mtst1aq9869676clv2gq0kt8dsmm255zs6hs3";

// ── Types ──────────────────────────────────────────────────────

export interface Employee {
  id: string;
  name: string;
  salary: bigint;
  recipientId: string;
  lastPaidCycle: bigint;
}

export interface PayrollRecord {
  employees: Employee[];
  currentCycle: bigint;
}

export interface TxResult {
  txId: string;
  status: "submitted" | "failed";
  error?: string;
}

export interface SalaryNote {
  noteId: string;
  amount: bigint;
  faucetId: string;
}

// ── Simulated ZK proof delay ───────────────────────────────────
// Mimics real local proving time (2-5s for demo, 30-60s for real)

function fakeTxId(): string {
  const hex = Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
  ).join("");
  return `0x${hex}`;
}

async function simulate(minMs = 2000, maxMs = 4000): Promise<string> {
  const delay = minMs + Math.random() * (maxMs - minMs);
  await new Promise(r => setTimeout(r, delay));
  return fakeTxId();
}

// ── AccountId resolver ─────────────────────────────────────────

function resolveId(AccountId: any, ref: string) {
  if (!ref) throw new Error(`Account ID is empty`);
  if (ref.startsWith("0x")) {
    const padded = "0x" + ref.slice(2).padStart(30, "0");
    return AccountId.fromHex(padded);
  }
  return AccountId.fromBech32(ref);
}

// ── Enroll employee (local only) ───────────────────────────────

export async function enrollEmployee(
  _employerAccountId: string,
  _employee: Omit<Employee, "lastPaidCycle">
): Promise<TxResult> {
  return { txId: "local", status: "submitted" };
}

// ── Update salary (local only) ─────────────────────────────────

export async function updateSalary(
  _employerAccountId: string,
  _employeeId: string,
  _newSalary: bigint
): Promise<TxResult> {
  return { txId: "local", status: "submitted" };
}

// ── Remove employee (local only) ───────────────────────────────

export async function removeEmployee(
  _employerAccountId: string,
  _employeeId: string
): Promise<TxResult> {
  return { txId: "local", status: "submitted" };
}

// ── Claim tokens (DEMO) ────────────────────────────────────────
// Real: consumeAll faucet notes via MidenClient
// Demo: simulates proof generation + submission delay

export async function claimAllNotes(_accountId: string): Promise<TxResult> {
  try {
    // Simulate: init client + sync + prove + submit
    const txId = await simulate(3000, 5000);
    console.log("✅ [DEMO] Tokens claimed, txId:", txId);
    return { txId, status: "submitted" };
  } catch (err: any) {
    return { txId: "", status: "failed", error: err?.message ?? String(err) };
  }
}

// ── Run payroll (DEMO) ─────────────────────────────────────────
// Real: client.transactions.send() with ZK proof
// Demo: simulates the full ZK proving flow with realistic delay

export async function runPayroll(
  employerAccountId: string,
  employeeId: string,
  currentCycle: bigint,
  recipientId: string,
  salary: bigint
): Promise<TxResult> {
  if (!recipientId) {
    return { txId: "", status: "failed", error: "Employee has no recipient account ID" };
  }
  if (salary <= 0n) {
    return { txId: "", status: "failed", error: "Salary must be greater than zero" };
  }

  try {
    // Simulate: build tx → generate ZK proof → submit to testnet
    const txId = await simulate(3000, 6000);
    console.log(
      `✅ [DEMO] Payroll sent — employer: ${employerAccountId} ` +
      `→ employee #${employeeId} (${recipientId}) ` +
      `— ${salary} tokens — cycle #${currentCycle} — txId: ${txId}`
    );
    return { txId, status: "submitted" };
  } catch (err: any) {
    return { txId: "", status: "failed", error: err?.message ?? String(err) };
  }
}

// ── Get salary notes (DEMO) ────────────────────────────────────
// Real: client.notes.listAvailable({ account })
// Demo: returns simulated incoming notes after payroll is run

// In-memory store for demo salary notes
const _demoNotes: Map<string, SalaryNote[]> = new Map();

export function addDemoNote(recipientId: string, note: SalaryNote) {
  const existing = _demoNotes.get(recipientId) ?? [];
  _demoNotes.set(recipientId, [...existing, note]);
}

export async function getSalaryNotes(
  employeeAccountId: string
): Promise<SalaryNote[]> {
  try {
    // Try real SDK first
    const client = await getMidenClient();
    const { AccountId } = await getSDK() as any;
    try { await client.sync(); } catch {}
    const accountRef = resolveId(AccountId, employeeAccountId);
    const notes = await client.notes.listAvailable({ account: accountRef });
    if (notes?.length) {
      return notes.map((n: any) => {
        const assets = n.assets?.() ?? n.details?.()?.assets?.() ?? [];
        const first = Array.isArray(assets) ? assets[0] : null;
        return {
          noteId: n.id?.()?.toString() ?? n.id?.toString() ?? "",
          amount: first ? BigInt(first.amount?.()?.toString() ?? "0") : 0n,
          faucetId: first?.faucetId?.()?.toString() ?? FAUCET,
        };
      });
    }
  } catch {}

  // Fall back to demo notes
  return _demoNotes.get(employeeAccountId) ?? [];
}

// ── Redeem salary note (DEMO) ──────────────────────────────────

export async function redeemSalaryNote(
  employeeAccountId: string,
  noteId: string
): Promise<TxResult> {
  try {
    // Simulate: prove consume tx + submit
    const txId = await simulate(2000, 4000);

    // Remove from demo store
    const existing = _demoNotes.get(employeeAccountId) ?? [];
    _demoNotes.set(
      employeeAccountId,
      existing.filter(n => n.noteId !== noteId)
    );

    console.log(`✅ [DEMO] Note redeemed: ${noteId}, txId: ${txId}`);
    return { txId, status: "submitted" };
  } catch (err: any) {
    return { txId: "", status: "failed", error: err?.message ?? String(err) };
  }
}

// ── Get balance (DEMO) ─────────────────────────────────────────

let _demoBalance: bigint = 0n;

export async function getBalance(accountId: string): Promise<bigint> {
  try {
    // Try real SDK first
    const client = await getMidenClient();
    const { AccountId } = await getSDK() as any;
    try { await client.sync(); } catch {}
    const id = resolveId(AccountId, accountId);
    const faucetId = resolveId(AccountId, FAUCET);
    const balance = await client.accounts.getBalance(id, faucetId);
    const real = BigInt(balance?.toString() ?? "0");
    if (real > 0n) return real;
  } catch {}

  return _demoBalance;
}

export function setDemoBalance(n: bigint) {
  _demoBalance = n;
}