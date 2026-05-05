"use client";

import { useQuery, useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { type User } from "@/types";
import { toast } from "sonner";

export const authKeys = {
  all: ["auth"] as QueryKey,
  me: () => [...authKeys.all, "me"] as QueryKey,
};

export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => apiFetch<User>("/auth/me"),
    staleTime: 10 * 60 * 1000, // 10 min
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { displayName?: string; avatarUrl?: string }) =>
      apiFetch<User>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(authKeys.me(), updatedUser);
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile.");
    },
  });
}
