"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

interface MagneticProps {
  children: React.ReactNode;
  actionArea?: "parent" | "global";
  range?: number;
  className?: string;
}

export function Magnetic({ children, range = 20, actionArea = "parent", className = "" }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);

    // Calculate distance from center
    const distance = Math.sqrt(middleX * middleX + middleY * middleY);
    const actionRange = actionArea === "global" ? window.innerWidth : width;

    if (distance < actionRange) {
      // Scale movement by range
      setPosition({ x: middleX * (range / 100), y: middleY * (range / 100) });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  useEffect(() => {
    const element = actionArea === "global" ? window : ref.current?.parentElement;
    if (element) {
      // @ts-ignore
      element.addEventListener("mousemove", handleMouse);
      // @ts-ignore
      element.addEventListener("mouseleave", reset);
      return () => {
        // @ts-ignore
        element.removeEventListener("mousemove", handleMouse);
        // @ts-ignore
        element.removeEventListener("mouseleave", reset);
      };
    }
  }, [actionArea]);

  return (
    <motion.div
      ref={ref}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
