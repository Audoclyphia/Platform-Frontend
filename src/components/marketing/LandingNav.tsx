"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import { buttonVariants } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#pricing", label: "Pricing" },
];

export function LandingNav() {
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
        className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" aria-label="Go to Audoclyphia home">
          <AnimatedLogo size="sm" />
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden md:flex items-center gap-8" role="list">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "text-sm font-sans font-medium text-muted-foreground",
                  "hover:text-foreground cursor-pointer",
                  "transition-colors duration-150",
                  "underline-teal"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Sign in
          </Link>
          <Link
            href="/signup"
            className={cn(buttonVariants({ size: "sm" }), "bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90 hover:shadow-[0_0_20px_var(--teal-glow)] transition-all duration-200 font-sans font-medium")}
          >
            Get started free
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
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
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full")}>
              Sign in
            </Link>
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "sm" }), "w-full bg-[var(--teal)] text-[var(--primary-foreground)] hover:bg-[var(--teal)]/90")}
            >
              Get started free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
