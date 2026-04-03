import type { Category, Transaction } from "../backend";
import { TransactionType } from "../backend";
import { toMonthKey } from "./format";

export interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
}

export interface PieSlice {
  name: string;
  value: number;
  color: string;
  percent: number;
}

export function getLast6MonthsData(transactions: Transaction[]): MonthlyData[] {
  const now = new Date();
  const months: MonthlyData[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = toMonthKey(d);
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    });

    const monthTxns = transactions.filter((t) => t.date.startsWith(key));
    const income = monthTxns
      .filter((t) => t.transactionType === TransactionType.income)
      .reduce((s, t) => s + t.amount, 0);
    const expenses = monthTxns
      .filter((t) => t.transactionType === TransactionType.expense)
      .reduce((s, t) => s + t.amount, 0);

    months.push({ month: label, income, expenses });
  }

  return months;
}

export function getExpenseBreakdown(
  transactions: Transaction[],
  categories: Category[],
  monthKey?: string,
): PieSlice[] {
  const filtered = monthKey
    ? transactions.filter((t) => t.date.startsWith(monthKey))
    : transactions;

  const expenses = filtered.filter(
    (t) => t.transactionType === TransactionType.expense,
  );
  const total = expenses.reduce((s, t) => s + t.amount, 0);

  const byCategory: Record<string, number> = {};
  for (const t of expenses) {
    const key = String(t.categoryId);
    byCategory[key] = (byCategory[key] || 0) + t.amount;
  }

  return Object.entries(byCategory)
    .map(([catId, amount]) => {
      const cat = categories.find((c) => String(c.id) === catId);
      return {
        name: cat?.name || "Unknown",
        value: amount,
        color: cat?.color || "#9AA6B2",
        percent: total > 0 ? (amount / total) * 100 : 0,
      };
    })
    .sort((a, b) => b.value - a.value);
}

export function getCurrentMonthStats(transactions: Transaction[]) {
  const key = toMonthKey(new Date());
  const monthly = transactions.filter((t) => t.date.startsWith(key));
  const income = monthly
    .filter((t) => t.transactionType === TransactionType.income)
    .reduce((s, t) => s + t.amount, 0);
  const expenses = monthly
    .filter((t) => t.transactionType === TransactionType.expense)
    .reduce((s, t) => s + t.amount, 0);
  return { income, expenses, balance: income - expenses };
}
