import { studentProfile } from "./core";
import type { FeeInvoice, FeeTransaction } from "./types";

export const feeCurrency = "INR";

export const feeInvoices: FeeInvoice[] = [
  {
    id: "fee-semester-3-tuition",
    studentId: studentProfile.id,
    description: "Semester 3 tuition fee",
    category: "tuition",
    amount: 42000,
    dueAt: "2026-09-10",
  },
  {
    id: "fee-laboratory-charge",
    studentId: studentProfile.id,
    description: "Laboratory and computing charge",
    category: "laboratory",
    amount: 8500,
    dueAt: "2026-10-15",
  },
  {
    id: "fee-semester-3-installment-2",
    studentId: studentProfile.id,
    description: "Semester 3 tuition installment",
    category: "tuition",
    amount: 15000,
    dueAt: "2027-01-10",
  },
];

export const feeTransactions: FeeTransaction[] = [
  {
    id: "payment-tuition-2026-09",
    invoiceId: "fee-semester-3-tuition",
    amount: 42000,
    paidAt: "2026-09-08T08:30:00Z",
    method: "upi",
    reference: "UPI-EP-903184",
    status: "paid",
  },
  {
    id: "payment-lab-2026-10",
    invoiceId: "fee-laboratory-charge",
    amount: 8500,
    paidAt: "2026-10-12T10:15:00Z",
    method: "card",
    reference: "CARD-EP-104682",
    status: "paid",
  },
];
