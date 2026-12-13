"use client";

import { useProject } from "@/hooks/use-projects";
import { useRepositories } from "@/hooks/use-repositories";
import { useMembers, useIsProjectOwner } from "@/hooks/use-members";
import { useAllProjectDocuments } from "@/hooks/use-documents";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import {
  Loader2,
  FolderGit2,
  Users,
  FileText,
  ArrowRight,
  Settings,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export default function ProjectOverviewPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const repoId = params.repoId as string;

  const { data: project, isLoading: isLoadingProject } = useProject(projectId);
  const { data: repositories, isLoading: isLoadingRepos } = useRepositories(projectId);
  const { data: members, isLoading: isLoadingMembers } = useMembers(projectId);
  const { isOwner } = useIsProjectOwner(projectId);

    const { groups, isAnyLoading, totalCount } = useAllProjectDocuments(
      projectId,
      repositories ?? []
    );

  if (isLoadingProject) {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i} className="border-[var(--border)] bg-[var(--card)]">
              <CardHeader className="pb-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-40 mt-1.5" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-10 w-16" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-[200px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!project) return null;

  const repoStats = {
    total: repositories?.length || 0,
    indexed: repositories?.filter(r => r.status === 'indexed').length || 0,
    pending: repositories?.filter(r => r.status === 'pending' || r.status === 'indexing').length || 0,
    error: repositories?.filter(r => r.status === 'error').length || 0,
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Repositories Card */}
        <Card className="border-[var(--border)] bg-[var(--card)] hover:border-[var(--teal)]/20 transition-all duration-300 shadow-sm hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-[var(--teal)]" />
              Repositories
            </CardTitle>
            <CardDescription>Connected codebases</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingRepos ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-16" />
                <Skeleton className="h-4 w-28" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-serif text-foreground leading-none">{repoStats.total}</span>
                  <div className="flex items-center gap-2 mb-1">
                    {repoStats.indexed > 0 && (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        {repoStats.indexed} OK
                      </span>
                    )}
                    {repoStats.error > 0 && (
                      <span className="flex items-center gap-1 text-[10px] font-mono text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded">
                        {repoStats.error} ERR
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  href={`/projects/${projectId}/repositories`}
                  className="text-xs font-medium text-[var(--teal)] hover:text-[var(--teal)]/80 flex items-center gap-1 w-fit transition-colors"
                >
                  Manage repositories <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents Card */}
        <Card className="border-[var(--border)] bg-[var(--card)] hover:border-[var(--teal)]/20 transition-all duration-300 shadow-sm hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--teal)]" />
              Documents
            </CardTitle>
            <CardDescription>Generated documentation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-4xl font-serif text-foreground leading-none">
                {isAnyLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-16" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-4xl font-serif text-foreground leading-none">
                      {totalCount || 0}
                    </div>
                  </div>
                )}
              </div>
              <Link
                href={`/projects/${projectId}/documents`}
                className="text-xs font-medium text-[var(--teal)] hover:text-[var(--teal)]/80 flex items-center gap-1 w-fit transition-colors"
              >
                View documents <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Members Card */}
        <Card className="border-[var(--border)] bg-[var(--card)] hover:border-[var(--teal)]/20 transition-all duration-300 shadow-sm hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--teal)]" />
              Members
            </CardTitle>
            <CardDescription>Project collaborators</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMembers ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-16" />
                <Skeleton className="h-4 w-28" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-4xl font-serif text-foreground leading-none">
                  {members?.length || 0}
                </div>
                <Link
                  href={`/projects/${projectId}/members`}
                  className="text-xs font-medium text-[var(--teal)] hover:text-[var(--teal)]/80 flex items-center gap-1 w-fit transition-colors"
                >
                  Manage members <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Repositories Quick-list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-foreground">Repositories</h2>
          <Link
            href={`/projects/${projectId}/repositories`}
            className="text-xs font-medium text-muted-foreground hover:text-[var(--teal)] transition-colors"
          >
            View all
          </Link>
        </div>

        <Card className="border-[var(--border)] bg-[var(--card)] overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="px-6 py-4 font-medium text-muted-foreground bg-[var(--muted)]/30">Repository</th>
                  <th className="px-6 py-4 font-medium text-muted-foreground bg-[var(--muted)]/30">Status</th>
                  <th className="px-6 py-4 font-medium text-muted-foreground bg-[var(--muted)]/30">Last Synced</th>
                  <th className="px-6 py-4 font-medium text-muted-foreground text-right bg-[var(--muted)]/30">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/50">
                {isLoadingRepos ? (
                  [1, 2, 3].map(i => (
                    <tr key={i} className="border-b border-[var(--border)]/50">
                      <td className="px-6 py-4"><Skeleton className="h-10 w-48" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-24 ml-auto" /></td>
                    </tr>
                  ))
                ) : repositories && repositories.length > 0 ? (
                  repositories.map((repo) => (
                    <tr key={repo.id} className="group hover:bg-[var(--muted)]/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground group-hover:text-[var(--teal)] transition-colors">
                              {repo.fullName}
                            </span>
                            {repo.isMain && (
                              <span className="text-[9px] font-mono font-bold text-[var(--teal)] bg-[var(--teal)]/10 px-1.5 py-0.5 rounded border border-[var(--teal)]/20 whitespace-nowrap">
                                MAIN
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            branch: {repo.defaultBranch}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {repo.status === 'indexed' && (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <CheckCircle2 size={10} /> INDEXED
                            </span>
                          )}
                          {(repo.status === 'generating' || repo.status === 'indexing' || repo.status === 'pending') && (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                              <RefreshCw size={10} className="animate-spin" /> {repo.status.toUpperCase()}
                            </span>
                          )}
                          {repo.status === 'error' && (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                              <AlertCircle size={10} /> ERROR
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-[var(--teal)]" />
                          {repo.lastSyncedAt
                            ? formatDistanceToNow(new Date(repo.lastSyncedAt), { addSuffix: true })
                            : 'Never'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isOwner ? (
                          <Link
                            href={`/projects/${projectId}/repositories/${repo.id}/config`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--muted)] hover:bg-[var(--teal)]/10 hover:text-[var(--teal)] transition-all border border-[var(--border)]"
                          >
                            <Settings size={14} />
                            Configure
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">Read only</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No repositories connected to this project yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

