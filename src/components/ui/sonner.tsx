"use client";

import { Toaster as Sonner, ToasterProps } from "sonner";
import { useTheme } from "@/components/providers/ThemeProvider";

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme}
      className="toaster group"
      {...props}
    />
  );
};

export { Toaster };
