"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import {
  type ProjectMember,
  type InviteMemberBody,
  type UpdateMemberRoleBody,
} from "@/types";
import { toast } from "sonner";

export const memberKeys = {
  all: ["members"] as QueryKey,
  list: (projectId: string) => [...memberKeys.all, "list", projectId] as QueryKey,
};

export function useMembers(projectId: string) {
  return useQuery({
    queryKey: memberKeys.list(projectId),
    queryFn: () => apiFetch<ProjectMember[]>(`/projects/${projectId}/members`),
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useInviteMember(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: InviteMemberBody) =>
      apiFetch<ProjectMember>(`/projects/${projectId}/members`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: (newMember) => {
      queryClient.invalidateQueries({ queryKey: memberKeys.list(projectId) });
      toast.success(`Invited ${newMember.user.email} to the project`);
    },
    onError: () => {
      toast.error("Failed to invite member.");
    },
  });
}

export function useUpdateMemberRole(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string;
      body: UpdateMemberRoleBody;
    }) =>
      apiFetch<ProjectMember>(`/projects/${projectId}/members/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.list(projectId) });
      toast.success("Member role updated");
    },
    onError: () => {
      toast.error("Failed to update member role.");
    },
  });
}

export function useRemoveMember(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<void>(`/projects/${projectId}/members/${userId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.list(projectId) });
      toast.success("Member removed");
    },
    onError: () => {
      toast.error("Failed to remove member.");
    },
  });
}
