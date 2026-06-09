"use client";

import { MembersList } from "@/components/projects/members-list";
import { useIsProjectOwner } from "@/hooks/use-members";
import { use } from "react";

export default function ProjectMembersPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const unwrappedParams = use(params);
  const projectId = unwrappedParams.projectId;
  const { isOwner } = useIsProjectOwner(projectId);

  return (
    <div className="space-y-6 pt-4 max-w-4xl">
      <MembersList projectId={projectId} isOwner={isOwner} />
    </div>
  );
}
