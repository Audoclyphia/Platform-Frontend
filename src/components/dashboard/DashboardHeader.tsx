"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Menu,
  Search,
  Bell,
  Settings,
  LogOut,
  User,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSession, signOut } from "next-auth/react";

import { useUIStore } from "@/stores";

// Breadcrumb from pathname
function useBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href: string }[] = [];

  let path = "";
  for (const seg of segments) {
    path += `/${seg}`;
    // Humanize segment
    const label = seg
      .replace(/^(proj|repo)-[a-z0-9]+$/, "Project") // stub ID masking first!
      .replace(/[-_]/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (c) => c.toUpperCase());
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
    <header className="flex items-center h-14 px-4 gap-3 border-b border-[var(--border)] bg-background/95 backdrop-blur-sm flex-shrink-0 sticky top-0 z-20">
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md hover:bg-muted"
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
            "transition-all duration-150 cursor-pointer"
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
          className="sm:hidden p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md hover:bg-muted"
          aria-label="Search"
        >
          <Search size={16} />
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md hover:bg-muted"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notifications (placeholder) */}
        <button
          className="relative p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md hover:bg-muted"
          aria-label="Notifications"
        >
          <Bell size={16} />
          {/* Unread dot */}
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--ember)]"
            aria-label="3 unread notifications"
          />
        </button>

        {/* User avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger render={<button
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              aria-label="User menu"
              id="user-menu-trigger"
            />} >
              <Avatar className="w-7 h-7">
                {user?.image && (
                  <AvatarImage src={user.image} alt={user.name || "User avatar"} />
                )}
                <AvatarFallback className="bg-[var(--teal)]/15 text-[var(--teal)] text-xs font-sans font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48 font-sans text-sm">
            {/* User info */}
            <div className="px-3 py-2 border-b border-[var(--border)]">
              <p className="font-medium text-foreground text-xs truncate">
                {user?.name || "User"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user?.email || "No email"}
              </p>
            </div>

            <DropdownMenuItem render={<Link href="/settings" className="flex items-center gap-2 cursor-pointer" />}>
                <User size={13} />
                Profile
            </DropdownMenuItem>

            <DropdownMenuItem render={<Link href="/settings" className="flex items-center gap-2 cursor-pointer" />}>
                <Settings size={13} />
                Settings
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="flex items-center gap-2 text-red-400 focus:text-red-400 cursor-pointer"
              id="btn-logout"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut size={13} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
