"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  FileText,
  History,
  Landmark,
  Search,
  SearchX,
  ShieldCheck,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { Card, CardHeader, IconBox } from "@/components/dashboard/ui";
import { useToast } from "@/components/dashboard/toast";
import {
  feeInvoices,
  formatCurrency,
  formatMockDate,
  getFeeBreakdown,
  getFeeSummary,
  getFeeTransactionHistory,
  MOCK_TODAY,
  searchRecords,
  studentProfile,
  type FeeBreakdownItem,
  type FeeTransaction,
  type FeeTransactionHistoryItem,
  type FeeTransactionStatus,
} from "@/lib/mock-data";
import { simulateMockFeePayment, useFeeTransactions } from "@/lib/mock-data/fee-state";

type TransactionStatusFilter = "all" | FeeTransactionStatus;
type TransactionMethodFilter = "all" | FeeTransaction["method"];
type FeeModalState =
  | {
      kind: "payment";
      invoiceId: string;
      method: FeeTransaction["method"];
      error: string;
    }
  | { kind: "confirmation"; invoice: FeeBreakdownItem["invoice"]; transaction: FeeTransaction }
  | { kind: "details"; record: FeeTransactionHistoryItem };

const paymentMethods: FeeTransaction["method"][] = ["upi", "card", "bank-transfer"];

const methodLabels: Record<FeeTransaction["method"], string> = {
  upi: "UPI",
  card: "Debit / credit card",
  "bank-transfer": "Bank transfer",
};

const invoiceStatusLabels: Record<FeeBreakdownItem["status"], string> = {
  paid: "Paid",
  overdue: "Overdue",
  upcoming: "Upcoming",
};

const invoiceStatusStyles: Record<FeeBreakdownItem["status"], string> = {
  paid: "bg-[#dcf5e8] text-[#17915f]",
  overdue: "bg-[#fff0f3] text-[#bc2451]",
  upcoming: "bg-[#e0e9ff] text-[#2f5fe0]",
};

const transactionStatusLabels: Record<FeeTransactionStatus, string> = {
  paid: "Successful",
  pending: "Pending",
  failed: "Failed",
};

const transactionStatusStyles: Record<FeeTransactionStatus, string> = {
  paid: "bg-[#dcf5e8] text-[#17915f]",
  pending: "bg-[#ffecd7] text-[#c87515]",
  failed: "bg-[#fff0f3] text-[#bc2451]",
};

function isPaymentMethod(value: string): value is FeeTransaction["method"] {
  return paymentMethods.some((method) => method === value);
}

function isTransactionStatus(value: string): value is FeeTransactionStatus {
  return value === "paid" || value === "pending" || value === "failed";
}

function formatDate(value: string): string {
  return formatMockDate(value, { day: "numeric", month: "short", year: "numeric" });
}

function PaymentStatusCard({
  totalInvoiced,
  totalPaid,
  totalOutstanding,
}: {
  totalInvoiced: number;
  totalPaid: number;
  totalOutstanding: number;
}) {
  const paidPercentage = totalInvoiced
    ? Math.min(100, Math.round((totalPaid / totalInvoiced) * 100))
    : 0;

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader icon={ShieldCheck} tone="green" title="Payment Status" />
      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold text-muted">Paid toward all fees</p>
          <p className="mt-1 text-[25px] leading-none font-extrabold tabular-nums text-ink">
            {paidPercentage}%
          </p>
        </div>
        <p className="text-right text-[10px] font-medium text-muted">
          {formatCurrency(totalPaid)} of {formatCurrency(totalInvoiced)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Fee payment progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={paidPercentage}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#edf0f9]"
      >
        <span
          className="block h-full rounded-full bg-gradient-to-r from-[#20ac78] to-[#59d29a] transition-[width] duration-500"
          style={{ width: `${paidPercentage}%` }}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#effaf4] p-3">
          <p className="text-[10px] font-semibold text-muted">Successfully paid</p>
          <p className="mt-1 text-[14px] font-extrabold tabular-nums text-[#16895a]">
            {formatCurrency(totalPaid)}
          </p>
        </div>
        <div className="rounded-xl bg-[#fff7ec] p-3">
          <p className="text-[10px] font-semibold text-muted">Balance remaining</p>
          <p className="mt-1 text-[14px] font-extrabold tabular-nums text-[#bb7018]">
            {formatCurrency(totalOutstanding)}
          </p>
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-5 text-muted">
        The progress is calculated from this student&apos;s mock invoices and successful mock payments.
      </p>
    </Card>
  );
}

