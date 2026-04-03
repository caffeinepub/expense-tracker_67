import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { TransactionType } from "../backend";
import type { Category } from "../backend";
import { getBackend } from "../backendSingleton";
import CategoryModal from "../components/CategoryModal";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import { useAppStore } from "../store/useAppStore";
import { formatCurrency, toMonthKey } from "../utils/format";

type Page = "dashboard" | "transactions" | "categories";

const SKELETON_IDS = ["s1", "s2", "s3", "s4", "s5", "s6"];

interface CategoriesProps {
  onNavigate: (page: Page) => void;
}

export default function Categories({ onNavigate }: CategoriesProps) {
  const { categories, transactions, isLoadingCategories, refetchAll } =
    useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [deleteCat, setDeleteCat] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentMonthKey = toMonthKey(new Date());

  const txCountByCat = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of transactions) {
      const k = String(t.categoryId);
      counts[k] = (counts[k] || 0) + 1;
    }
    return counts;
  }, [transactions]);

  // All-time total expenses per category (for display when no budget)
  const expenseAmountByCat = useMemo(() => {
    const amounts: Record<string, number> = {};
    for (const t of transactions) {
      if (t.transactionType === TransactionType.expense) {
        const k = String(t.categoryId);
        amounts[k] = (amounts[k] || 0) + t.amount;
      }
    }
    return amounts;
  }, [transactions]);

  // Current month expenses per category (for budget comparison)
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

  const handleDelete = async () => {
    if (!deleteCat) return;
    setIsDeleting(true);
    try {
      const b = await getBackend();
      await b.deleteCategory(deleteCat.id);
      toast.success("Category deleted");
      await refetchAll();
      setDeleteCat(null);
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
            data-ocid="categories.back.button"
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
              Categories
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage your expense &amp; income categories
            </p>
          </div>
        </div>
        <Button
          data-ocid="categories.add_button"
          className="bg-success text-background hover:bg-success/90 gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Category</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Category Grid */}
      {isLoadingCategories ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKELETON_IDS.map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl bg-muted/30" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div
          data-ocid="categories.empty_state"
          className="py-24 text-center text-muted-foreground text-sm"
        >
          No categories yet. Add your first one!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat: Category, i: number) => {
            const catKey = String(cat.id);
            const hasBudget = cat.budget > 0;
            const monthlySpent = currentMonthExpenseByCat[catKey] || 0;
            const allTimeSpent = expenseAmountByCat[catKey] || 0;
            const isOverBudget = hasBudget && monthlySpent > cat.budget;
            const budgetPct = hasBudget
              ? Math.min(100, (monthlySpent / cat.budget) * 100)
              : 0;
            const allTimeMax = Math.max(
              ...Object.values(expenseAmountByCat),
              1,
            );
            const allTimePct = allTimeSpent
              ? (allTimeSpent / allTimeMax) * 100
              : 0;

            return (
              <div
                key={catKey}
                data-ocid={`categories.item.${i + 1}`}
                className="group bg-panel border border-panel-border rounded-xl p-5 shadow-card hover:border-opacity-60 transition-all duration-200 hover:shadow-panel"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* Color swatch */}
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}25` }}
                    >
                      <Tag className="w-5 h-5" style={{ color: cat.color }} />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {cat.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {txCountByCat[catKey] || 0} transaction
                        {txCountByCat[catKey] !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {/* Actions — always visible */}
                  <div className="flex gap-1">
                    <Button
                      data-ocid={`categories.edit_button.${i + 1}`}
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted"
                      onClick={() => setEditCat(cat)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      data-ocid={`categories.delete_button.${i + 1}`}
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-danger hover:bg-danger/10"
                      onClick={() => setDeleteCat(cat)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Budget / spending bar */}
                <div className="mt-4">
                  {hasBudget ? (
                    <>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-muted-foreground">
                          Budget this month
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isOverBudget && (
                            <Badge
                              data-ocid={`categories.over_budget.${i + 1}`}
                              className="text-[10px] px-1.5 py-0 h-4 bg-danger/20 text-danger border-danger/30 hover:bg-danger/20"
                            >
                              Over budget!
                            </Badge>
                          )}
                          <span
                            className="text-xs font-semibold"
                            style={{
                              color: isOverBudget ? undefined : cat.color,
                            }}
                          >
                            <span className={isOverBudget ? "text-danger" : ""}>
                              {formatCurrency(monthlySpent)}
                            </span>
                            <span className="text-muted-foreground font-normal">
                              {" "}
                              / {formatCurrency(cat.budget)}
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            backgroundColor: isOverBudget
                              ? "var(--color-danger, #FF5A5F)"
                              : cat.color,
                            width: `${budgetPct}%`,
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-muted-foreground">
                          Total spent
                        </span>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: cat.color }}
                        >
                          {formatCurrency(allTimeSpent)}
                        </span>
                      </div>
                      <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            backgroundColor: cat.color,
                            width: `${allTimePct}%`,
                          }}
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Color chip */}
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-sm"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-xs text-muted-foreground font-mono uppercase">
                    {cat.color}
                  </span>
                  {hasBudget && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      Budget: {formatCurrency(cat.budget)}/mo
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <CategoryModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
      <CategoryModal
        open={!!editCat}
        onClose={() => setEditCat(null)}
        category={editCat}
      />
      <DeleteConfirmDialog
        open={!!deleteCat}
        onClose={() => setDeleteCat(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
        title="Delete Category?"
        description={`Delete "${deleteCat?.name}"? This cannot be undone. Transactions using this category will lose their category reference.`}
      />
    </div>
  );
}
