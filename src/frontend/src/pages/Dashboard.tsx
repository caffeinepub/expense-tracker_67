import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { Transaction } from "../backend";
import { TransactionType } from "../backend";
import { getBackend } from "../backendSingleton";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import KpiCard from "../components/KpiCard";
import TransactionModal from "../components/TransactionModal";
import TransactionRow from "../components/TransactionRow";
import { useAppStore } from "../store/useAppStore";
import {
  getCurrentMonthStats,
  getExpenseBreakdown,
  getLast6MonthsData,
} from "../utils/chartData";
import { formatCurrency, getMonthName, toMonthKey } from "../utils/format";

type Page = "dashboard" | "transactions" | "categories";

const SKELETON_ITEMS = ["s1", "s2", "s3", "s4"];
const KPI_SKELETONS = ["k1", "k2", "k3"];

interface DashboardProps {
  onNavigate?: (page: Page) => void;
}

export default function Dashboard({ onNavigate: _onNavigate }: DashboardProps) {
  const { transactions, categories, isLoadingTransactions, refetchAll } =
    useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentMonthKey = toMonthKey(new Date());
  const currentMonthName = getMonthName(currentMonthKey);
  const stats = useMemo(
    () => getCurrentMonthStats(transactions),
    [transactions],
  );
  const monthlyTrend = useMemo(
    () => getLast6MonthsData(transactions),
    [transactions],
  );
  const pieData = useMemo(
    () => getExpenseBreakdown(transactions, categories, currentMonthKey),
    [transactions, categories, currentMonthKey],
  );

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 8),
    [transactions],
  );

  // Current month expenses per category for budget comparison
  const currentMonthExpenseByCat = useMemo(() => {
    const amounts: Record<string, number> = {};
    for (const t of transactions) {
      if (
        t.transactionType === TransactionType.expense &&
        t.date.startsWith(currentMonthKey)
      ) {
        const k = String(t.categoryId);
        amounts[k] = (amounts[k] || 0) + t.amount;
      }
    }
    return amounts;
  }, [transactions, currentMonthKey]);

  // Count how many categories are over budget this month
  const overBudgetCount = useMemo(() => {
    return categories.filter((cat) => {
      if (cat.budget <= 0) return false;
      const spent = currentMonthExpenseByCat[String(cat.id)] || 0;
      return spent > cat.budget;
    }).length;
  }, [categories, currentMonthExpenseByCat]);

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

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-panel border border-panel-border rounded-lg px-3 py-2 shadow-panel">
          <p className="text-xs text-muted-foreground mb-1">{label}</p>
          {payload.map((p: any) => (
            <p
              key={p.name}
              className="text-xs font-semibold"
              style={{ color: p.color }}
            >
              {p.name}: {formatCurrency(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-panel border border-panel-border rounded-lg px-3 py-2 shadow-panel">
          <p className="text-xs font-semibold text-foreground">
            {payload[0].name}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(payload[0].value)}
          </p>
          <p className="text-xs text-muted-foreground">
            {payload[0].payload.percent.toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Welcome back!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Financial overview for{" "}
            <span className="text-foreground font-medium">
              {currentMonthName}
            </span>
          </p>
        </div>
        <Button
          data-ocid="dashboard.add_transaction_button"
          className="bg-success text-background hover:bg-success/90 gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {isLoadingTransactions ? (
          KPI_SKELETONS.map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl bg-muted/30" />
          ))
        ) : (
          <>
            <KpiCard title="Total Income" amount={stats.income} type="income" />
            <KpiCard
              title="Total Expenses"
              amount={stats.expenses}
              type="expense"
            />
            <KpiCard
              title="Net Balance"
              amount={stats.balance}
              type="balance"
            />
          </>
        )}
      </div>

      {/* Over-budget warning banner */}
      {!isLoadingTransactions && overBudgetCount > 0 && (
        <div
          data-ocid="dashboard.over_budget.panel"
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-danger/10 border border-danger/25"
        >
          <AlertTriangle className="w-4 h-4 text-danger shrink-0" />
          <p className="text-sm text-danger flex-1">
            <span className="font-semibold">
              {overBudgetCount}{" "}
              {overBudgetCount === 1 ? "category" : "categories"}
            </span>{" "}
            {overBudgetCount === 1 ? "is" : "are"} over budget this month.
          </p>
          <Badge className="bg-danger/20 text-danger border-danger/30 hover:bg-danger/20 shrink-0">
            ⚠ {overBudgetCount} over budget
          </Badge>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie Chart */}
        <div className="bg-panel border border-panel-border rounded-xl p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Expense Breakdown
          </h2>
          {isLoadingTransactions ? (
            <Skeleton className="h-56 bg-muted/30 rounded-lg" />
          ) : pieData.length === 0 ? (
            <div className="flex items-center justify-center h-56 text-muted-foreground text-sm">
              No expense data for this month
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Full labels below the pie */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-1 border-t border-panel-border">
                {pieData.map((entry) => (
                  <div
                    key={entry.name}
                    className="flex items-center gap-2 min-w-0 py-1"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span
                      className="text-xs text-muted-foreground flex-1 min-w-0 truncate"
                      title={entry.name}
                    >
                      {entry.name}
                    </span>
                    <span className="text-xs font-semibold text-foreground shrink-0 ml-auto">
                      {formatCurrency(entry.value)}
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {entry.percent.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Line Chart */}
        <div className="bg-panel border border-panel-border rounded-xl p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-foreground mb-4">
            Income vs Expenses Trend (6 Months)
          </h2>
          {isLoadingTransactions ? (
            <Skeleton className="h-56 bg-muted/30 rounded-lg" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart
                data={monthlyTrend}
                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.22 0.015 258)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "oklch(0.62 0.02 254)", fontSize: 11 }}
                  axisLine={{ stroke: "oklch(0.22 0.015 258)" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: "oklch(0.62 0.02 254)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  formatter={(v) => (
                    <span style={{ color: "oklch(0.62 0.02 254)" }}>{v}</span>
                  )}
                />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#39D98A"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#39D98A" }}
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#4A90E2"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#4A90E2" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-panel border border-panel-border rounded-xl shadow-panel">
        <div className="px-5 py-4 border-b border-panel-border">
          <h2 className="text-sm font-semibold text-foreground">
            Recent Transactions
          </h2>
        </div>
        {isLoadingTransactions ? (
          <div className="p-5 space-y-3">
            {SKELETON_ITEMS.map((k) => (
              <Skeleton key={k} className="h-10 bg-muted/30 rounded" />
            ))}
          </div>
        ) : recentTransactions.length === 0 ? (
          <div
            data-ocid="transactions.empty_state"
            className="py-16 text-center text-muted-foreground text-sm"
          >
            No transactions yet. Add your first one!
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
                {recentTransactions.map((tx, i) => (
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
