"use client";

import { useVerifyInvitation, useAcceptInvitation } from "@/hooks/use-projects";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useEffect, use } from "react";

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const unwrappedParams = use(params);
  const token = unwrappedParams.token;
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const { data: invitation, isLoading: isVerifying, error: verifyError } = useVerifyInvitation(token);
  const { mutate: acceptInvite, isPending: isAccepting } = useAcceptInvitation();

  const handleAccept = () => {
    acceptInvite(token, {
      onSuccess: (data) => {
        toast.success("Successfully joined the project!");
        router.push(`/projects/${data.project_id || data.projectId}`);
      },
      onError: (err: any) => {
        toast.error(err?.message || "Failed to accept invitation");
      }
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
            <Button asChild className="w-full">
              <Link href="/projects">Go to Projects</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const isMatchingEmail = session?.user?.email?.toLowerCase() === invitation.email.toLowerCase();

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-serif">Project Invitation</CardTitle>
          <CardDescription className="mt-2">
            You have been invited to join <strong>{invitation.project.name}</strong> as a <strong>{invitation.role}</strong>.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 text-sm text-center">
            Invitation sent to: <span className="font-medium">{invitation.email}</span>
          </div>

          {!session ? (
            <div className="rounded-md border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-600">
              You need to sign in or create an account with <strong>{invitation.email}</strong> to accept this invitation.
            </div>
          ) : !isMatchingEmail ? (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
              You are signed in as <strong>{session.user.email}</strong>, which does not match the invitation email. 
              Please sign out and sign in with the correct account.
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
              {isAccepting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Accept Invitation
            </Button>
          ) : (
            <Button asChild className="w-full">
              <Link href={`/login?callbackUrl=/invite/${token}`}>
                Sign In to Accept
              </Link>
            </Button>
          )}
          
          <Button variant="ghost" asChild className="w-full">
            <Link href="/">Decline & Return Home</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
