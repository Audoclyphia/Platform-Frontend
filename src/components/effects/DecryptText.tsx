"use client";

import { useEffect, useState, useRef } from "react";

interface DecryptTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  className?: string;
  characters?: string;
  animateOn?: "view" | "hover" | "mount";
}

export function DecryptText({
  text,
  speed = 30,
  maxIterations = 10,
  className = "",
  characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%*",
  animateOn = "view",
}: DecryptTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const [isAnimating, setIsAnimating] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  
  const startAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    let iteration = 0;
    
    const interval = setInterval(() => {
      setDisplayText((prev) =>
        text
          .split("")
          .map((letter, index) => {
            if (index < Math.floor(iteration)) {
              return text[index];
            }
            if (text[index] === " ") return " ";
            return characters[Math.floor(Math.random() * characters.length)];
          })
          .join("")
      );
      
      if (iteration >= text.length) {
        clearInterval(interval);
        setIsAnimating(false);
        setDisplayText(text);
      }
      
      iteration += text.length / maxIterations;
    }, speed);
  };

  useEffect(() => {
    if (animateOn === "mount") {
      startAnimation();
    }
  }, [animateOn, text]);

  useEffect(() => {
    if (animateOn === "view" && ref.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            startAnimation();
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(ref.current);
      return () => observer.disconnect();
    }
  }, [animateOn]);

  return (
    <span
      ref={ref}
      className={className}
      onMouseEnter={animateOn === "hover" ? startAnimation : undefined}
    >
      {displayText}
    </span>
  );
}
