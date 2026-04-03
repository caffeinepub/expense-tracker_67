import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { type Category, type Transaction, TransactionType } from "../backend";
import { getBackend } from "../backendSingleton";
import { useAppStore } from "../store/useAppStore";

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
  defaultDate?: string;
}

export default function TransactionModal({
  open,
  onClose,
  transaction,
  defaultDate,
}: TransactionModalProps) {
  const { categories, refetchAll } = useAppStore();
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>(TransactionType.expense);
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (transaction) {
        setDescription(transaction.description);
        setAmount(String(transaction.amount));
        setType(transaction.transactionType);
        setCategoryId(String(transaction.categoryId));
        setDate(transaction.date);
      } else {
        setDescription("");
        setAmount("");
        setType(TransactionType.expense);
        setCategoryId(categories[0] ? String(categories[0].id) : "");
        setDate(defaultDate || new Date().toISOString().slice(0, 10));
      }
      setErrors({});
    }
  }, [open, transaction, categories, defaultDate]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!description.trim()) errs.description = "Description is required";
    const amt = Number.parseFloat(amount);
    if (!amount || Number.isNaN(amt) || amt <= 0)
      errs.amount = "Valid positive amount required";
    if (!categoryId) errs.categoryId = "Category is required";
    if (!date) errs.date = "Date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      const amt = Number.parseFloat(amount);
      const catId = BigInt(categoryId);
      const b = await getBackend();
      if (transaction) {
        await b.updateTransaction(
          transaction.id,
          amt,
          description.trim(),
          catId,
          type,
          date,
        );
        toast.success("Transaction updated successfully");
      } else {
        await b.addTransaction(amt, description.trim(), catId, type, date);
        toast.success("Transaction added successfully");
      }
      await refetchAll();
      onClose();
    } catch (e) {
      toast.error(`Failed to save transaction: ${e}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="transaction.modal"
        className="bg-panel border-panel-border sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            {transaction ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tx-desc" className="text-sm text-muted-foreground">
              Description
            </Label>
            <Input
              id="tx-desc"
              data-ocid="transaction.input"
              placeholder="e.g. Grocery shopping"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-muted/30 border-panel-border"
            />
            {errors.description && (
              <p
                data-ocid="transaction.description.error_state"
                className="text-xs text-danger"
              >
                {errors.description}
              </p>
            )}
          </div>

          {/* Amount — use text input to avoid mobile browser quirks with number type */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="tx-amount"
              className="text-sm text-muted-foreground"
            >
              Amount ($)
            </Label>
            <Input
              id="tx-amount"
              data-ocid="transaction.amount.input"
              type="text"
              inputMode="decimal"
              pattern="[0-9]*\.?[0-9]*"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                // Only allow digits and at most one decimal point
                const val = e.target.value;
                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                  setAmount(val);
                }
              }}
              className="bg-muted/30 border-panel-border"
            />
            {errors.amount && (
              <p
                data-ocid="transaction.amount.error_state"
                className="text-xs text-danger"
              >
                {errors.amount}
              </p>
            )}
          </div>

          {/* Type */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm text-muted-foreground">Type</Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as TransactionType)}
            >
              <SelectTrigger
                data-ocid="transaction.type.select"
                className="bg-muted/30 border-panel-border"
              >
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="bg-panel border-panel-border">
                <SelectItem value={TransactionType.expense}>Expense</SelectItem>
                <SelectItem value={TransactionType.income}>Income</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm text-muted-foreground">Category</Label>
            {categories.length === 0 ? (
              <p className="text-xs text-warning py-2 px-3 rounded-lg bg-warning/10 border border-warning/20">
                Please add a category first before creating a transaction.
              </p>
            ) : (
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger
                  data-ocid="transaction.category.select"
                  className="bg-muted/30 border-panel-border"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-panel border-panel-border">
                  {categories.map((cat: Category) => (
                    <SelectItem key={String(cat.id)} value={String(cat.id)}>
                      <span className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full inline-block"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.categoryId && (
              <p
                data-ocid="transaction.category.error_state"
                className="text-xs text-danger"
              >
                {errors.categoryId}
              </p>
            )}
          </div>

          {/* Date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tx-date" className="text-sm text-muted-foreground">
              Date
            </Label>
            <Input
              id="tx-date"
              data-ocid="transaction.date.input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-muted/30 border-panel-border"
            />
            {errors.date && (
              <p
                data-ocid="transaction.date.error_state"
                className="text-xs text-danger"
              >
                {errors.date}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-2">
            <Button
              data-ocid="transaction.cancel_button"
              variant="outline"
              className="flex-1 border-panel-border"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              data-ocid="transaction.submit_button"
              className="flex-1 bg-success text-background hover:bg-success/90"
              onClick={handleSave}
              disabled={isSaving || categories.length === 0}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {isSaving ? "Saving..." : transaction ? "Update" : "Add"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
