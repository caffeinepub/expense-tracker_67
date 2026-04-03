import { cn } from "@/lib/utils";
import { DollarSign, TrendingDown, TrendingUp } from "lucide-react";
import { formatCurrency } from "../utils/format";

interface KpiCardProps {
  title: string;
  amount: number;
  type: "income" | "expense" | "balance";
  changePercent?: number;
}

export default function KpiCard({
  title,
  amount,
  type,
  changePercent,
}: KpiCardProps) {
  const isPositive = amount >= 0;

  const colorMap = {
    income: "text-success",
    expense: "text-info",
    balance: isPositive ? "text-success" : "text-danger",
  };

  const bgMap = {
    income: "bg-success/10",
    expense: "bg-info/10",
    balance: isPositive ? "bg-success/10" : "bg-danger/10",
  };

  const iconColor = colorMap[type];
  const iconBg = bgMap[type];

  return (
    <div
      data-ocid={`kpi.${type}.card`}
      className="relative bg-panel rounded-xl p-5 border border-panel-border shadow-panel overflow-hidden animate-fade-in"
    >
      {/* Subtle gradient accent */}
      <div
        className={cn(
          "absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 blur-2xl",
          type === "income"
            ? "bg-success"
            : type === "expense"
              ? "bg-info"
              : isPositive
                ? "bg-success"
                : "bg-danger",
        )}
        style={{ transform: "translate(30%, -30%)" }}
      />

      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <p className={cn("text-2xl font-bold font-display", colorMap[type])}>
            {type === "expense" ? "-" : ""}
            {formatCurrency(Math.abs(amount))}
          </p>
          {changePercent !== undefined && (
            <div className="flex items-center gap-1 mt-1">
              {changePercent >= 0 ? (
                <TrendingUp className="w-3 h-3 text-success" />
              ) : (
                <TrendingDown className="w-3 h-3 text-danger" />
              )}
              <span
                className={cn(
                  "text-xs font-medium",
                  changePercent >= 0 ? "text-success" : "text-danger",
                )}
              >
                {Math.abs(changePercent).toFixed(1)}% this month
              </span>
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex items-center justify-center w-10 h-10 rounded-xl",
            iconBg,
          )}
        >
          {type === "income" ? (
            <TrendingUp className={cn("w-5 h-5", iconColor)} />
          ) : type === "expense" ? (
            <TrendingDown className={cn("w-5 h-5", iconColor)} />
          ) : (
            <DollarSign className={cn("w-5 h-5", iconColor)} />
          )}
        </div>
      </div>
    </div>
  );
}
