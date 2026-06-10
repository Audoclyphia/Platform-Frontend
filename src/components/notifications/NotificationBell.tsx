"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useNotifications, useMarkNotificationRead } from "@/hooks/use-notifications";
import type { AppNotification, ProjectInviteData } from "@/types";

// ── Helpers ───────────────────────────────────

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function formatBadge(count: number): string {
  return count > 9 ? "9+" : String(count);
}

// ── Component ─────────────────────────────────

export function NotificationBell() {
  const { status } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: notifications, isLoading } = useNotifications();
  const { mutate: markAsRead } = useMarkNotificationRead();

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Don't render while session is loading or unauthenticated
  if (status === "loading" || status === "unauthenticated") {
    return null;
  }

  function handleNotificationClick(notification: AppNotification) {
    // Mark as read silently — don't block navigation on failure
    markAsRead(notification.id);

    if (notification.type === "PROJECT_INVITE") {
      const token = (notification.data as ProjectInviteData).token;
      if (!token) {
        console.warn("[NotificationBell] PROJECT_INVITE notification is missing token", notification.id);
        setOpen(false);
        return;
      }
      setOpen(false);
      router.push(`/invite/${token}`);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications, no unread"
        }
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span
            className="absolute top-1 right-1 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-[var(--ember)] text-white text-[9px] font-bold px-0.5 leading-none"
            aria-hidden="true"
          >
            {formatBadge(unreadCount)}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-[var(--border)] bg-background shadow-lg z-50 overflow-hidden"
        >
          <div className="px-4 py-2.5 border-b border-[var(--border)]">
            <p className="text-sm font-medium">Notifications</p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={18} className="animate-spin text-muted-foreground" />
              </div>
            ) : !notifications || notifications.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No notifications
              </p>
            ) : (
              <ul>
                {notifications.map((notification) => {
                  if (notification.type !== "PROJECT_INVITE") return null;
                  const data = notification.data as ProjectInviteData;
                  return (
                    <li key={notification.id} role="menuitem">
                      <button
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full text-left px-4 py-3 hover:bg-muted transition-colors border-b border-[var(--border)]/50 last:border-0 ${
                          !notification.isRead ? "bg-[var(--teal)]/5" : ""
                        }`}
                      >
                        {/* Unread dot */}
                        <div className="flex items-start gap-2">
                          {!notification.isRead && (
                            <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--teal)]" />
                          )}
                          <div className={!notification.isRead ? "" : "pl-3.5"}>
                            <p className="text-sm font-medium leading-snug">
                              You&apos;ve been invited to{" "}
                              <span className="text-foreground">{data.projectName}</span>
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Role:{" "}
                              <span className="capitalize">{data.role}</span>
                              {" · "}
                              Invited by {data.inviterName}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {timeAgo(notification.createdAt)}
                            </p>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
