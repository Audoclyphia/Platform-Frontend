"use client";

import * as React from "react";

type Theme = "dark" | "light" | "system";
type ResolvedTheme = "dark" | "light";

interface ThemeContextType {
  /** The user's selected theme preference */
  theme: Theme;
  /** The resolved theme (always "dark" or "light") */
  resolvedTheme: ResolvedTheme;
  /** Update the theme preference */
  setTheme: (theme: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "theme";

// Theme colors for meta tag
const THEME_COLORS = {
  dark: "#1A1817",
  light: "#FAF7F2",
} as const;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>("dark");
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>("dark");

  /**
   * Resolve system preference to actual theme
   */
  const resolveSystemTheme = React.useCallback((): ResolvedTheme => {
    if (typeof window === "undefined") return "dark";
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }, []);

  /**
   * Apply theme to document - updates classes, color-scheme, and meta theme-color
   */
  const applyTheme = React.useCallback((resolved: ResolvedTheme) => {
    const root = document.documentElement;

    // Remove existing theme classes
    root.classList.remove("dark", "light");

    // Add new theme class
    root.classList.add(resolved);

    // Update color-scheme CSS property for native browser elements
    root.style.colorScheme = resolved;

    // Update meta theme-color for browser chrome styling
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", THEME_COLORS[resolved]);
    }

    // Update data attribute for observability and debugging
    root.setAttribute("data-theme", resolved);
  }, []);

  /**
   * Initialize theme on mount - read from localStorage, apply before first paint
   */
  React.useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY) as Theme | null;
      const initialTheme = savedTheme || "dark";

      let resolved: ResolvedTheme;
      if (initialTheme === "system") {
        resolved = resolveSystemTheme();
      } else {
        resolved = initialTheme;
      }

      setThemeState(initialTheme);
      setResolvedTheme(resolved);
      applyTheme(resolved);
    } catch (error) {
      // Handle localStorage unavailable (private browsing, storage full, etc.)
      console.warn("Unable to read theme preference:", error);
      setThemeState("dark");
      setResolvedTheme("dark");
      applyTheme("dark");
    }
  }, [applyTheme, resolveSystemTheme]);

  /**
   * Listen for system preference changes when theme is set to "system"
   */
  React.useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");

    const handler = (e: MediaQueryListEvent) => {
      const resolved = e.matches ? "light" : "dark";
      setResolvedTheme(resolved);
      applyTheme(resolved);
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [theme, applyTheme]);

  /**
   * Update theme preference and persist to localStorage
   */
  const setTheme = React.useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);

      // Persist to localStorage with error handling
      try {
        localStorage.setItem(STORAGE_KEY, newTheme);
      } catch (error) {
        console.warn("Unable to save theme preference:", error);
      }

      // Resolve the actual theme to apply
      let resolved: ResolvedTheme;
      if (newTheme === "system") {
        resolved = window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark";
      } else {
        resolved = newTheme;
      }

      setResolvedTheme(resolved);
      applyTheme(resolved);
    },
    [applyTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to access theme context from any component within ThemeProvider
 */
export const useTheme = (): ThemeContextType => {
  const context = React.useContext(ThemeContext);
  if (context === undefined) {
    // Return default values if used outside provider (shouldn't happen in proper setup)
    return {
      theme: "dark" as Theme,
      resolvedTheme: "dark" as ResolvedTheme,
      setTheme: () => {
        console.warn("useTheme called outside of ThemeProvider");
      },
    };
  }
  return context;
};
