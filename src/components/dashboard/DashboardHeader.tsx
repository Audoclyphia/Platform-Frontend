"use client";

import { useState } from "react";import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import {
  Menu,
  Search,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSession } from "next-auth/react";
import { UserAccountDropdown } from "./UserAccountDropdown";

import { useUIStore } from "@/stores";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useProject } from "@/hooks/use-projects";
import { useRepository } from "@/hooks/use-repositories";

// Breadcrumb from pathname
function useBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  
  // Extract potential IDs from the URL
  const projectIdIndex = segments.indexOf("projects") + 1;
  const repoIdIndex = segments.indexOf("repositories") + 1;
  
  const projectId = projectIdIndex > 0 && projectIdIndex < segments.length ? segments[projectIdIndex] : "";
  const repoId = repoIdIndex > 0 && repoIdIndex < segments.length ? segments[repoIdIndex] : "";

  // Fetch the human-readable names (the hooks use `enabled: !!id` internally so they won't fire incorrectly)
  const { data: project } = useProject(projectId);
  const { data: repo } = useRepository(projectId, repoId);

  const crumbs: { label: string; href: string }[] = [];

  let path = "";
  for (const seg of segments) {
    path += `/${seg}`;

    const isId = 
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(seg) || // UUID
      /^[0-9a-f]{24}$/i.test(seg) || // ObjectId
      /^\d+$/.test(seg) || // Numeric ID
      /^(proj|repo)-[a-z0-9-]+$/i.test(seg); // Legacy prefixed IDs

    let label = seg;

    if (isId) {
      if (seg === projectId && project) {
        label = project.name;
      } else if (seg === repoId && repo) {
        label = repo.fullName.split('/').pop() || repo.fullName || "Repository";
      } else {
        // Fallback for IDs when loading or not found
        label = seg === projectId ? "Project" : seg === repoId ? "Repository" : (seg.slice(0, 8) + "...");
      }
    } else {
      // Humanize normal segments
      label = seg
        .replace(/[-_]/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }

    crumbs.push({ label, href: path });
  }
  return crumbs;
}

export function DashboardHeader() {
  const { data: session } = useSession();
  const crumbs = useBreadcrumbs();
  const { theme, setTheme } = useTheme();
  const { setMobileSidebarOpen, openSearch } = useUIStore();

  const user = session?.user;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "??";

  return (
    <header className="flex items-center h-16 px-10 gap-4 border-b border-[var(--border)]/60 bg-background/80 backdrop-blur-xl flex-shrink-0 sticky top-0 z-20">
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
        aria-label="Toggle navigation menu"
      >
        <Menu size={18} />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex-1 min-w-0">
        <ol className="flex items-center gap-1 text-xs font-sans">
          {crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <li key={crumb.href} className="flex items-center gap-1 min-w-0">
                {i > 0 && (
                  <ChevronRight
                    size={12}
                    className="text-muted-foreground flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span className="text-foreground font-medium truncate max-w-[160px]">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="text-muted-foreground hover:text-foreground transition-colors truncate max-w-[120px]"
                  >
                    {crumb.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Right-side actions */}
      <div className="flex items-center gap-1.5">
        {/* ⌘K search trigger */}
        <button
          onClick={openSearch}
          className={cn(
            "hidden sm:flex items-center gap-2 h-8 px-3 rounded-lg",
            "border border-[var(--border)] bg-[var(--input)]",
            "text-xs text-muted-foreground font-sans",
            "hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5",
            "transition-all duration-150"
          )}
          aria-label="Open search (⌘K)"
        >
          <Search size={13} />
          <span>Search...</span>
          <kbd className="font-mono text-[10px] px-1 py-0.5 rounded border border-[var(--border)] text-muted-foreground/60">
            ⌘K
          </kbd>
        </button>

        {/* Mobile search icon only */}
        <button
          onClick={openSearch}
          className="sm:hidden p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
          aria-label="Search"
        >
          <Search size={16} />
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notifications */}
        <NotificationBell />

        <UserAccountDropdown />
      </div>
    </header>
  );
}
