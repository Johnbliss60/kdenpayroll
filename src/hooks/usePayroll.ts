/**
 * usePayroll.ts - demo mode with ZK proof simulation
 */

import { useState, useCallback } from "react";
import {
  Employee, TxResult, SalaryNote,
  enrollEmployee, updateSalary, removeEmployee,
  runPayroll, claimAllNotes, getSalaryNotes,
  redeemSalaryNote, getBalance, addDemoNote, setDemoBalance,
} from "../lib/payroll";

export type TxStatus = "idle" | "pending" | "success" | "error";
export type ProofStep = "idle" | "building" | "proving" | "submitting" | "done";

export interface Toast {
  id: string;
  type: "success" | "error" | "info";
  message: string;
  txId?: string;
}

export function usePayroll(connectedAddress: string | null) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [salaryNotes, setSalaryNotes] = useState<SalaryNote[]>([]);
  const [balance, setBalance] = useState<bigint>(0n);
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [proofStep, setProofStep] = useState<ProofStep>("idle");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [currentCycle] = useState<bigint>(1n);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts(t => [...t, { ...toast, id }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 7000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  async function runProofSteps() {
    setProofStep("building");
    await new Promise(r => setTimeout(r, 900));
    setProofStep("proving");
    await new Promise(r => setTimeout(r, 2200));
    setProofStep("submitting");
    await new Promise(r => setTimeout(r, 800));
    setProofStep("done");
    await new Promise(r => setTimeout(r, 400));
    setProofStep("idle");
  }

  async function withTx(label: string, fn: () => Promise<TxResult>): Promise<boolean> {
    if (!connectedAddress) {
      addToast({ type: "error", message: "Connect your wallet first." });
      return false;
    }
    setTxStatus("pending");
    addToast({ type: "info", message: `${label} — generating ZK proof…` });
    const [result] = await Promise.all([fn(), runProofSteps()]);
    if (result.status === "submitted") {
      setTxStatus("success");
      addToast({ type: "success", message: `${label} — submitted`, txId: result.txId });
      return true;
    } else {
      setTxStatus("error");
      addToast({ type: "error", message: result.error ?? `${label} failed` });
      return false;
    }
  }

  const enroll = useCallback(async (emp: Omit<Employee, "lastPaidCycle">) => {
    const ok = await withTx("Enroll employee", () => enrollEmployee(connectedAddress!, emp));
    if (ok) setEmployees(prev => [...prev, { ...emp, lastPaidCycle: 0n }]);
    setTxStatus("idle");
    return ok;
  }, [connectedAddress]);

  const editSalary = useCallback(async (employeeId: string, newSalary: bigint) => {
    const ok = await withTx("Update salary", () => updateSalary(connectedAddress!, employeeId, newSalary));
    if (ok) setEmployees(prev => prev.map(e => e.id === employeeId ? { ...e, salary: newSalary } : e));
    setTxStatus("idle");
    return ok;
  }, [connectedAddress]);

  const dismiss = useCallback(async (employeeId: string) => {
    const ok = await withTx("Remove employee", () => removeEmployee(connectedAddress!, employeeId));
    if (ok) setEmployees(prev => prev.filter(e => e.id !== employeeId));
    setTxStatus("idle");
    return ok;
  }, [connectedAddress]);

  const disburse = useCallback(async (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId);
    const ok = await withTx(`Pay employee #${employeeId}`, () =>
      runPayroll(connectedAddress!, employeeId, currentCycle, emp?.recipientId ?? "", emp?.salary ?? 0n)
    );
    if (ok && emp) {
      setEmployees(prev => prev.map(e =>
        e.id === employeeId ? { ...e, lastPaidCycle: currentCycle } : e
      ));
      addDemoNote(emp.recipientId, {
        noteId: `0x${Array.from({ length: 32 }, () =>
          Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
        ).join("")}`,
        amount: emp.salary,
        faucetId: "mtst1aq9869676clv2gq0kt8dsmm255zs6hs3",
      });
      setBalance(prev => prev > emp.salary ? prev - emp.salary : 0n);
    }
    setTxStatus("idle");
    return ok;
  }, [connectedAddress, currentCycle, employees]);

  const disburseAll = useCallback(async () => {
    const unpaid = employees.filter(e => e.lastPaidCycle < currentCycle);
    for (const emp of unpaid) await disburse(emp.id);
  }, [employees, currentCycle, disburse]);

  const claimTokens = useCallback(async () => {
    const ok = await withTx("Claim tokens", () => claimAllNotes(connectedAddress!));
    if (ok) {
      setDemoBalance(100n);
      setBalance(100n);
    }
    setTxStatus("idle");
    return ok;
  }, [connectedAddress]);

  const syncNotes = useCallback(async () => {
    if (!connectedAddress) return;
    setTxStatus("pending");
    try {
      const notes = await getSalaryNotes(connectedAddress);
      setSalaryNotes(notes);
      const bal = await getBalance(connectedAddress);
      setBalance(bal);
    } catch {
      addToast({ type: "error", message: "Sync failed." });
    } finally {
      setTxStatus("idle");
    }
  }, [connectedAddress]);

  const redeem = useCallback(async (noteId: string) => {
    const note = salaryNotes.find(n => n.noteId === noteId);
    const ok = await withTx("Redeem salary note", () => redeemSalaryNote(connectedAddress!, noteId));
    if (ok) {
      setSalaryNotes(prev => prev.filter(n => n.noteId !== noteId));
      if (note) {
        setBalance(prev => prev + note.amount);
        setDemoBalance(note.amount);
      }
    }
    setTxStatus("idle");
    return ok;
  }, [connectedAddress, salaryNotes]);

  return {
    employees, salaryNotes, balance, txStatus, proofStep,
    toasts, currentCycle,
    enroll, editSalary, dismiss, disburse, disburseAll,
    claimTokens, syncNotes, redeem, dismissToast,
  };
}