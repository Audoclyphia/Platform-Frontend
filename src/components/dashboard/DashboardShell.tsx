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
            <div className="mb-6 rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-amber-600 dark:text-amber-500">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-amber-700 dark:text-amber-400">Important: Repository Configuration</h3>
                  <p className="text-sm text-amber-600/90 dark:text-amber-500/90">
                    To ensure our services only process the correct files, please make sure to add a <code className="font-mono font-bold bg-amber-500/20 px-1 py-0.5 rounded">.audocignore</code> or <code className="font-mono font-bold bg-amber-500/20 px-1 py-0.5 rounded">.audoclyphiaignore</code> file to the root of your repositories. List any files or directories you want our services to ignore.
                  </p>
                </div>
              </div>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
