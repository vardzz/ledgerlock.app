"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileBarChart,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ReceiptText,
  ScrollText,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/actions/auth";
import { TransactionModal } from "@/components/transaction-modal";
import type { Profile } from "@/types/database";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: true },
  { href: "/transactions", label: "Transactions", icon: ReceiptText },
  { href: "/audit", label: "Audit trail", icon: ScrollText, adminOnly: true },
  { href: "/flags", label: "Flags", icon: Flag, adminOnly: true },
  { href: "/reports", label: "Reports", icon: FileBarChart, adminOnly: true },
  { href: "/users", label: "Users", icon: Users, adminOnly: true },
];

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || profile.role === "admin",
  );

  const currentTitle =
    visibleItems.find((item) => pathname.startsWith(item.href))?.label ??
    "LedgerLock";

  const navList = (
    <nav aria-label="Primary" className="flex flex-col gap-1 p-3">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className={`flex h-11 items-center gap-2.5 rounded-[8px] px-3 text-sm transition-colors duration-150 md:h-9 ${
              active
                ? "bg-button font-medium text-text"
                : "text-muted hover:bg-raised hover:text-text"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-bg text-text print:h-auto print:overflow-visible">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-header px-4 md:px-6 print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            title={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-button text-text transition-colors duration-150 hover:bg-raised md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>

          <Link
            href={profile.role === "admin" ? "/dashboard" : "/transactions"}
            aria-label="LedgerLock home"
            className="relative block h-8 w-[128px] overflow-hidden rounded-[6px]"
          >
            <Image
              src="/ledgerlock-logo.png"
              alt="LedgerLock"
              width={144}
              height={144}
              priority
              className="pointer-events-none absolute -left-2.5 top-1/2 h-[144px] w-[144px] max-w-none -translate-y-[52%] select-none"
            />
          </Link>

          <span className="hidden text-muted md:inline">/</span>
          <span className="hidden text-sm text-muted md:inline">
            {currentTitle}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            title="Add a new transaction"
            aria-label="Add transaction"
            className="flex h-11 items-center gap-1.5 rounded-[6px] bg-primary px-3 text-xs font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Add transaction</span>
          </button>

          <div className="hidden text-right sm:block">
            <p className="text-sm leading-tight text-text">{profile.full_name}</p>
            <p className="text-xs capitalize text-muted">{profile.role}</p>
          </div>

          <form action={signOut}>
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="flex h-11 items-center gap-1.5 rounded-[6px] bg-button px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-raised md:h-9"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden print:overflow-visible">
        <aside className="hidden w-[220px] shrink-0 overflow-y-auto border-r border-border bg-bg md:block print:hidden">
          {navList}
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-50 w-[220px] border-r border-border bg-bg pt-2">
              {navList}
            </aside>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6 print:overflow-visible">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>

      <TransactionModal
        key={quickAddOpen ? "quick-add-open" : "quick-add-closed"}
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
      />
    </div>
  );
}
