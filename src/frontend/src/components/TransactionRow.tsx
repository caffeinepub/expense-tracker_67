import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";
import type { Category, Transaction } from "../backend";
import { TransactionType } from "../backend";
import { formatCurrency, formatDate } from "../utils/format";

interface TransactionRowProps {
  transaction: Transaction;
  category?: Category;
  index: number;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
}

export default function TransactionRow({
  transaction,
  category,
  index,
  onEdit,
  onDelete,
}: TransactionRowProps) {
  const isIncome = transaction.transactionType === TransactionType.income;

  return (
    <tr
      data-ocid={`transactions.item.${index}`}
      className="border-b border-panel-border hover:bg-muted/20 transition-colors"
    >
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {formatDate(transaction.date)}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm font-medium text-foreground line-clamp-1">
          {transaction.description}
        </span>
      </td>
      <td className="px-4 py-3">
        {category && (
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: category.color }}
            />
            <span className="text-sm text-muted-foreground">
              {category.name}
            </span>
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-semibold border-0 px-2.5 py-0.5",
            isIncome ? "bg-success/15 text-success" : "bg-info/15 text-info",
          )}
        >
          {isIncome ? "Income" : "Expense"}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "text-sm font-bold",
            isIncome ? "text-success" : "text-danger",
          )}
        >
          {isIncome ? "+" : "-"}
          {formatCurrency(Math.abs(transaction.amount))}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <Button
            data-ocid={`transactions.edit_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={() => onEdit(transaction)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            data-ocid={`transactions.delete_button.${index}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-danger hover:bg-danger/10"
            onClick={() => onDelete(transaction)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
