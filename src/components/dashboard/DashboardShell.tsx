"use client";

import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardHeader } from "./DashboardHeader";
import { LanguageValidationNotificationHost } from "@/components/notifications/LanguageValidationNotificationHost";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useUIStore();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <LanguageValidationNotificationHost />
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
        <DashboardHeader />

        {/* Page content */}
        <main
          id="main-content"
          className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-6"
        >
          <div className="mx-auto max-w-7xl h-full flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
