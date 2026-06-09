"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { apiFetch, ApiError } from "@/lib/api-client";
import {
  type Project,
  type CreateProjectBody,
  type UpdateProjectBody,
} from "@/types";
import { toast } from "sonner";

// ── Query Keys ────────────────────────────────

export const projectKeys = {
  all: ["projects"] as QueryKey,
  list: () => [...projectKeys.all, "list"] as QueryKey,
  detail: (id: string) => [...projectKeys.all, "detail", id] as QueryKey,
  members: (id: string) => [...projectKeys.all, "members", id] as QueryKey,
};

// ── Queries ───────────────────────────────────

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: () => apiFetch<Project[]>("/projects"),
    staleTime: 5 * 60 * 1000, // 5 min
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => apiFetch<Project>(`/projects/${projectId}`),
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
  });
}

// ── Mutations ─────────────────────────────────

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProjectBody) =>
      apiFetch<Project>("/projects", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      toast.success(`Project "${newProject.name}" created`);
    },
    onError: () => {
      toast.error("Failed to create project. Please try again.");
    },
  });
}

export function useUpdateProject(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateProjectBody) =>
      apiFetch<Project>(`/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(projectKeys.detail(projectId), updated);
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      toast.success("Project updated");
    },
    onError: () => {
      toast.error("Failed to update project.");
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) =>
      apiFetch<void>(`/projects/${projectId}`, { method: "DELETE" }),
    onSuccess: (_, projectId) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      toast.success("Project deleted");
    },
    onError: () => {
      toast.error("Failed to delete project.");
    },
  });
}

// ── Member Queries ────────────────────────────

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: projectKeys.members(projectId),
    queryFn: () => apiFetch<any[]>(`/projects/${projectId}/members`),
    enabled: !!projectId,
    staleTime: 0, // always fresh so pending invites appear immediately
  });
}

// ── Member Mutations ──────────────────────────

export function useInviteProjectMember(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; role: string }) =>
      apiFetch<any>(`/projects/${projectId}/members`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) });
    },
  });
}

export function useUpdateProjectMemberRole(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiFetch<any>(`/projects/${projectId}/members/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      toast.success("Member role updated");
    },
    onError: (error) => {
      const detail =
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to update member role";
      toast.error(detail);
    },
  });
}

export function useRemoveProjectMember(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<void>(`/projects/${projectId}/members/${encodeURIComponent(userId)}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) });
      toast.success("Member removed");
    },
    onError: (error) => {
      const detail =
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to remove member";
      toast.error(detail);
    },
  });
}

// ── Invitation Queries & Mutations ────────────

export function useVerifyInvitation(token: string) {
  return useQuery({
    queryKey: ["invitation", token],
    queryFn: () => apiFetch<any>(`/invitations/${token}`),
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptInvitation() {
  return useMutation({
    mutationFn: (token: string) =>
      apiFetch<any>(`/invitations/${token}/accept`, {
        method: "POST",
      }),
  });
}
