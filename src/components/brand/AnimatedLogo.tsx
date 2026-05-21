"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface AnimatedLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  /** Show the icon SVG alongside the wordmark */
  showIcon?: boolean;
  /** Horizontal layout (icon left, text right) vs stacked */
  layout?: "horizontal" | "stacked";
}

const sizeMap = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
  xl: "text-5xl",
};

/**
 * AnimatedLogo — Audoclyphia wordmark
 *
 * Three semantic segments:
 *  "au"    — from "automated" → teal (#0ABEB4), lighter, code-like
 *  "doc"   — from "documentation" → ember (#E8A84C), warm, accented
 *  "lyphia" — from "hieroglyphia" → papyrus/cream, slightly italic serif hint
 *
 * On hover each segment micro-animates independently.
 */
export function AnimatedLogo({
  size = "md",
  className,
  showIcon = true,
  layout = "horizontal",
}: AnimatedLogoProps) {
  const logoRef = useRef<HTMLSpanElement>(null);

  return (
    <span
      ref={logoRef}
      className={cn(
        "inline-flex items-center gap-2 select-none cursor-pointer group",
        layout === "stacked" && "flex-col gap-1",
        className
      )}
      aria-label="Audoclyphia"
      role="img"
    >
      {showIcon && <LogoIcon size={size} />}

      {/* Wordmark */}
      <span
        className={cn(
          "font-serif tracking-tight leading-none",
          sizeMap[size]
        )}
        aria-hidden="true"
      >
        {/* "au" — teal, monospace-ish weight */}
        <span
          className={cn(
            "inline-block transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
            "text-[var(--teal)]",
            "group-hover:translate-y-[-2px] group-hover:brightness-125",
            "motion-reduce:transform-none",
            "font-sans font-semibold tracking-tight"
          )}
          style={{ transitionDelay: "0ms" }}
        >
          au
        </span>

        {/* "doc" — ember gold, slightly larger */}
        <span
          className={cn(
            "inline-block transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
            "text-[var(--ember)]",
            "group-hover:translate-y-[-3px] group-hover:brightness-110",
            "motion-reduce:transform-none",
            "font-serif font-normal"
          )}
          style={{ transitionDelay: "40ms" }}
        >
          doc
        </span>

        {/* "lyphia" — warm cream, italic serif, hieroglyphic feel */}
        <span
          className={cn(
            "inline-block transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
            "text-[var(--papyrus)]",
            "group-hover:translate-y-[-1px] group-hover:text-[var(--foreground)]",
            "motion-reduce:transform-none",
            "font-serif italic"
          )}
          style={{ transitionDelay: "80ms" }}
        >
          lyphia
        </span>
      </span>
    </span>
  );
}

/* ─── Glyph SVG icon ─── */
function LogoIcon({ size }: { size: AnimatedLogoProps["size"] }) {
  const dim = { sm: 20, md: 28, lg: 40, xl: 48 }[size ?? "md"];

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="flex-shrink-0 transition-transform duration-300 group-hover:rotate-3 motion-reduce:transform-none"
    >
      {/* Outer diamond frame — Rosetta stone geometry */}
      <rect
        x="5" y="5" width="22" height="22"
        rx="4"
        stroke="url(#grad-logo)"
        strokeWidth="1.5"
        fill="none"
        opacity="0.7"
      />

      {/* Inner knowledge-graph node */}
      <circle cx="16" cy="16" r="5" fill="url(#grad-logo)" opacity="0.9" />

      {/* Connection edges — cross-repo links */}
      <line x1="16" y1="6" x2="16" y2="11" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <line x1="16" y1="21" x2="16" y2="26" stroke="var(--ember)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <line x1="6" y1="16" x2="11" y2="16" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <line x1="21" y1="16" x2="26" y2="16" stroke="var(--ember)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

      {/* Corner dots — hieroglyphic cartouche marks */}
      <circle cx="5" cy="5" r="1.5" fill="var(--teal)" opacity="0.5" />
      <circle cx="27" cy="5" r="1.5" fill="var(--ember)" opacity="0.5" />
      <circle cx="5" cy="27" r="1.5" fill="var(--ember)" opacity="0.5" />
      <circle cx="27" cy="27" r="1.5" fill="var(--teal)" opacity="0.5" />

      <defs>
        <linearGradient id="grad-logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ABEB4" />
          <stop offset="100%" stopColor="#E8A84C" />
        </linearGradient>
      </defs>
    </svg>
  );
}
