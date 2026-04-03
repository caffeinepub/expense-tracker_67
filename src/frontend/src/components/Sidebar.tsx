import { cn } from "@/lib/utils";
import { ArrowLeftRight, LayoutDashboard, Tag, Wallet } from "lucide-react";

type Page = "dashboard" | "transactions" | "categories";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  mobileOpen?: boolean;
  onClose?: () => void;
}

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "categories", label: "Categories", icon: Tag },
];

export default function Sidebar({
  currentPage,
  onNavigate,
  mobileOpen = false,
  onClose,
}: SidebarProps) {
  const sidebarContent = (
    <aside
      className="flex flex-col w-60 h-full bg-sidebar border-r border-panel-border"
      style={{ boxShadow: "2px 0 16px rgba(0,0,0,0.3)" }}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-panel-border">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-success/20 text-success">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <span className="font-display font-bold text-base text-foreground tracking-tight">
            Expense
          </span>
          <span className="font-display font-bold text-base text-success tracking-tight">
            Tracker
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 pt-6 flex-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-3 mb-2">
          Main Menu
        </p>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            data-ocid={`nav.${id}.link`}
            onClick={() => onNavigate(id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 w-full text-left",
              currentPage === id
                ? "bg-success/15 text-success border border-success/25"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground border border-transparent",
            )}
          >
            <Icon
              className={cn(
                "w-4 h-4",
                currentPage === id ? "text-success" : "",
              )}
            />
            {label}
            {currentPage === id && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-success" />
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-panel-border">
        <p className="text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-success transition-colors"
          >
            Built with caffeine.ai
          </a>
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar: always visible */}
      <div className="hidden md:flex h-screen shrink-0">{sidebarContent}</div>

      {/* Mobile sidebar: overlay drawer */}
      <div className="md:hidden">
        {/* Backdrop — button so keyboard users can close the drawer */}
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={mobileOpen ? 0 : -1}
          className={cn(
            "fixed inset-0 z-50 w-full h-full bg-black/60 transition-opacity duration-300 border-0 p-0 cursor-default",
            mobileOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none",
          )}
          onClick={onClose}
        />
        {/* Drawer */}
        <div
          className={cn(
            "fixed top-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {sidebarContent}
        </div>
      </div>
    </>
  );
}
