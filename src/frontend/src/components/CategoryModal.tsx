import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Category } from "../backend";
import { getBackend } from "../backendSingleton";
import { useAppStore } from "../store/useAppStore";

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
  category?: Category | null;
}

const PRESET_COLORS = [
  // Greens
  "#39D98A",
  "#34D399",
  "#22C55E",
  "#84CC16",
  // Blues
  "#4A90E2",
  "#60A5FA",
  "#3B82F6",
  "#0EA5E9",
  "#06B6D4",
  // Purples & Violets
  "#A78BFA",
  "#8B5CF6",
  "#C084FC",
  "#E879F9",
  // Pinks & Magentas
  "#F472B6",
  "#EC4899",
  "#FB7185",
  // Reds
  "#FF5A5F",
  "#F87171",
  "#EF4444",
  // Oranges & Ambers
  "#FB923C",
  "#F97316",
  "#FBBF24",
  "#F7C948",
  "#EAB308",
  // Teals & Cyans
  "#2DD4BF",
  "#14B8A6",
  "#67E8F9",
  // Earth tones & Warm neutrals
  "#D97706",
  "#B45309",
  "#A16207",
  // Deep / Jewel tones
  "#6366F1",
  "#7C3AED",
  "#DB2777",
];

export default function CategoryModal({
  open,
  onClose,
  category,
}: CategoryModalProps) {
  const { refetchAll } = useAppStore();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#39D98A");
  const [budget, setBudget] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (category) {
        setName(category.name);
        setColor(category.color);
        setBudget(category.budget > 0 ? String(category.budget) : "");
      } else {
        setName("");
        setColor("#39D98A");
        setBudget("");
      }
      setErrors({});
    }
  }, [open, category]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required";
    if (!color || !color.match(/^#[0-9A-Fa-f]{6}$/))
      errs.color = "Valid hex color required (#RRGGBB)";
    if (
      budget !== "" &&
      (Number.isNaN(Number.parseFloat(budget)) || Number.parseFloat(budget) < 0)
    )
      errs.budget = "Budget must be a positive number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      const b = await getBackend();
      const budgetValue = Number.parseFloat(budget) || 0;
      if (category) {
        await b.updateCategory(category.id, name.trim(), color, budgetValue);
        toast.success("Category updated");
      } else {
        await b.addCategory(name.trim(), color, budgetValue);
        toast.success("Category added");
      }
      await refetchAll();
      onClose();
    } catch (e) {
      toast.error(`Failed to save category: ${e}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="category.modal"
        className="bg-panel border-panel-border sm:max-w-sm"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            {category ? "Edit Category" : "Add Category"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 mt-2">
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cat-name" className="text-sm text-muted-foreground">
              Category Name
            </Label>
            <Input
              id="cat-name"
              data-ocid="category.input"
              placeholder="e.g. Food & Dining"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-muted/30 border-panel-border"
            />
            {errors.name && (
              <p
                data-ocid="category.name.error_state"
                className="text-xs text-danger"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Color */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-sm text-muted-foreground">Color</Label>
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-lg border-2 border-panel-border shrink-0"
                style={{ backgroundColor: color }}
              />
              <Input
                data-ocid="category.color.input"
                placeholder="#39D98A"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="bg-muted/30 border-panel-border font-mono uppercase flex-1"
                maxLength={7}
              />
            </div>
            {/* Preset colors */}
            <div className="flex flex-wrap gap-2 mt-1">
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className="w-6 h-6 rounded-md border-2 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? "white" : "transparent",
                  }}
                  onClick={() => setColor(c)}
                  title={c}
                />
              ))}
            </div>
            {errors.color && (
              <p
                data-ocid="category.color.error_state"
                className="text-xs text-danger"
              >
                {errors.color}
              </p>
            )}
          </div>

          {/* Monthly Budget (optional) */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="cat-budget"
              className="text-sm text-muted-foreground"
            >
              Monthly Budget ($){" "}
              <span className="text-xs opacity-60">(optional)</span>
            </Label>
            <Input
              id="cat-budget"
              data-ocid="category.budget.input"
              type="text"
              inputMode="decimal"
              pattern="[0-9]*\.?[0-9]*"
              placeholder="e.g. 500"
              value={budget}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || /^\d*\.?\d*$/.test(val)) {
                  setBudget(val);
                }
              }}
              className="bg-muted/30 border-panel-border"
            />
            <p className="text-xs text-muted-foreground/60">
              Leave blank for no budget limit.
            </p>
            {errors.budget && (
              <p
                data-ocid="category.budget.error_state"
                className="text-xs text-danger"
              >
                {errors.budget}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-2">
            <Button
              data-ocid="category.cancel_button"
              variant="outline"
              className="flex-1 border-panel-border"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              data-ocid="category.submit_button"
              className="flex-1 bg-success text-background hover:bg-success/90"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {isSaving ? "Saving..." : category ? "Update" : "Add"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
