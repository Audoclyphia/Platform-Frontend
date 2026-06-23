"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import { buttonVariants } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { UserAccountDropdown } from "@/components/dashboard/UserAccountDropdown";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
];

export function LandingNav() {
  const { data: session } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-[100]",
        "transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-b-[var(--border)] shadow-[0_1px_24px_rgba(0,0,0,0.5)]"
          : "bg-transparent"
      )}
    >
      <nav
        className="mx-auto max-w-7xl px-6 h-16 flex items-center"
        aria-label="Main navigation"
      >
        {/* Logo — left third */}
        <div className="flex-1 flex items-center">
          <Link href="/" aria-label="Go to Audoclyphia home">
            <AnimatedLogo size="sm" />
          </Link>
        </div>

        {/* Desktop nav links — center */}
        <ul className="hidden md:flex items-center gap-8" role="list">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "text-sm font-sans font-medium text-muted-foreground",
                  "hover:text-foreground",
                  "transition-colors duration-150",
                  "underline-teal"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs — right third */}
        <div className="flex-1 hidden md:flex items-center justify-end gap-3">
          <ThemeToggle />
          {session ? (
            <>
              <Link 
                href="/projects" 
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "text-[var(--teal)] hover:text-[var(--teal)] hover:bg-[var(--teal)]/5"
                )}
              >
                Dashboard
              </Link>
              <div className="pl-2 border-l border-[var(--border)]/60">
                <UserAccountDropdown align="end" />
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Sign in
              </Link>
              <Link
                href="/signup"
                className={cn(buttonVariants({ size: "sm" }), "bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_20px_var(--teal-glow)] transition-all duration-200 font-sans font-medium")}
              >
                Get started free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden ml-auto p-2 text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="md:hidden glass-card !rounded-none border-t border-[var(--border)] px-6 py-6"
          style={{ animation: "float-up 0.2s ease-out both" }}
        >
          <ul className="flex flex-col gap-4" role="list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/60 pt-4">
            <span className="text-xs text-muted-foreground">Appearance</span>
            <ThemeToggle />
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {session ? (
              <>
                <Link 
                  href="/projects" 
                  className={cn(buttonVariants({ size: "sm" }), "w-full bg-[var(--teal)] text-[var(--primary-foreground)]")}
                  onClick={() => setMobileOpen(false)}
                >
                  Go to Dashboard
                </Link>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/30 border border-[var(--border)]/60">
                  <UserAccountDropdown showLabel={true} />
                  <span className="text-xs text-muted-foreground truncate flex-1">Account settings</span>
                </div>
              </>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full")}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className={cn(buttonVariants({ size: "sm" }), "w-full bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90")}
                  onClick={() => setMobileOpen(false)}
                >
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
