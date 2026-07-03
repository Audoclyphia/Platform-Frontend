"use client";

import { useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  /** Show the icon image alongside the wordmark */
  showIcon?: boolean;
  /** Show the text wordmark */
  showText?: boolean;
  /** Horizontal layout (icon left, text right) vs stacked */
  layout?: "horizontal" | "stacked";
}

const sizeMap = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
  xl: "text-5xl",
};

export function BrandLogo({
  size = "md",
  className,
  showIcon = true,
  showText = true,
  layout = "horizontal",
}: BrandLogoProps) {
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
      {showIcon && <LogoImage size={size} />}

      {showText && (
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
      )}
    </span>
  );
}

function LogoImage({ size }: { size: BrandLogoProps["size"] }) {
  const dim = { sm: 36, md: 52, lg: 80, xl: 112 }[size ?? "md"];

  return (
    <div 
      className="relative flex-shrink-0 transition-transform duration-300 group-hover:rotate-3 motion-reduce:transform-none"
      style={{ width: dim, height: dim }}
    >
      <Image
        src="/brand/final_logo_v2.png"
        alt="Audoclyphia Logo"
        fill
        className="object-contain"
        priority
        sizes={`${dim}px`}
      />
    </div>
  );
}
