"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import {
  LayoutGrid,
  FolderOpen,
  FileText,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Network,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { useUIStore } from "@/stores";
import { useProjects } from "@/hooks/use-projects";
import { useIsProjectOwner } from "@/hooks/use-members";

// ── Nav items (project-level) ──────────────────────────
const PROJECT_NAV = [
  { href: "", label: "Overview", icon: LayoutGrid },
  { href: "/repositories", label: "Repositories", icon: FolderOpen },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/members", label: "Members", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const { data: projects } = useProjects();
  const {
    sidebarOpen,
    toggleSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useUIStore();
  const collapsed = !sidebarOpen;
  
  const pathname = usePathname();

  // Extract current projectId from URL
  const projectIdMatch = pathname.match(/\/projects\/([^/]+)/);
  const activeProjectId = projectIdMatch?.[1];
  const { isOwner } = useIsProjectOwner(activeProjectId ?? "");
  const projectNav = isOwner
    ? PROJECT_NAV
    : PROJECT_NAV.filter((nav) => nav.href !== "/settings");

  return (
    <TooltipProvider delay={100}>
      <aside
        role="navigation"
        aria-label="Sidebar"
        className={cn(
          // Desktop
          "hidden md:flex flex-col flex-shrink-0 h-screen",
          "bg-[var(--sidebar)] border-r border-[var(--sidebar-border)]",
          "transition-all duration-250 ease-[cubic-bezier(0.4,0,0.2,1)]",
          collapsed ? "w-[60px]" : "w-[220px]",
          // Mobile
          "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:flex",
          !mobileSidebarOpen && "max-md:hidden"
        )}
      >
        {/* ── Logo row ── */}
        <div
          className={cn(
            "flex items-center h-14 px-3 border-b border-[var(--sidebar-border)]",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger render={
                <Link href="/" aria-label="Audoclyphia home" onClick={() => setMobileSidebarOpen(false)}>
                  <div className="text-[var(--teal)]">
                    <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="5" y="5" width="22" height="22" rx="4" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.7" />
                      <circle cx="16" cy="16" r="5" fill="currentColor" opacity="0.9" />
                      <line x1="16" y1="6" x2="16" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                      <line x1="16" y1="21" x2="16" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                      <line x1="6" y1="16" x2="11" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                      <line x1="21" y1="16" x2="26" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                      <circle cx="5" cy="5" r="1.5" fill="currentColor" opacity="0.5" />
                      <circle cx="27" cy="5" r="1.5" fill="currentColor" opacity="0.5" />
                      <circle cx="5" cy="27" r="1.5" fill="currentColor" opacity="0.5" />
                      <circle cx="27" cy="27" r="1.5" fill="currentColor" opacity="0.5" />
                    </svg>
                  </div>
                </Link>
              } />
              <TooltipContent side="right">Audoclyphia</TooltipContent>
            </Tooltip>
          ) : (
            <Link href="/" aria-label="Audoclyphia home" onClick={() => setMobileSidebarOpen(false)}>
              <AnimatedLogo size="sm" />
            </Link>
          )}
        </div>

        {/* ── Projects section ── */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1">
          {/* Section label */}
          {!collapsed && (
            <div className="px-3 mb-1">
              <span className="font-sans text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                Projects
              </span>
            </div>
          )}

          {/* Project list */}
          {projects?.map((project) => {
            const isActive = activeProjectId === project.id;
            return (
              <div key={project.id}>
                {/* Project link */}
                <SidebarItem
                  href={`/projects/${project.id}`}
                  icon={Network}
                  label={project.name}
                  collapsed={collapsed}
                  active={isActive}
                  onClick={() => setMobileSidebarOpen(false)}
                />

                {/* Sub-nav when project is active */}
                {isActive && !collapsed && (
                  <div className="ml-6 mt-0.5 flex flex-col gap-0.5 border-l border-[var(--sidebar-border)] pl-3">
                    {projectNav.map((nav) => {
                      const fullHref = `/projects/${project.id}${nav.href}`;
                      const navActive = nav.href === ""
                        ? pathname === `/projects/${project.id}`
                        : pathname.startsWith(fullHref);
                      return (
                        <Link
                          key={nav.href}
                          href={fullHref}
                          onClick={() => setMobileSidebarOpen(false)}
                          className={cn(
                            "flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-sans font-medium",
                            "transition-colors duration-150",
                            navActive
                              ? "text-[var(--sidebar-primary)] bg-[var(--sidebar-primary)]/10"
                              : "text-[var(--sidebar-foreground)]/60 hover:text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
                          )}
                        >
                          <nav.icon size={13} strokeWidth={1.75} />
                          {nav.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* New project button */}
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger render={<button
                  className="mx-auto mt-2 p-2 rounded-lg border border-dashed border-[var(--sidebar-border)] text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/30 transition-all duration-200"
                  aria-label="Create new project"
                />} />
              <TooltipContent side="right">New Project</TooltipContent>
            </Tooltip>
          ) : (
            <Link
              href="/projects/new"
              className={cn(
                "mx-3 mt-2 flex items-center gap-2 px-3 py-2 rounded-lg",
                "border border-dashed border-[var(--sidebar-border)]",
                "text-muted-foreground text-xs font-sans font-medium",
                "hover:text-[var(--teal)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5",
                "transition-all duration-200"
              )}
              onClick={() => setMobileSidebarOpen(false)}
            >
              <Plus size={13} />
              New project
            </Link>
          )}
        </div>

        {/* ── Bottom — toggle + user hint ── */}
        <div className="border-t border-[var(--sidebar-border)] p-2">
          {/* Collapse toggle (desktop only) */}
          <button
            onClick={toggleSidebar}
            className="hidden md:flex w-full items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[var(--sidebar-accent)] transition-all duration-200"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}

/* ── Reusable sidebar nav item ── */
function SidebarItem({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
  onClick,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  collapsed: boolean;
  active?: boolean;
  onClick?: () => void;
}) {
  const link = (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 px-3 py-2 rounded-lg mx-1.5",
        "text-xs font-sans font-medium",
        "transition-all duration-150",
        collapsed && "justify-center",
        active
          ? "bg-[var(--sidebar-primary)]/12 text-[var(--sidebar-primary)]"
          : "text-[var(--sidebar-foreground)]/70 hover:text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon size={15} strokeWidth={1.75} className="flex-shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    );
  }

  return link;
}
