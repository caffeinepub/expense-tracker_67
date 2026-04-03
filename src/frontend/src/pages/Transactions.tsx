import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  DollarSign,
  Plus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { TransactionType } from "../backend";
import type { Transaction } from "../backend";
import { getBackend } from "../backendSingleton";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import TransactionModal from "../components/TransactionModal";
import TransactionRow from "../components/TransactionRow";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency, getMonthName, toMonthKey } from "../utils/format";

type Page = "dashboard" | "transactions" | "categories";

const SKELETON_IDS = ["s1", "s2", "s3", "s4", "s5"];

function getAvailableMonths(transactions: Transaction[]): string[] {
  const keys = new Set<string>();
  const now = toMonthKey(new Date());
  keys.add(now);
  for (const t of transactions) {
    if (t.date && t.date.length >= 7) keys.add(t.date.slice(0, 7));
  }
  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

interface TransactionsProps {
  onNavigate: (page: Page) => void;
}

export default function Transactions({ onNavigate }: TransactionsProps) {
  const { transactions, categories, isLoadingTransactions, refetchAll } =
    useAppStore();
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    toMonthKey(new Date()),
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions],
  );

  const filtered = useMemo(
    () =>
      transactions
        .filter((t) => t.date.startsWith(selectedMonth))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, selectedMonth],
  );

  const monthStats = useMemo(() => {
    const income = filtered
      .filter((t) => t.transactionType === TransactionType.income)
      .reduce((s, t) => s + t.amount, 0);
    const expenses = filtered
      .filter((t) => t.transactionType === TransactionType.expense)
      .reduce((s, t) => s + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [filtered]);

  const getCategoryById = (id: bigint) => categories.find((c) => c.id === id);

  const handleDelete = async () => {
    if (!deleteTx) return;
    setIsDeleting(true);
    try {
      const b = await getBackend();
      await b.deleteTransaction(deleteTx.id);
      toast.success("Transaction deleted");
      await refetchAll();
      setDeleteTx(null);
    } catch (e) {
      toast.error(`Delete failed: ${e}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            data-ocid="transactions.back.button"
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground hover:bg-muted/50 px-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Button>
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Transactions
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              All transactions for selected month
            </p>
          </div>
        </div>
        <Button
          data-ocid="transactions.add_button"
          className="bg-success text-background hover:bg-success/90 gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Month selector + Stats */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger
            data-ocid="transactions.month.select"
            className="w-52 bg-panel border-panel-border"
          >
            <SelectValue placeholder="Select month" />
          </SelectTrigger>
          <SelectContent className="bg-panel border-panel-border">
            {availableMonths.map((m) => (
              <SelectItem key={m} value={m}>
                {getMonthName(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Month summary pills */}
        <div className="flex gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-success/10 border border-success/20 rounded-lg px-3 py-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-success" />
            <span className="text-xs text-success font-semibold">
              {formatCurrency(monthStats.income)}
            </span>
          </div>
          <div className="flex items-center gap-2 bg-info/10 border border-info/20 rounded-lg px-3 py-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-info" />
            <span className="text-xs text-info font-semibold">
              {formatCurrency(monthStats.expenses)}
            </span>
          </div>
          <div
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 border ${
              monthStats.balance >= 0
                ? "bg-success/10 border-success/20"
                : "bg-danger/10 border-danger/20"
            }`}
          >
            <DollarSign
              className={`w-3.5 h-3.5 ${monthStats.balance >= 0 ? "text-success" : "text-danger"}`}
            />
            <span
              className={`text-xs font-semibold ${monthStats.balance >= 0 ? "text-success" : "text-danger"}`}
            >
              {formatCurrency(Math.abs(monthStats.balance))}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-panel border border-panel-border rounded-xl shadow-panel">
        <div className="px-5 py-4 border-b border-panel-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            {getMonthName(selectedMonth)}
          </h2>
          <span className="text-xs text-muted-foreground">
            {filtered.length} transactions
          </span>
        </div>

        {isLoadingTransactions ? (
          <div className="p-5 space-y-3">
            {SKELETON_IDS.map((k) => (
              <Skeleton key={k} className="h-10 bg-muted/30 rounded" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="transactions.empty_state"
            className="py-16 text-center text-muted-foreground text-sm"
          >
            No transactions for this month. Click "Add Transaction" to get
            started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-panel-border">
                  {[
                    "Date",
                    "Description",
                    "Category",
                    "Type",
                    "Amount",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx, i) => (
                  <TransactionRow
                    key={String(tx.id)}
                    transaction={tx}
                    category={getCategoryById(tx.categoryId)}
                    index={i + 1}
                    onEdit={setEditTx}
                    onDelete={setDeleteTx}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <TransactionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        defaultDate={`${selectedMonth}-01`}
      />
      <TransactionModal
        open={!!editTx}
        onClose={() => setEditTx(null)}
        transaction={editTx}
      />
      <DeleteConfirmDialog
        open={!!deleteTx}
        onClose={() => setDeleteTx(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
        title="Delete Transaction?"
        description="This transaction will be permanently deleted."
      />
    </div>
  );
}
