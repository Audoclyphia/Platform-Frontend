"use client";

import { useVerifyInvitation, useAcceptInvitation } from "@/hooks/use-projects";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { use } from "react";

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const unwrappedParams = use(params);
  const token = unwrappedParams.token;
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const {
    data: invitation,
    isLoading: isVerifying,
    error: verifyError,
  } = useVerifyInvitation(token);
  const { mutate: acceptInvite, isPending: isAccepting } = useAcceptInvitation();

  const handleAccept = () => {
    acceptInvite(token, {
      onSuccess: (data) => {
        toast.success("Successfully joined the project!");
        router.push(`/projects/${data.project_id || data.projectId}`);
      },
      onError: (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Failed to accept invitation";
        toast.error(message);
      },
    });
  };

  if (sessionStatus === "loading" || isVerifying) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (verifyError || !invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Invalid Invitation</CardTitle>
            <CardDescription>
              This invitation link is invalid or has expired.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Link
              href="/projects"
              className={cn(buttonVariants({ variant: "default" }), "w-full justify-center")}
            >
              Go to Projects
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const sessionEmail = session?.user?.email?.toLowerCase();
  const inviteEmail = invitation.email.toLowerCase();
  const isMatchingEmail = !!sessionEmail && sessionEmail === inviteEmail;

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-serif">Project Invitation</CardTitle>
          <CardDescription className="mt-2">
            You have been invited to join{" "}
            <strong>{invitation.project.name}</strong> as a{" "}
            <strong>{invitation.role}</strong>.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 text-sm text-center">
            Invitation sent to:{" "}
            <span className="font-medium">{invitation.email}</span>
          </div>

          {!session ? (
            <div className="rounded-md border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-600">
              You need to sign in or create an account with{" "}
              <strong>{invitation.email}</strong> to accept this invitation.
            </div>
          ) : !isMatchingEmail ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
              You are signed in as{" "}
              <strong>{session.user?.email ?? "unknown"}</strong>, which does
              not match the invitation email. Please sign out and sign in with
              the correct account.
            </div>
          ) : null}
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          {session && isMatchingEmail ? (
            <Button
              className="w-full"
              onClick={handleAccept}
              disabled={isAccepting}
            >
              {isAccepting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Accept Invitation
            </Button>
          ) : (
            <Link
              href={`/login?callbackUrl=/invite/${token}`}
              className={cn(buttonVariants({ variant: "default" }), "w-full justify-center")}
            >
              Sign In to Accept
            </Link>
          )}

          <Link
            href="/"
            className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-center")}
          >
            Decline &amp; Return Home
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
