"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────
   ShimmerText — teal→ember shimmer sweep
   ───────────────────────────────────────────── */
interface ShimmerTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  speed?: number; // seconds
}

export function ShimmerText({
  children,
  className,
  as: Tag = "span",
  speed = 3,
}: ShimmerTextProps) {
  return (
    <Tag
      className={cn("inline-block relative font-serif", className)}
      style={{
        background: `linear-gradient(
          105deg,
          transparent 30%,
          var(--teal) 50%,
          var(--ember) 60%,
          transparent 70%
        ), linear-gradient(135deg, var(--foreground) 0%, var(--papyrus) 100%)`,
        backgroundSize: "200% 100%",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        animation: `shimmer-sweep ${speed}s linear infinite`,
      }}
    >
      {children}
    </Tag>
  );
}

/* ─────────────────────────────────────────────
   GlowBadge — pill with soft teal glow
   ───────────────────────────────────────────── */
interface GlowBadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "teal" | "ember";
}

export function GlowBadge({ children, className, variant = "teal" }: GlowBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium",
        "border backdrop-blur-sm",
        variant === "teal"
          ? "text-[var(--teal)] border-[var(--teal)]/25 bg-[var(--teal)]/8"
          : "text-[var(--ember)] border-[var(--ember)]/25 bg-[var(--ember)]/8",
        className
      )}
    >
      {/* Pulse dot */}
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          variant === "teal" ? "bg-[var(--teal)]" : "bg-[var(--ember)]"
        )}
        style={{ animation: "glyph-pulse 2s ease-in-out infinite" }}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}

/* ─────────────────────────────────────────────
   GlitchText — subtle letter-spacing glitch on hover
   Nods to the "ancient hieroglyphic translation" metaphor
   ───────────────────────────────────────────── */
export function GlitchText({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block relative cursor-default",
        "transition-all duration-150",
        "hover:tracking-[0.08em] hover:opacity-90",
        className
      )}
    >
      {children}
    </span>
  );
}

/* ─────────────────────────────────────────────
   FloatingParticles — ambient particle field (CSS only)
   ───────────────────────────────────────────── */
interface Particle {
  id: number;
  top: string;
  left: string;
  size: number;
  delay: number;
  color: string;
  dur: number;
}

export function FloatingParticles({ className, count = 40 }: { className?: string, count?: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: count }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 2 + 1,
      delay: Math.random() * 3,
      color: Math.random() > 0.5 ? "teal" : "ember",
      dur: Math.random() * 4 + 4,
    }));
    setParticles(generated);
  }, [count]);

  return (
    <div
      className={cn("absolute inset-0 pointer-events-none overflow-hidden", className)}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full opacity-60"
          style={{
            top: p.top,
            left: p.left,
            width: p.size * 3,
            height: p.size * 3,
            background: p.color === "teal" ? "var(--teal)" : "var(--ember)",
            animation: `particle-drift ${p.dur}s ease-in-out ${p.delay}s infinite alternate`,
            filter: `blur(${p.size * 0.5}px)`,
          }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   ScanLine — animated horizontal scan line
   Evokes knowledge-graph traversal
   ───────────────────────────────────────────── */
export function ScanLine({ className }: { className?: string }) {
  return (
    <div
      className={cn("absolute inset-0 pointer-events-none overflow-hidden", className)}
      aria-hidden="true"
    >
      <div
        className="absolute left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, var(--teal), var(--ember), transparent)",
          opacity: 0.4,
          animation: "scan-line 6s ease-in-out infinite",
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   TypewriterText — simple reveal animation
   ───────────────────────────────────────────── */
export function RevealText({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <span
      className={cn("inline-block", className)}
      style={{
        animation: `float-up 0.6s ease-out ${delay}s both`,
      }}
    >
      {children}
    </span>
  );
}
