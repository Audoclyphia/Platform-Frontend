"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollVelocityProps {
  texts: string[];
  velocity?: number;
  className?: string;
  numCopies?: number; // kept for API compatibility
}

export function ScrollVelocity({ texts, velocity = 80, className }: ScrollVelocityProps) {
  return (
    <div className="flex flex-col gap-1 py-4 select-none overflow-hidden">
      {texts.map((text, index) => {
        const isEven = index % 2 === 0;
        // Convert velocity prop into a CSS duration (higher velocity = lower duration)
        const duration = 1000 / Math.abs(velocity); 
        
        return (
          <div key={index} className="flex whitespace-nowrap overflow-hidden">
            <motion.div
              className="flex whitespace-nowrap"
              animate={{
                x: isEven ? ["0%", "-50%"] : ["-50%", "0%"],
              }}
              transition={{
                repeat: Infinity,
                ease: "linear",
                duration: duration,
              }}
              style={{ z: 0, willChange: "transform" }}
            >
              {/* 4 copies guarantee that a -50% translation looks like a perfect infinite loop */}
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className={cn("inline-block px-4", className)}>
                  {text}&nbsp;
                </span>
              ))}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
