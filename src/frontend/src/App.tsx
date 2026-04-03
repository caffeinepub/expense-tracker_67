import { Toaster } from "@/components/ui/sonner";
import { Loader2, Menu, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Categories from "./pages/Categories";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import { useAppStore } from "./store/useAppStore";

type Page = "dashboard" | "transactions" | "categories";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { isInitialized, initialize } = useAppStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-success" />
          <p className="text-muted-foreground text-sm">
            Loading ExpenseTracker...
          </p>
        </div>
      </div>
    );
  }

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    setMobileNavOpen(false);
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Mobile top header bar - only visible on mobile */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-sidebar border-b border-panel-border"
        style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.3)" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-success/20 text-success">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-sm text-foreground tracking-tight">
            Expense<span className="text-success">Tracker</span>
          </span>
        </div>
        <button
          type="button"
          data-ocid="nav.hamburger.button"
          onClick={() => setMobileNavOpen(true)}
          className="flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      <div className="flex h-screen">
        {/* Sidebar - desktop: static; mobile: overlay */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          mobileOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        {/* Main content */}
        <main className="flex-1 overflow-y-auto md:ml-0 pt-14 md:pt-0">
          {currentPage === "dashboard" && (
            <Dashboard onNavigate={handleNavigate} />
          )}
          {currentPage === "transactions" && (
            <Transactions onNavigate={handleNavigate} />
          )}
          {currentPage === "categories" && (
            <Categories onNavigate={handleNavigate} />
          )}
        </main>
      </div>

      <Toaster richColors position="top-right" />
    </div>
  );
}
