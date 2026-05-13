"use client";

import { useUIStore } from "@/stores/ui-store";
import { FullScreenLoader } from "./full-screen-loader";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function GlobalLoaderHost() {
  const { isGlobalLoading, globalLoadingMessage, hideGlobalLoader } = useUIStore();
  const pathname = usePathname();

  // Hide loader automatically when the route changes
  useEffect(() => {
    if (isGlobalLoading) {
      hideGlobalLoader();
    }
  }, [pathname, hideGlobalLoader]);

  if (!isGlobalLoading) return null;

  return <FullScreenLoader message={globalLoadingMessage} />;
}
