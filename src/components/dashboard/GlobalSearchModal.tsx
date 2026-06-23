"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, FolderOpen, Settings, Home, FileText } from "lucide-react";
import { useUIStore } from "@/stores";
import { useProjects } from "@/hooks/use-projects";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: string;
  label: string;
  description?: string;
  href: string;
  icon: React.ReactNode;
  category: string;
}

/**
 * Global search modal (⌘K) — renders when searchOpen is true.
 * Uses CSS custom properties throughout, fully light/dark mode aware.
 */
export function GlobalSearchModal() {
  const router = useRouter();
  const { searchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const { data: projects } = useProjects();

  // ── Build result list ─────────────────────────────────────────────────
  const staticResults: SearchResult[] = [
    {
      id: "home",
      label: "Dashboard",
      description: "Go to your dashboard home",
      href: "/projects",
      icon: <Home size={14} />,
      category: "Navigation",
    },
    {
      id: "new-project",
      label: "New project",
      description: "Create a new project",
      href: "/projects/new",
      icon: <FolderOpen size={14} />,
      category: "Actions",
    },
  ];

  const projectResults: SearchResult[] = (projects ?? []).map((p) => ({
    id: p.id,
    label: p.name,
    description: p.description ?? "Open project",
    href: `/projects/${p.id}`,
    icon: <FolderOpen size={14} />,
    category: "Projects",
  }));

  const allResults = [...staticResults, ...projectResults];

  const filtered =
    query.trim() === ""
      ? allResults
      : allResults.filter(
          (r) =>
            r.label.toLowerCase().includes(query.toLowerCase()) ||
            r.description?.toLowerCase().includes(query.toLowerCase()) ||
            r.category.toLowerCase().includes(query.toLowerCase())
        );

  // ── Keyboard ──────────────────────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!searchOpen) return;

      if (e.key === "Escape") {
        closeSearch();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        router.push(filtered[selectedIndex].href);
        closeSearch();
      }
    },
    [searchOpen, filtered, selectedIndex, router, closeSearch]
  );

  // Global ⌘K / Ctrl+K opener
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (searchOpen) {
          closeSearch();
        } else {
          useUIStore.getState().openSearch();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Focus input when modal opens
  useEffect(() => {
    if (searchOpen) {
      setQuery("");
      setSelectedIndex(0);
      // Use rAF to ensure DOM is ready
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [searchOpen]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!searchOpen) return null;

  // ── Group results by category ─────────────────────────────────────────
  const grouped = filtered.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  // Flat ordered list matching our selectedIndex
  // (same order as displayed for keyboard nav)
  const flatOrdered: SearchResult[] = Object.values(grouped).flat();

  return (
    <>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        onClick={closeSearch}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
        className={cn(
          "fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2",
          "rounded-xl shadow-modal",
          "bg-popover text-popover-foreground",
          "ring-1 ring-foreground/10",
          "flex flex-col overflow-hidden"
        )}
      >
        {/* Search input row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search size={15} className="text-muted-foreground flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="search-listbox"
            aria-activedescendant={
              flatOrdered[selectedIndex]
                ? `search-item-${flatOrdered[selectedIndex].id}`
                : undefined
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, pages, actions…"
            className={cn(
              "flex-1 bg-transparent text-sm text-foreground",
              "placeholder:text-muted-foreground",
              "outline-none border-none focus:ring-0"
            )}
          />
          <button
            onClick={closeSearch}
            aria-label="Close search"
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Results */}
        <div
          id="search-listbox"
          role="listbox"
          aria-label="Search results"
          className="overflow-y-auto max-h-72 py-2"
        >
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              No results for &ldquo;{query}&rdquo;
            </div>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  {category}
                </div>
                {items.map((item) => {
                  const flatIdx = flatOrdered.indexOf(item);
                  const isSelected = flatIdx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      id={`search-item-${item.id}`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        router.push(item.href);
                        closeSearch();
                      }}
                      onMouseEnter={() => setSelectedIndex(flatIdx)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors",
                        isSelected
                          ? "bg-accent/10 text-foreground"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      <span
                        className={cn(
                          "flex-shrink-0 text-muted-foreground",
                          isSelected && "text-primary"
                        )}
                      >
                        {item.icon}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block truncate font-medium">
                          {item.label}
                        </span>
                        {item.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.description}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer hint */}
        <div className="border-t border-border px-4 py-2 flex items-center gap-3 text-[10px] text-muted-foreground/60">
          <span>
            <kbd className="font-mono px-1 py-0.5 rounded border border-border">↑↓</kbd>
            {" "}navigate
          </span>
          <span>
            <kbd className="font-mono px-1 py-0.5 rounded border border-border">↵</kbd>
            {" "}open
          </span>
          <span>
            <kbd className="font-mono px-1 py-0.5 rounded border border-border">esc</kbd>
            {" "}close
          </span>
        </div>
      </div>
    </>
  );
}
