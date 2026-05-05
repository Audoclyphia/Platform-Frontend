import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-foreground">Projects</h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            All your connected repositories and documentation projects.
          </p>
        </div>
      </div>

      {/* Placeholder grid — will be replaced with real data in Phase 2 */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            name: "acme-monorepo",
            desc: "Main monorepo — 5 services",
            repos: 5,
            members: 8,
            updated: "2 hours ago",
            status: "indexed",
          },
          {
            name: "frontend-app",
            desc: "React SPA with design system",
            repos: 2,
            members: 3,
            updated: "1 day ago",
            status: "indexing",
          },
        ].map((proj) => (
          <article
            key={proj.name}
            className="group relative rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 hover:border-[var(--teal)]/30 hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(10,190,180,0.06)] transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <h2 className="font-serif text-lg text-foreground truncate max-w-[160px]">
                {proj.name}
              </h2>
              <span
                className={
                  proj.status === "indexed"
                    ? "status-indexed text-[10px] px-2 py-0.5 rounded-full font-mono"
                    : "status-indexing text-[10px] px-2 py-0.5 rounded-full font-mono"
                }
              >
                {proj.status}
              </span>
            </div>
            <p className="font-sans text-sm text-muted-foreground mb-4">
              {proj.desc}
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
              <span>{proj.repos} repos</span>
              <span>{proj.members} members</span>
              <span className="ml-auto">{proj.updated}</span>
            </div>
          </article>
        ))}

        {/* Create new project card */}
        <a
          href="/projects/new"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border)] p-6 text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/30 hover:bg-[var(--teal)]/5 transition-all duration-200 cursor-pointer min-h-[140px]"
          id="btn-create-project"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="font-sans text-sm font-medium">New project</span>
        </a>
      </div>
    </div>
  );
}
