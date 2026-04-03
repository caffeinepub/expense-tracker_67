import { toast } from "sonner";
import { create } from "zustand";
import type { Category, Transaction } from "../backend";
import { getBackend } from "../backendSingleton";

interface AppStore {
  categories: Category[];
  transactions: Transaction[];
  isInitialized: boolean;
  isLoadingCategories: boolean;
  isLoadingTransactions: boolean;

  initialize: () => Promise<void>;
  loadCategories: () => Promise<void>;
  loadTransactions: () => Promise<void>;
  refetchAll: () => Promise<void>;
}

export const useAppStore = create<AppStore>((set, get) => ({
  categories: [],
  transactions: [],
  isInitialized: false,
  isLoadingCategories: false,
  isLoadingTransactions: false,

  initialize: async () => {
    try {
      const b = await getBackend();
      await b.seedDefaultCategories();
    } catch (e) {
      console.warn("seedDefaultCategories failed:", e);
    }
    await get().refetchAll();
    set({ isInitialized: true });
  },

  loadCategories: async () => {
    set({ isLoadingCategories: true });
    try {
      const b = await getBackend();
      const cats = await b.getCategories();
      set({ categories: cats });
    } catch (e) {
      console.error("Failed to load categories", e);
      toast.error("Failed to load categories");
    } finally {
      set({ isLoadingCategories: false });
    }
  },

  loadTransactions: async () => {
    set({ isLoadingTransactions: true });
    try {
      const b = await getBackend();
      const txns = await b.getTransactions();
      set({ transactions: txns });
    } catch (e) {
      console.error("Failed to load transactions", e);
      toast.error("Failed to load transactions");
    } finally {
      set({ isLoadingTransactions: false });
    }
  },

  refetchAll: async () => {
    const b = await getBackend();
    const [cats, txns] = await Promise.all([
      b.getCategories().catch(() => [] as Category[]),
      b.getTransactions().catch(() => [] as Transaction[]),
    ]);
    set({ categories: cats, transactions: txns });
  },
}));