function UpcomingPayments({
  items,
  onPay,
}: {
  items: FeeBreakdownItem[];
  onPay: (invoiceId: string) => void;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader icon={CalendarDays} tone="purple" title="Upcoming Payments" />
      {items.length ? (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div
              key={item.invoice.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/70 bg-white p-3.5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <IconBox
                  icon={item.status === "overdue" ? Clock3 : FileText}
                  tone={item.status === "overdue" ? "orange" : "blue"}
                  className="size-9"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-ink">{item.invoice.description}</p>
                  <p className="mt-1 text-[10px] text-muted">
                    Due {formatDate(item.invoice.dueAt)}
                  </p>
                  <span className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${invoiceStatusStyles[item.status]}`}>
                    {invoiceStatusLabels[item.status]}
                  </span>
                </div>
              </div>
              <div className="ml-12 flex items-center gap-3 sm:ml-0">
                <span className="text-[13px] font-extrabold tabular-nums text-ink">
                  {formatCurrency(item.outstandingBalance)}
                </span>
                <button
                  type="button"
                  onClick={() => onPay(item.invoice.id)}
                  className="rounded-lg bg-brand px-3 py-2 text-[10px] font-bold text-white transition hover:bg-[#d92e6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Pay now
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
          There are no outstanding payments at this time.
        </p>
      )}
      <p className="mt-3 text-[10px] leading-5 text-muted">
        Due dates follow the fictional academic schedule ({formatDate(MOCK_TODAY)} reference date).
      </p>
    </Card>
  );
}

function FeeBreakdown({
  items,
  onPay,
}: {
  items: FeeBreakdownItem[];
  onPay: (invoiceId: string) => void;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader icon={FileText} tone="blue" title="Fee Breakdown" />
      <p className="mt-2 text-[11px] text-muted">
        Invoice totals, paid amounts, and remaining balances for {studentProfile.academicYear}.
      </p>
      {items.length ? (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table aria-label="Fee breakdown" className="w-full min-w-[720px] border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-line text-[9px] font-bold tracking-wide text-muted uppercase">
                  <th scope="col" className="pb-2.5 pr-4">Fee description</th>
                  <th scope="col" className="pb-2.5 pr-4">Total</th>
                  <th scope="col" className="pb-2.5 pr-4">Paid</th>
                  <th scope="col" className="pb-2.5 pr-4">Balance</th>
                  <th scope="col" className="pb-2.5 pr-4">Due date</th>
                  <th scope="col" className="pb-2.5">Status</th>
                  <th scope="col" className="pb-2.5"><span className="sr-only">Payment action</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.invoice.id} className="border-b border-line/70 last:border-0">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-ink">{item.invoice.description}</p>
                      <p className="mt-0.5 text-[10px] capitalize text-muted">{item.invoice.category}</p>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums text-ink">
                      {formatCurrency(item.invoice.amount)}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums text-[#16895a]">
                      {formatCurrency(item.paidAmount)}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums text-ink">
                      {formatCurrency(item.outstandingBalance)}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-ink/80">
                      {formatDate(item.invoice.dueAt)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${invoiceStatusStyles[item.status]}`}>
                        {invoiceStatusLabels[item.status]}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {item.outstandingBalance > 0 ? (
                        <button
                          type="button"
                          onClick={() => onPay(item.invoice.id)}
                          className="rounded-lg border border-brand/25 px-2.5 py-1.5 text-[10px] font-bold text-brand transition hover:bg-[#fff0f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          Pay
                        </button>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#16895a]">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-3 md:hidden">
            {items.map((item) => (
              <article key={item.invoice.id} className="rounded-xl border border-line/70 bg-white p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-ink">{item.invoice.description}</p>
                    <p className="mt-0.5 text-[10px] capitalize text-muted">{item.invoice.category}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${invoiceStatusStyles[item.status]}`}>
                    {invoiceStatusLabels[item.status]}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[10px]">
                  <p className="text-muted">Total <span className="ml-1 font-bold text-ink">{formatCurrency(item.invoice.amount)}</span></p>
                  <p className="text-muted">Paid <span className="ml-1 font-bold text-[#16895a]">{formatCurrency(item.paidAmount)}</span></p>
                  <p className="text-muted">Balance <span className="ml-1 font-bold text-ink">{formatCurrency(item.outstandingBalance)}</span></p>
                  <p className="text-muted">Due <span className="ml-1 font-semibold text-ink">{formatDate(item.invoice.dueAt)}</span></p>
                </div>
                {item.outstandingBalance > 0 && (
                  <button
                    type="button"
                    onClick={() => onPay(item.invoice.id)}
                    className="mt-3 w-full rounded-lg bg-brand px-3 py-2 text-[10px] font-bold text-white transition hover:bg-[#d92e6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Pay {formatCurrency(item.outstandingBalance)}
                  </button>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
          No fee invoices are available for this student.
        </p>
      )}
    </Card>
  );
}

function PaymentHistory({
  records,
  onDetails,
}: {
  records: FeeTransactionHistoryItem[];
  onDetails: (record: FeeTransactionHistoryItem) => void;
}) {
  const paidRecords = records.filter(({ status }) => status === "paid");
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader icon={History} tone="green" title="Payment History" />
      {paidRecords.length ? (
        <div className="mt-4 divide-y divide-line/70">
          {paidRecords.map(({ transaction, invoice }) => (
            <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#dcf5e8] text-[#17915f]">
                  <CheckCircle2 className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-ink">{invoice.description}</p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {formatDate(transaction.paidAt)} · {methodLabels[transaction.method]}
                  </p>
                </div>
              </div>
              <div className="ml-12 flex items-center gap-3 sm:ml-0">
                <span className="text-[12px] font-extrabold tabular-nums text-ink">
                  {formatCurrency(transaction.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => onDetails({ transaction, invoice, status: transaction.status })}
                  className="rounded-lg px-2 py-1 text-[10px] font-bold text-[#2f5fe0] transition hover:bg-[#e0e9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-6 text-center text-xs text-muted">
          No successful mock payments have been recorded yet.
        </p>
      )}
    </Card>
  );
}

function TransactionHistory({
  records,
  query,
  onQueryChange,
  statusFilter,
  onStatusChange,
  methodFilter,
  onMethodChange,
  onDetails,
}: {
  records: FeeTransactionHistoryItem[];
  query: string;
  onQueryChange: (value: string) => void;
  statusFilter: TransactionStatusFilter;
  onStatusChange: (value: TransactionStatusFilter) => void;
  methodFilter: TransactionMethodFilter;
  onMethodChange: (value: TransactionMethodFilter) => void;
  onDetails: (record: FeeTransactionHistoryItem) => void;
}) {
  const searched = searchRecords(records, query, ({ transaction, invoice }) =>
    [
      transaction.id,
      transaction.reference,
      transaction.method,
      transaction.status,
      invoice.description,
      transaction.amount,
      transaction.paidAt,
    ].join(" "),
  );
  const visibleRecords = searched.filter(({ status, transaction }) => {
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    const matchesMethod = methodFilter === "all" || transaction.method === methodFilter;
    return matchesStatus && matchesMethod;
  });

  return (
    <Card id="transaction-history" className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <CardHeader icon={CreditCard} tone="pink" title="Transaction History" />
        <span className="rounded-full bg-[#f4f6fd] px-2.5 py-1 text-[9px] font-bold text-muted">
          Fictional records
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(220px,1fr)_auto_auto] sm:items-end">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold text-ink/80">Search transactions</span>
          <span className="flex h-10 items-center gap-2 rounded-xl border border-line bg-[#f9faff] px-3 text-muted transition focus-within:border-brand/50 focus-within:ring-2 focus-within:ring-brand/10">
            <Search className="size-4 shrink-0" />
            <input
              aria-label="Search transactions"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search ID, reference, or description"
              type="search"
              className="min-w-0 flex-1 bg-transparent text-[11px] font-medium text-ink outline-none placeholder:text-muted"
            />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold text-ink/80">Payment status</span>
          <span className="relative block">
            <select
              aria-label="Filter transactions by status"
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value;
                onStatusChange(value === "all" || isTransactionStatus(value) ? value : "all");
              }}
              className="h-10 min-w-36 appearance-none rounded-xl border border-line bg-white py-0 pr-8 pl-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All statuses</option>
              <option value="paid">Successful</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted" />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold text-ink/80">Payment method</span>
          <span className="relative block">
            <select
              aria-label="Filter transactions by method"
              value={methodFilter}
              onChange={(event) => {
                const value = event.target.value;
                onMethodChange(value === "all" || isPaymentMethod(value) ? value : "all");
              }}
              className="h-10 min-w-40 appearance-none rounded-xl border border-line bg-white py-0 pr-8 pl-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
            >
              <option value="all">All methods</option>
              {paymentMethods.map((method) => (
                <option key={method} value={method}>{methodLabels[method]}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted" />
          </span>
        </label>
      </div>

      {visibleRecords.length ? (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table aria-label="Transaction history" className="w-full min-w-[840px] border-collapse text-left text-[10.5px]">
              <thead>
                <tr className="border-b border-line text-[9px] font-bold tracking-wide text-muted uppercase">
                  <th scope="col" className="pb-2.5 pr-4">Transaction ID</th>
                  <th scope="col" className="pb-2.5 pr-4">Payment description</th>
                  <th scope="col" className="pb-2.5 pr-4">Amount</th>
                  <th scope="col" className="pb-2.5 pr-4">Date</th>
                  <th scope="col" className="pb-2.5 pr-4">Method</th>
                  <th scope="col" className="pb-2.5 pr-4">Status</th>
                  <th scope="col" className="pb-2.5"><span className="sr-only">Details action</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleRecords.map((record) => (
                  <tr key={record.transaction.id} className="border-b border-line/70 last:border-0">
                    <td className="max-w-48 break-all py-3.5 pr-4 font-semibold text-ink">
                      {record.transaction.id}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-ink/80">
                      {record.invoice.description}
                    </td>
                    <td className="py-3.5 pr-4 font-extrabold tabular-nums text-ink">
                      {formatCurrency(record.transaction.amount)}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-ink/80">
                      {formatDate(record.transaction.paidAt)}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-ink/80">
                      {methodLabels[record.transaction.method]}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${transactionStatusStyles[record.status]}`}>
                        {transactionStatusLabels[record.status]}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDetails(record)}
                        aria-label={`View details for ${record.transaction.id}`}
                        className="rounded-lg px-2 py-1 text-[10px] font-bold text-[#2f5fe0] transition hover:bg-[#e0e9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-3 md:hidden">
            {visibleRecords.map((record) => (
              <article key={record.transaction.id} className="rounded-xl border border-line/70 bg-white p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-ink">{record.invoice.description}</p>
                    <p className="mt-1 break-all text-[9px] font-medium text-muted">
                      {record.transaction.id}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${transactionStatusStyles[record.status]}`}>
                    {transactionStatusLabels[record.status]}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <span className="font-extrabold text-ink">{formatCurrency(record.transaction.amount)}</span>
                  <span className="font-medium text-muted">
                    {formatDate(record.transaction.paidAt)} · {methodLabels[record.transaction.method]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDetails(record)}
                  aria-label={`View details for ${record.transaction.id}`}
                  className="mt-2 rounded-lg px-2 py-1 text-[10px] font-bold text-[#2f5fe0] transition hover:bg-[#e0e9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  View payment details
                </button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-4 py-7 text-center">
          <SearchX className="mx-auto size-5 text-muted" />
          <p className="mt-2 text-[11px] font-semibold text-ink">No transactions found</p>
          <p className="mt-1 text-[10px] text-muted">
            Adjust your search or filters to see other fictional transactions.
          </p>
        </div>
      )}
    </Card>
  );
}

export function FeesOverview() {
  const transactions = useFeeTransactions();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatusFilter>("all");
  const [methodFilter, setMethodFilter] = useState<TransactionMethodFilter>("all");
  const [modal, setModal] = useState<FeeModalState | null>(null);
  const feeSummary = getFeeSummary(studentProfile.id, transactions);
  const breakdown = getFeeBreakdown(studentProfile.id, transactions);
  const transactionHistory = getFeeTransactionHistory(transactions, studentProfile.id);
  const duePayments = breakdown.filter((item) => item.outstandingBalance > 0);

  useEffect(() => {
    if (!modal) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [modal]);

  const openPayment = (invoiceId: string) => {
    setModal({ kind: "payment", invoiceId, method: "upi", error: "" });
  };

  const openDetails = (record: FeeTransactionHistoryItem) => {
    setModal({ kind: "details", record });
  };

  const handlePayment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (modal?.kind !== "payment") return;
    const invoice = feeInvoices.find((item) => item.id === modal.invoiceId);
    if (!invoice) {
      setModal({ ...modal, error: "This invoice could not be found." });
      return;
    }
    try {
      const transaction = simulateMockFeePayment(modal.invoiceId, modal.method);
      setModal({ kind: "confirmation", invoice, transaction });
      toast("Mock payment recorded. No real money was transferred.", "success");
    } catch (error) {
      setModal({
        ...modal,
        error: error instanceof Error ? error.message : "Unable to record this mock payment.",
      });
    }
  };

  const stats = [
    {
      label: "Total Tuition Fees",
      value: formatCurrency(feeSummary.totalTuitionFees),
      detail: "Tuition invoices for this academic year",
      icon: Wallet,
      tone: "blue" as const,
    },
    {
      label: "Total Amount Paid",
      value: formatCurrency(feeSummary.totalPaid),
      detail: "Across all successful transactions",
      icon: CheckCircle2,
      tone: "green" as const,
    },
    {
      label: "Outstanding Balance",
      value: formatCurrency(feeSummary.totalOutstanding),
      detail: duePayments.length
        ? `${duePayments.length} invoice${duePayments.length === 1 ? "" : "s"} still open`
        : "All fee invoices are settled",
      icon: CreditCard,
      tone: "orange" as const,
    },
    {
      label: "Next Payment Due Date",
      value: feeSummary.nextDueDate ? formatDate(feeSummary.nextDueDate) : "No upcoming due date",
      detail: feeSummary.nextDueDate
        ? `${formatCurrency(feeSummary.nextDueAmount)} remaining`
        : "No payment is currently due",
      icon: CalendarDays,
      tone: "purple" as const,
    },
  ];

  return (
    <section className="space-y-5">
      <header className="px-1 py-2">
        <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
          EduPortal · Student Accounts
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
          Fees
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Review your fee statement, due dates, and fictional payment activity.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-[#dce8ff] bg-[#f0f5ff] px-4 py-3.5 text-[#36517f]">
        <Landmark className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="text-[10px] font-extrabold tracking-wide uppercase">Demo account · No real payment</p>
          <p className="mt-1 text-[10px] leading-5">
            All invoices and transactions are fictional. The mock payment flow stores a local demo record only;
            it does not connect to a payment provider or transfer money.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="flex min-h-28 items-center gap-3.5 p-4 sm:p-5">
            <IconBox icon={stat.icon} tone={stat.tone} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted">{stat.label}</p>
              <p className="mt-1 truncate text-[20px] leading-tight font-extrabold tabular-nums text-ink">
                {stat.value}
              </p>
              <p className="mt-1 truncate text-[10px] font-medium text-muted">{stat.detail}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <PaymentStatusCard
          totalInvoiced={feeSummary.totalInvoiced}
          totalPaid={feeSummary.totalPaid}
          totalOutstanding={feeSummary.totalOutstanding}
        />
        <UpcomingPayments items={duePayments} onPay={openPayment} />
      </div>

      <FeeBreakdown items={breakdown} onPay={openPayment} />
      <PaymentHistory records={transactionHistory} onDetails={openDetails} />
      <TransactionHistory
        records={transactionHistory}
        query={query}
        onQueryChange={setQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        methodFilter={methodFilter}
        onMethodChange={setMethodFilter}
        onDetails={openDetails}
      />

      {modal && (
        <div
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-sm"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="fee-modal-title"
            className="my-auto w-full max-w-md rounded-2xl border border-white/70 bg-white p-5 shadow-2xl shadow-ink/25 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.14em] text-brand uppercase">
                  Fictional student account
                </p>
                <h2 id="fee-modal-title" className="mt-1 text-lg font-extrabold text-ink">
                  {modal.kind === "payment"
                    ? "Simulate a payment"
                    : modal.kind === "confirmation"
                      ? "Payment confirmation"
                      : "Transaction details"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close payment dialog"
                onClick={() => setModal(null)}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-[#f2f4fa] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <X className="size-4" />
              </button>
            </div>

            {modal.kind === "payment" && (() => {
              const item = breakdown.find(({ invoice }) => invoice.id === modal.invoiceId);
              if (!item) {
                return (
                  <p role="alert" className="mt-4 rounded-xl bg-[#fff0f3] p-3 text-[11px] text-[#bc2451]">
                    This invoice is no longer available for payment.
                  </p>
                );
              }
              return (
                <form onSubmit={handlePayment} className="mt-4 space-y-4">
                  <div className="rounded-xl bg-[#f7f8fc] p-4">
                    <p className="text-[11px] font-bold text-ink">{item.invoice.description}</p>
                    <p className="mt-1 text-[10px] text-muted">Due {formatDate(item.invoice.dueAt)}</p>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <span className="text-[10px] font-medium text-muted">Mock amount</span>
                      <span className="text-xl font-extrabold tabular-nums text-ink">
                        {formatCurrency(item.outstandingBalance)}
                      </span>
                    </div>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] font-bold text-ink/80">
                      Mock payment method
                    </span>
                    <span className="relative block">
                      <select
                        aria-label="Mock payment method"
                        value={modal.method}
                        onChange={(event) => {
                          const method = event.target.value;
                          if (isPaymentMethod(method)) {
                            setModal({ ...modal, method, error: "" });
                          }
                        }}
                        className="h-10 w-full appearance-none rounded-xl border border-line bg-white py-0 pr-9 pl-3 text-[11px] font-semibold text-ink outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
                      >
                        {paymentMethods.map((method) => (
                          <option key={method} value={method}>{methodLabels[method]}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted" />
                    </span>
                  </label>
                  {modal.error && (
                    <p role="alert" className="rounded-lg bg-[#fff0f3] px-3 py-2 text-[10px] font-semibold text-[#bc2451]">
                      {modal.error}
                    </p>
                  )}
                  <p className="flex items-start gap-2 rounded-lg border border-[#dce8ff] bg-[#f0f5ff] px-3 py-2 text-[9px] leading-4 text-[#36517f]">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                    This only adds a fictional local transaction. No payment details or real funds are used.
                  </p>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="rounded-xl border border-line px-4 py-2.5 text-[11px] font-bold text-ink transition hover:bg-[#f7f8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-brand px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#d92e6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      Simulate successful payment
                    </button>
                  </div>
                </form>
              );
            })()}

            {modal.kind === "confirmation" && (
              <div className="mt-4">
                <div className="rounded-xl bg-[#effaf4] p-4 text-center">
                  <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#dcf5e8] text-[#17915f]">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <p role="status" className="mt-3 text-[13px] font-extrabold text-[#16895a]">
                    Demo payment successful
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-muted">
                    No real payment was processed. This fictional transaction is saved in this browser.
                  </p>
                </div>
                <div className="mt-4 space-y-2 rounded-xl bg-[#f7f8fc] p-3.5 text-[10px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Invoice</span>
                    <span className="text-right font-semibold text-ink">{modal.invoice.description}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Amount</span>
                    <span className="font-extrabold tabular-nums text-ink">
                      {formatCurrency(modal.transaction.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Method</span>
                    <span className="font-semibold text-ink">{methodLabels[modal.transaction.method]}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Transaction ID</span>
                    <span className="max-w-[65%] break-all text-right font-semibold text-ink">
                      {modal.transaction.id}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Reference</span>
                    <span className="font-semibold text-ink">{modal.transaction.reference}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="mt-4 w-full rounded-xl bg-brand px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#d92e6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Done
                </button>
              </div>
            )}

            {modal.kind === "details" && (
              <div className="mt-4">
                <p className="text-[12px] font-bold text-ink">{modal.record.invoice.description}</p>
                <dl className="mt-3 space-y-2 rounded-xl bg-[#f7f8fc] p-3.5 text-[10px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Transaction ID</dt>
                    <dd className="max-w-[65%] break-all text-right font-semibold text-ink">
                      {modal.record.transaction.id}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Payment description</dt>
                    <dd className="text-right font-semibold text-ink">{modal.record.invoice.description}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Amount</dt>
                    <dd className="font-extrabold tabular-nums text-ink">
                      {formatCurrency(modal.record.transaction.amount)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Date</dt>
                    <dd className="font-semibold text-ink">{formatDate(modal.record.transaction.paidAt)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Payment method</dt>
                    <dd className="font-semibold text-ink">{methodLabels[modal.record.transaction.method]}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Status</dt>
                    <dd className={`rounded-full px-2 py-0.5 font-bold ${transactionStatusStyles[modal.record.status]}`}>
                      {transactionStatusLabels[modal.record.status]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Reference</dt>
                    <dd className="font-semibold text-ink">{modal.record.transaction.reference}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="mt-4 w-full rounded-xl border border-line px-4 py-2.5 text-[11px] font-bold text-ink transition hover:bg-[#f7f8fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Close details
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
