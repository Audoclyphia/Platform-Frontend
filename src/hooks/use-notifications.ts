"use client";

import { useQuery, useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { AppNotification } from "@/types";

// ── Query Keys ────────────────────────────────

export const notificationKeys = {
  all: ["notifications"] as QueryKey,
  list: () => [...notificationKeys.all, "list"] as QueryKey,
};

// ── Queries ───────────────────────────────────

export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: () => apiFetch<AppNotification[]>("/notifications"),
    // Poll every 30 seconds so the bell stays fresh without WebSockets
    refetchInterval: 30_000,
    // Also refetch when the user returns to the tab
    refetchOnWindowFocus: true,
    staleTime: 20_000,
  });
}

// ── Mutations ─────────────────────────────────

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) =>
      apiFetch<AppNotification>(`/notifications/${notificationId}/read`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      // Invalidate so the unread count updates before the next render cycle
      queryClient.invalidateQueries({ queryKey: notificationKeys.list() });
    },
    // On failure the cache is left unchanged; error is available via mutation.error
  });
}
