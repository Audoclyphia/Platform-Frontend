"use client";

import {
  useProjectMembers,
  useUpdateProjectMemberRole,
  useRemoveProjectMember,
  useInviteProjectMember,
} from "@/hooks/use-projects";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2, Clock, Mail } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { InviteMemberDialog } from "./invite-member-dialog";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { getProjectMemberUserId } from "@/lib/project-members";

// A member is pending if the backend returns status "invited"
const isPendingInvite = (member: any) => member.status === "invited";

export function MembersList({
  projectId,
  isOwner,
}: {
  projectId: string;
  isOwner: boolean;
}) {
  const { data: members, isLoading } = useProjectMembers(projectId);
  const { mutate: updateRole } = useUpdateProjectMemberRole(projectId);
  const { mutate: removeMember } = useRemoveProjectMember(projectId);

  const activeMembers = members?.filter((m: any) => !isPendingInvite(m)) ?? [];
  const pendingMembers = members?.filter((m: any) => isPendingInvite(m)) ?? [];

  const handleRemove = (member: Record<string, unknown>, label: string) => {
    const userId = getProjectMemberUserId(member);
    if (!userId) {
      toast.error("Cannot remove member: missing member id from server response");
      return;
    }
    if (!confirm(`Remove "${label}" from this project?`)) return;
    removeMember(userId);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center pb-4 border-b">
          <div className="space-y-1">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between p-4 border rounded-lg"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <Skeleton className="h-8 w-28 rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b">
        <div>
          <h2 className="text-lg font-medium">Project Members</h2>
          <p className="text-sm text-muted-foreground">
            Manage who has access to this project.
          </p>
        </div>
        {isOwner && <InviteMemberDialog projectId={projectId} />}
      </div>

      {/* Active members */}
      {activeMembers.length === 0 && pendingMembers.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-lg">
          <p className="text-muted-foreground">No members found.</p>
        </div>
      ) : (
        <>
          {activeMembers.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Active · {activeMembers.length}
              </h3>
              <div className="divide-y border rounded-lg overflow-hidden">
                {activeMembers.map((member: any) => {
                  const memberUserId = getProjectMemberUserId(member);
                  const initials = (
                    member.display_name || member.email || "?"
                  )
                    .charAt(0)
                    .toUpperCase();
                  return (
                    <div
                      key={memberUserId ?? member.email}
                      className="flex items-center justify-between p-4 bg-card"
                    >
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={member.avatar_url || ""} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {member.display_name || "—"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {isOwner ? (
                          <Select
                            value={member.role}
                            onValueChange={(value) => {
                              if (!value || value === member.role) return;
                              if (!memberUserId) {
                                toast.error("Cannot update role: missing member id from server response");
                                return;
                              }
                              updateRole({ userId: memberUserId, role: value });
                            }}
                          >
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="owner" shown="Owner">Owner</SelectItem>
                              <SelectItem value="member" shown="Member">Member</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className="text-sm capitalize px-2 py-1 bg-secondary rounded-md">
                            {member.role}
                          </span>
                        )}
                        {isOwner && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() =>
                              handleRemove(
                                member,
                                member.display_name || member.email
                              )
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pending invitations */}
          {pendingMembers.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Pending Invitations · {pendingMembers.length}
              </h3>
              <div className="divide-y border border-dashed rounded-lg overflow-hidden">
                {pendingMembers.map((member: any) => {
                  const memberUserId = getProjectMemberUserId(member);
                  return (
                  <div
                    key={memberUserId ?? member.email}
                    className="flex items-center justify-between p-4 bg-card/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-muted-foreground">
                          {member.email}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full border border-amber-500/20 font-medium">
                            Pending Invite
                          </span>
                          {member.expires_at && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              Expires{" "}
                              {formatDistanceToNow(
                                new Date(member.expires_at),
                                { addSuffix: true }
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm capitalize px-2 py-1 bg-secondary rounded-md">
                        {member.role}
                      </span>
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          title="Cancel invitation"
                          onClick={() => handleRemove(member, member.email)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
