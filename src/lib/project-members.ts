/** Resolve the identifier used in /projects/{id}/members/{userId} routes. */
export function getProjectMemberUserId(member: Record<string, unknown>): string | undefined {
  const user = member.user as { id?: string } | undefined;
  const id =
    member.user_id ??
    member.userId ??
    user?.id ??
    member.invitation_id ??
    member.invitationId;

  return typeof id === "string" && id.length > 0 ? id : undefined;
}
