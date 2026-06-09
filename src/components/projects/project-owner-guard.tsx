"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useIsProjectOwner } from "@/hooks/use-members";

interface ProjectOwnerGuardProps {
  projectId: string;
  children: React.ReactNode;
  fallbackHref?: string;
}

export function ProjectOwnerGuard({
  projectId,
  children,
  fallbackHref,
}: ProjectOwnerGuardProps) {
  const router = useRouter();
  const { isOwner, isLoading } = useIsProjectOwner(projectId);
  const redirectTo = fallbackHref ?? `/projects/${projectId}`;

  useEffect(() => {
    if (!isLoading && !isOwner) {
      router.replace(redirectTo);
    }
  }, [isLoading, isOwner, router, redirectTo]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--teal)]" />
      </div>
    );
  }

  if (!isOwner) {
    return null;
  }

  return <>{children}</>;
}
