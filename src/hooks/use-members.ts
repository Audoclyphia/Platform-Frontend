"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { apiFetch } from "@/lib/api-client";
import {
  type ProjectMember,
  type InviteMemberBody,
  type UpdateMemberRoleBody,
} from "@/types";
import { toast } from "sonner";
import { useProject } from "./use-projects";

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

export function useIsProjectOwner(projectId: string) {
  const { data: session } = useSession();
  const { data: members, isLoading: isLoadingMembers } = useMembers(projectId);
  const { data: project, isLoading: isLoadingProject } = useProject(projectId);

  const userEmail = session?.user?.email?.toLowerCase();
  const userId = session?.user?.id;

  const currentMember = members?.find((member) => {
    const m = member as ProjectMember & {
      email?: string;
      user_id?: string;
    };
    const memberEmail = (m.email ?? (m as any).user?.email)?.toLowerCase();
    const memberUserId = m.userId ?? (m as any).user_id ?? (m as any).user?.id;
    return (
      (userEmail && memberEmail === userEmail) ||
      (userId && memberUserId === userId)
    );
  });

  const ownerId = project?.ownerId ?? (project as { owner_id?: string } | undefined)?.owner_id;
  const isOwner =
    currentMember?.role === "owner" ||
    (!!userId && ownerId === userId);

  return {
    isOwner: !!isOwner,
    isLoading: isLoadingMembers || isLoadingProject,
  };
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
      toast.success(`Invited ${(newMember as any).user?.email ?? newMember.email} to the project`);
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
