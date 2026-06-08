"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps {
  className?: string;
  /** Color stops — defaults to brand teal + ember */
  colors?: string[];
  /** Animation speed multiplier */
  speed?: number;
  children?: React.ReactNode;
}

/**
 * AuroraBackground — Mesh-gradient aurora effect
 * Inspired by ReactBits Aurora, implemented natively with CSS + canvas-free approach.
 * Uses animated radial gradients on a canvas-like div for zero-dependency performance.
 */
export function AuroraBackground({
  className,
  colors = ["#0ABEB4", "#E8A84C", "#8B6CFF", "#0ABEB4"],
  speed = 1,
  children,
}: AuroraBackgroundProps) {
  return (
    <div className={cn("relative", className)}>
      {/* Aurora orbs — fixed layer */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-background" aria-hidden="true">
        {/* Orb 1 — teal, top-left */}
        <div
          className="absolute w-[80vw] h-[80vw] rounded-full opacity-[0.25]"
          style={{
            background: `radial-gradient(circle, ${colors[0]} 0%, transparent 70%)`,
            top: "-20%",
            left: "-10%",
            willChange: "transform",
          }}
        />
        {/* Orb 2 — ember, bottom-right */}
        <div
          className="absolute w-[70vw] h-[70vw] rounded-full opacity-[0.20]"
          style={{
            background: `radial-gradient(circle, ${colors[1]} 0%, transparent 70%)`,
            bottom: "-10%",
            right: "-5%",
            willChange: "transform",
          }}
        />
        {/* Orb 3 — purple hint, center-right */}
        <div
          className="absolute w-[50vw] h-[50vw] rounded-full opacity-[0.12]"
          style={{
            background: `radial-gradient(circle, ${colors[2]} 0%, transparent 70%)`,
            top: "30%",
            right: "-10%",
            willChange: "transform",
          }}
        />
        

      </div>

      {children}
    </div>
  );
}

/**
 * GridBackground — Subtle perspective grid for hero sections
 */
export function GridBackground({ className }: { className?: string }) {
  return (
    <div
      className={cn("absolute inset-0 pointer-events-none [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)]", className)}
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid-pattern"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="var(--papyrus)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
      </svg>
    </div>
  );
}
