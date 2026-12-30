"use client";

import { useSyncExternalStore } from "react";
import { getFeeBreakdown } from "./queries";
import { feeInvoices, feeTransactions } from "./finance";
import { studentProfile } from "./core";
import type { FeeTransaction } from "./types";
import { readLocalStorage, writeLocalStorage } from "@/lib/storage/local-storage";

const feeStorageKey = "eduportal.mock-fee-transactions.v1";
const feeStateEvent = "eduportal:mock-fee-state-updated";
const baseFeeTransactions = feeTransactions;
const paymentMethods = ["bank-transfer", "card", "upi"] as const;
const paymentStatuses = ["paid", "pending", "failed"] as const;

let feeSnapshot: FeeTransaction[] = baseFeeTransactions;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPaymentMethod(value: unknown): value is FeeTransaction["method"] {
  return paymentMethods.some((method) => method === value);
}

function isPaymentStatus(value: unknown): value is FeeTransaction["status"] {
  return paymentStatuses.some((status) => status === value);
}

function parseStoredFeeTransactions(value: unknown): FeeTransaction[] {
  if (!Array.isArray(value)) {
    throw new TypeError("Stored fee transactions must be an array");
  }

  const knownInvoiceIds = new Set(feeInvoices.map((invoice) => invoice.id));
  const transactionIds = new Set<string>();
  const parsed = value.map((item): FeeTransaction => {
    if (!isRecord(item)) throw new TypeError("Stored fee transaction is invalid");
    const { id, invoiceId, amount, paidAt, method, reference, status } = item;
    if (
      typeof id !== "string" ||
      !id.trim() ||
      transactionIds.has(id) ||
      typeof invoiceId !== "string" ||
      !knownInvoiceIds.has(invoiceId) ||
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof paidAt !== "string" ||
      !Number.isFinite(Date.parse(paidAt)) ||
      !isPaymentMethod(method) ||
      typeof reference !== "string" ||
      !reference.trim() ||
      !isPaymentStatus(status)
    ) {
      throw new TypeError("Stored fee transaction has invalid or incomplete details");
    }
    transactionIds.add(id);
    return { id, invoiceId, amount, paidAt, method, reference, status };
  });

  const paidByInvoice = new Map<string, number>();
  for (const transaction of parsed) {
    if (transaction.status !== "paid") continue;
    paidByInvoice.set(
      transaction.invoiceId,
      (paidByInvoice.get(transaction.invoiceId) ?? 0) + transaction.amount,
    );
  }
  for (const [invoiceId, paidAmount] of paidByInvoice) {
    const invoice = feeInvoices.find((item) => item.id === invoiceId);
    if (!invoice) throw new Error(`Stored fee transaction references unknown invoice: ${invoiceId}`);
    if (paidAmount > invoice.amount) {
      throw new RangeError(`Stored payments exceed the amount for invoice "${invoiceId}"`);
    }
  }

  return parsed;
}

function readStoredFeeTransactions(): FeeTransaction[] {
  return readLocalStorage(feeStorageKey, parseStoredFeeTransactions) ?? [
    ...baseFeeTransactions,
  ];
}

function refreshFeeSnapshot(): void {
  feeSnapshot = readStoredFeeTransactions();
}

function notifyFeeSnapshot(): void {
  window.dispatchEvent(new Event(feeStateEvent));
}

function subscribeToFeeTransactions(onStoreChange: () => void): () => void {
  const refreshAndNotify = () => {
    refreshFeeSnapshot();
    onStoreChange();
  };
  refreshAndNotify();
  window.addEventListener(feeStateEvent, refreshAndNotify);
  window.addEventListener("storage", refreshAndNotify);
  return () => {
    window.removeEventListener(feeStateEvent, refreshAndNotify);
    window.removeEventListener("storage", refreshAndNotify);
  };
}

export function getFeeTransactionsSnapshot(): FeeTransaction[] {
  return feeSnapshot;
}

export function getServerFeeTransactionsSnapshot(): FeeTransaction[] {
  return baseFeeTransactions;
}

export function useFeeTransactions(): FeeTransaction[] {
  return useSyncExternalStore(
    subscribeToFeeTransactions,
    getFeeTransactionsSnapshot,
    getServerFeeTransactionsSnapshot,
  );
}

export function simulateMockFeePayment(
  invoiceId: string,
  method: FeeTransaction["method"],
  paidAt = new Date().toISOString(),
): FeeTransaction {
  const invoice = feeInvoices.find((item) => item.id === invoiceId);
  if (!invoice || invoice.studentId !== studentProfile.id) {
    throw new Error("This fee invoice is not available for the current student");
  }
  if (!isPaymentMethod(method)) throw new Error("Choose a valid mock payment method");
  if (!Number.isFinite(Date.parse(paidAt))) throw new Error("The mock payment date is invalid");

  refreshFeeSnapshot();
  const balance = getFeeBreakdown(invoice.studentId, feeSnapshot).find(
    (item) => item.invoice.id === invoiceId,
  )?.outstandingBalance;
  if (balance === undefined) throw new Error("The fee invoice could not be found");
  if (balance <= 0) throw new Error("This fee invoice has already been paid");

  const suffix = `${Date.now().toString(36)}-${feeSnapshot.length + 1}`;
  const transaction: FeeTransaction = {
    id: `mock-payment-${invoiceId}-${suffix}`,
    invoiceId,
    amount: balance,
    paidAt: new Date(paidAt).toISOString(),
    method,
    reference: `DEMO-${suffix.toUpperCase()}`,
    status: "paid",
  };
  const nextSnapshot = [...feeSnapshot, transaction];
  writeLocalStorage(feeStorageKey, nextSnapshot);
  feeSnapshot = nextSnapshot;
  notifyFeeSnapshot();
  return transaction;
}
