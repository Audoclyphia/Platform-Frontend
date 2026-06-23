"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  /** Additional CSS classes */
  className?: string;
  /** Show system preference option in the cycle (dark → light → system → dark) */
  showSystemOption?: boolean;
  /** Size of the icons in pixels */
  size?: number;
}

export function ThemeToggle({
  className,
  showSystemOption = false,
  size = 16,
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const cycleTheme = () => {
    if (showSystemOption) {
      // Cycle: dark → light → system → dark
      if (theme === "dark") setTheme("light");
      else if (theme === "light") setTheme("system");
      else setTheme("dark");
    } else {
      // Simple toggle: dark ↔ light
      setTheme(resolvedTheme === "dark" ? "light" : "dark");
    }
  };

  const getIcon = () => {
    if (theme === "system") return <Monitor size={size} aria-hidden="true" />;
    if (resolvedTheme === "dark") return <Sun size={size} aria-hidden="true" />;
    return <Moon size={size} aria-hidden="true" />;
  };

  const getLabel = () => {
    if (theme === "system") return "Using system preference";
    return resolvedTheme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode";
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={cn(
        "p-2 text-muted-foreground hover:text-foreground transition-colors",
        "rounded-md hover:bg-muted",
        className
      )}
      aria-label={getLabel()}
      title={showSystemOption ? `Current: ${theme}` : undefined}
    >
      {getIcon()}
    </button>
  );
}
