"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Wallet,
  Users,
  Store,
  Calendar,
  ChevronLeft,
  Settings,
  Moon,
  Sun,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

const triggerHaptic = () => {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(8);
  }
};

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Keuangan", href: "/keuangan", icon: Wallet },
  { label: "Tamu", href: "/tamu", icon: Users },
  { label: "Vendor", href: "/vendor", icon: Store },
  { label: "Jadwal", href: "/jadwal", icon: Calendar },
];

function NavLink({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
  onClick,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  collapsed?: boolean;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.div whileTap={{ scale: 0.96 }} className="contents">
      <Link
        href={href}
        onClick={() => { triggerHaptic(); onClick?.(); }}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
          active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
          collapsed && "justify-center px-2"
        )}
        title={collapsed ? label : undefined}
      >
        <Icon className="size-4 shrink-0" />
        <span
          className={cn(
            "transition-opacity duration-200",
            collapsed && "hidden"
          )}
        >
          {label}
        </span>
      </Link>
    </motion.div>
  );
}

function MobileNavLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
}) {
  return (
    <motion.div whileTap={{ scale: 0.92 }} className="flex flex-1">
      <Link
        href={href}
        onClick={() => triggerHaptic()}
        className={cn(
          "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors duration-200",
          active
            ? "text-primary"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Icon className="size-5" />
        {label}
      </Link>
    </motion.div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  useEffect(() => { setMounted(true); }, []);

  const sidebarWidth = collapsed ? "w-16" : "w-60";

  const handleToggleTheme = useCallback(() => {
    triggerHaptic();
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const handleToggleCollapse = useCallback(() => {
    triggerHaptic();
    setCollapsed((prev) => !prev);
  }, []);

  const ThemeIcon = mounted
    ? theme === "dark" ? Moon : Sun
    : Sun;

  return (
    <>
      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-14 items-center justify-between border-b bg-sidebar-bg px-4 md:hidden">
        <span className="text-sm font-semibold">AturNikah</span>
        <div className="flex items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleToggleTheme}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg transition-colors",
              mounted && theme === "dark"
                ? "text-primary hover:bg-primary/10"
                : "text-foreground hover:bg-muted"
            )}
            aria-label="Ganti tema"
          >
            {mounted ? (
              <ThemeIcon className="size-4" />
            ) : (
              <Sun className="size-4" />
            )}
          </motion.button>
          <motion.div whileTap={{ scale: 0.85 }}>
            <Link
              href="/settings"
              onClick={() => triggerHaptic()}
              className={cn(
                "flex size-8 items-center justify-center rounded-lg transition-colors",
                pathname === "/settings"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              aria-label="Pengaturan"
            >
              <Settings className="size-4" />
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-sidebar-bg md:hidden"
          >
            <div className="flex h-14 items-center justify-between border-b px-4">
              <span className="text-sm font-bold">AturNikah</span>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => { triggerHaptic(); setMobileOpen(false); }}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Tutup menu"
              >
                <ChevronLeft className="size-5" />
              </motion.button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <motion.div key={item.href} whileTap={{ scale: 0.96 }} className="contents">
                    <Link
                      href={item.href}
                      onClick={() => { triggerHaptic(); setMobileOpen(false); }}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
              <motion.div whileTap={{ scale: 0.96 }} className="contents">
                <Link
                  href="/settings"
                  onClick={() => { triggerHaptic(); setMobileOpen(false); }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    pathname === "/settings"
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Settings className="size-4 shrink-0" />
                  Pengaturan
                </Link>
              </motion.div>
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "relative hidden shrink-0 flex-col border-r bg-sidebar-bg transition-all duration-300 md:flex",
          sidebarWidth
        )}
      >
        {/* Top Section: Logo + Theme Toggle */}
        <div className={cn(
          "flex h-14 items-center border-b px-4 transition-all duration-300",
          collapsed ? "justify-center" : "justify-between"
        )}>
          <div className={cn(
            "flex items-center gap-2 overflow-hidden transition-all duration-300",
            collapsed && "hidden"
          )}>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-primary-foreground">
                A
              </span>
            </div>
            <span className="text-sm font-bold">
              AturNikah
            </span>
          </div>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleToggleTheme}
            className={cn(
              "flex size-8 items-center justify-center rounded-lg transition-colors",
              mounted && theme === "dark"
                ? "text-primary hover:bg-primary/10"
                : "text-foreground hover:bg-muted"
            )}
            aria-label="Ganti tema"
          >
            {mounted ? (
              <ThemeIcon className="size-4" />
            ) : (
              <Sun className="size-4" />
            )}
          </motion.button>
        </div>

        {/* Collapse Button - on the right border at top */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={handleToggleCollapse}
          className="absolute -right-3 top-4 z-10 flex size-6 items-center justify-center rounded-full border bg-sidebar-bg text-muted-foreground shadow-sm transition-colors hover:text-foreground"
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
        >
          <ChevronLeft
            className={cn(
              "size-4 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </motion.button>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3 pt-6 min-h-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <NavLink
                key={item.href}
                href={item.href}
                icon={Icon}
                label={item.label}
                collapsed={collapsed}
                active={active}
              />
            );
          })}
        </nav>

        {/* Settings - always visible at bottom */}
        <div className="border-t p-3">
          <NavLink
            href="/settings"
            icon={Settings}
            label="Pengaturan"
            collapsed={collapsed}
            active={pathname === "/settings"}
          />
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t bg-sidebar-bg md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <MobileNavLink
              key={item.href}
              href={item.href}
              icon={Icon}
              label={item.label}
              active={active}
            />
          );
        })}
      </nav>
    </>
  );
}
