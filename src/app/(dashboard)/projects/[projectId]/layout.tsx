"use client";

import { useProject } from "@/hooks/use-projects";
import { useParams, usePathname } from "next/navigation";
import { Box, Settings, Users, FolderGit2, FileText, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ChatbotButton } from "@/components/chatbot";
import { useIsProjectOwner } from "@/hooks/use-members";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const projectId = params.projectId as string;
  const pathname = usePathname();
  const { data: project, isLoading, error } = useProject(projectId);
  const { isOwner } = useIsProjectOwner(projectId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-24" />
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
        </div>
        <div className="border-b border-[var(--border)]">
          <div className="flex space-x-8">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-8 w-20 mb-2" />
            ))}
          </div>
        </div>
        <div className="mt-2 space-y-4">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <Skeleton className="h-[300px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <h2 className="font-serif text-xl text-red-400 mb-2">Project Not Found</h2>
        <p className="font-sans text-sm text-muted-foreground mb-6">
          The project you are looking for does not exist or you do not have access.
        </p>
        <Link 
          href="/projects"
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-sans text-sm"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  const tabs = [
    { name: "Overview", href: `/projects/${projectId}`, icon: Box, exact: true },
    { name: "Repositories", href: `/projects/${projectId}/repositories`, icon: FolderGit2, exact: false },
    { name: "Documents", href: `/projects/${projectId}/documents`, icon: FileText, exact: false },
    { name: "Members", href: `/projects/${projectId}/members`, icon: Users, exact: false },
    ...(isOwner
      ? [{ name: "Settings", href: `/projects/${projectId}/settings`, icon: Settings, exact: false }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4">
        <Link href="/projects" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl text-foreground flex items-center gap-3">
              {project.name}
              <span className={project.isPublic ? "status-indexed text-xs px-2.5 py-0.5 rounded-full font-mono" : "status-indexing text-xs px-2.5 py-0.5 rounded-full font-mono"}>
                {project.isPublic ? "public" : "private"}
              </span>
            </h1>
            <p className="font-sans text-sm text-muted-foreground mt-1 max-w-2xl">
              {project.description || "No description provided."}
            </p>
          </div>
          {/* Chatbot trigger */}
          <ChatbotButton projectId={projectId} />
        </div>
      </div>

      <div className="border-b border-[var(--border)]">
        <nav className="flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = tab.exact 
              ? pathname === tab.href 
              : pathname.startsWith(tab.href);
              
            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={`
                  flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${isActive 
                    ? "border-[var(--teal)] text-[var(--teal)]" 
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-[var(--border)]"
                  }
                `}
              >
                <tab.icon className={`w-4 h-4 ${isActive ? "text-[var(--teal)]" : "text-muted-foreground"}`} />
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-2">
        {children}
      </div>
    </div>
  );
}
