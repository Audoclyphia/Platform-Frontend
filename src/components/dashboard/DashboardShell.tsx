"use client";

import Link from "next/link";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardHeader } from "./DashboardHeader";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useUIStore();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <DashboardSidebar />

      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content area */}
      <div
        className={cn(
          "flex flex-col flex-1 min-w-0 overflow-hidden",
          "transition-all duration-250 ease-[cubic-bezier(0.4,0,0.2,1)]"
        )}
      >
        {/* Header */}
        <DashboardHeader />

        {/* Page content */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-6 flex flex-col justify-between"
        >
          <div className="mx-auto max-w-7xl w-full flex-1">
            {children}
          </div>

          {/* Premium Non-sticky Dashboard Footer */}
          <footer className="w-full max-w-7xl mx-auto mt-16 pt-6 pb-2 border-t border-[var(--border)]/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground font-sans">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-foreground">Audoclyphia</span>
              <span className="text-muted-foreground/30">|</span>
              <span>© {new Date().getFullYear()} All rights reserved.</span>
            </div>
            <div className="flex items-center gap-5">
              {/* <div className="flex items-center gap-1.5 bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                System Operational
              </div> */}
              <Link href="/docs" className="hover:text-foreground transition-colors">Documentation</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <a href="https://github.com/apps/audoclyphia" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
            </div>
          </footer>
        </main>
      </div>

      {/* Global search modal (⌘K) */}
      <GlobalSearchModal />
    </div>
  );
}
