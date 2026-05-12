"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserAccountDropdownProps {
  align?: "start" | "end" | "center";
  showLabel?: boolean;
  className?: string;
}

export function UserAccountDropdown({ align = "end", showLabel = false, className }: UserAccountDropdownProps) {
  const { data: session } = useSession();
  const user = session?.user;

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : user.email?.[0]?.toUpperCase() || "??";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <button
          className={cn(
            "flex items-center gap-2 p-1 rounded-lg hover:bg-muted transition-colors",
            "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--teal)]/50",
            className
          )}
          aria-label="User menu"
        >
          <Avatar className="w-8 h-8 border border-[var(--border)]/50">
            {user.image && (
              <AvatarImage src={user.image} alt={user.name || "User avatar"} />
            )}
            <AvatarFallback className="bg-[var(--teal)]/15 text-[var(--teal)] text-xs font-sans font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          {showLabel && (
            <div className="flex flex-col items-start min-w-0 pr-1">
              <span className="text-xs font-medium text-foreground truncate max-w-[120px]">
                {user.name || "Account"}
              </span>
            </div>
          )}
        </button>
      } />

      <DropdownMenuContent align={align} className="w-56 font-sans text-sm animate-in fade-in zoom-in-95 duration-200">
        {/* User info header */}
        <div className="px-3 py-2.5 border-b border-[var(--border)]/60 bg-muted/30">
          <p className="font-semibold text-foreground text-xs truncate">
            {user.name || "User Account"}
          </p>
          <p className="text-[10px] text-muted-foreground truncate font-mono mt-0.5">
            {user.email || "Authenticated"}
          </p>
        </div>

        <div className="p-1">
          <DropdownMenuItem render={<Link href="/projects" className="flex items-center gap-2 cursor-pointer w-full" />}>
              <LayoutDashboard size={14} className="text-muted-foreground" />
              <span>Dashboard</span>
          </DropdownMenuItem>

          <DropdownMenuItem render={<Link href="/settings" className="flex items-center gap-2 cursor-pointer w-full" />}>
              <User size={14} className="text-muted-foreground" />
              <span>Profile</span>
          </DropdownMenuItem>

          <DropdownMenuItem render={<Link href="/settings" className="flex items-center gap-2 cursor-pointer w-full" />}>
              <Settings size={14} className="text-muted-foreground" />
              <span>Settings</span>
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator className="bg-[var(--border)]/60" />

        <div className="p-1">
          <DropdownMenuItem
            className="flex items-center gap-2 text-red-400 focus:text-red-400 focus:bg-red-400/10 cursor-pointer w-full"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
