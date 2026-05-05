"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface MeteorsProps {
  number?: number;
  className?: string;
}

interface Meteor {
  id: number;
  x: string; // start x position (%)
  delay: string;
  duration: string;
  size: number;
  opacity: number;
}

export function Meteors({ number = 20, className }: MeteorsProps) {
  const [meteors, setMeteors] = useState<Meteor[]>([]);

  useEffect(() => {
    const generated: Meteor[] = Array.from({ length: number }, (_, i) => ({
      id: i,
      // Spread across full width, include some starting off-screen right
      x: `${Math.floor(Math.random() * 120 - 10)}%`,
      delay: `${(Math.random() * 4).toFixed(2)}s`,
      duration: `${(Math.random() * 3 + 1.5).toFixed(1)}s`,
      size: Math.floor(Math.random() * 80 + 60), // 60–140px
      opacity: Math.random() * 0.5 + 0.4,
    }));
    setMeteors(generated);
  }, [number]);

  return (
    // Inset a few px from top so first meteor pixel doesn't appear clipped at section boundary
    <div
      className={cn("absolute inset-0 overflow-hidden pointer-events-none", className)}
      aria-hidden="true"
    >
      {meteors.map((m) => (
        <span
          key={m.id}
          className="meteor-streak absolute"
          style={{
            left: m.x,
            top: "-10px",
            width: `${m.size}px`,
            animationDelay: m.delay,
            animationDuration: m.duration,
            opacity: m.opacity,
          }}
        />
      ))}
    </div>
  );
}
