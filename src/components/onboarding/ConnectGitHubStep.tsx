"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useGitHubInstallations } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Github } from "@/components/ui/social-icons";
import { Loader2, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GitHubInstallation } from "@/types";
import { apiFetch } from "@/lib/api-client";

interface ConnectGitHubStepProps {
  onInstallationFound: (installation: GitHubInstallation) => void;
}

export function ConnectGitHubStep({ onInstallationFound }: ConnectGitHubStepProps) {
  const [isPolling, setIsPolling] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const searchParams = useSearchParams();

  const {
    data: installations,
    isLoading,
    refetch,
    isFetching,
  } = useGitHubInstallations(false);

  const activeInstallations = installations?.filter((i) => !i.suspendedAt) ?? [];

  // Handle GitHub redirect back to the app with installation_id
  useEffect(() => {
    const installationId = searchParams.get("installation_id");
    const setupAction = searchParams.get("setup_action");

    if (installationId && setupAction === "install" && !isLinking) {
      setIsLinking(true);
      const linkInstallation = async () => {
        try {
          // This endpoint will connect the installation to the user in the backend
          await apiFetch(`/github/installations`, {
            method: "POST",
            body: JSON.stringify({ installationId: parseInt(installationId, 10),  }),
          });
        } catch (error) {
          console.error("Failed to link installation:", error);
        } finally {
          // Close the popup window after the process
          window.close();
        }
      };

      linkInstallation();
    }
  }, [searchParams, isLinking]);

  useEffect(() => {
    if (!isPolling) return;

    const intervalId = setInterval(() => {
      refetch();
      if (popupRef.current?.closed) {
        setIsPolling(false);
        clearInterval(intervalId);
      }
    }, 2000);

    return () => clearInterval(intervalId);
  }, [isPolling, refetch]);

  // When installation found, we can close the popup if it's still open
  useEffect(() => {
    if (activeInstallations.length > 0) {
      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.close();
      }
      setIsPolling(false);
    }
  }, [activeInstallations.length]);

  const handleInstallClick = () => {
    const url = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "audoclyphia"}/installations/new`;
    const width = 800;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      url,
      "github-installation",
      `width=${width},height=${height},left=${left},top=${top},toolbar=0,scrollbars=1,status=1,resizable=1,location=1,menuBar=0`
    );

    if (popup) {
      popupRef.current = popup;
      setIsPolling(true);
    }
  };

  // Auto-advance when installation found
  if (activeInstallations.length > 0) {
    return (
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[var(--teal)]/10 border border-[var(--teal)]/30 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-[var(--teal)]" />
        </div>
        <div>
          <h2 className="font-serif text-2xl text-foreground mb-2">
            GitHub Connected
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            We found{" "}
            <strong className="text-foreground">
              {activeInstallations.length}
            </strong>{" "}
            active installation
            {activeInstallations.length !== 1 ? "s" : ""}.
          </p>
        </div>

        <div className="w-full max-w-sm space-y-2">
          {activeInstallations.map((inst) => (
            <div
              key={inst.id}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg",
                "border border-[var(--teal)]/20 bg-[var(--teal)]/5"
              )}
            >
              <Github className="w-4 h-4 text-[var(--teal)] flex-shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">
                  {inst.accountLogin}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {inst.accountType.toLowerCase()}
                </p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[var(--teal)] ml-auto flex-shrink-0" />
            </div>
          ))}
        </div>

        <Button
          onClick={() => onInstallationFound(activeInstallations[0])}
          className="bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] font-medium px-8"
          id="btn-onboarding-continue-step1"
        >
          Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      {/* Icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center shadow-[var(--shadow-card)]">
          <Github className="w-10 h-10 text-foreground" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--ember)] flex items-center justify-center">
          <ExternalLink className="w-3 h-3 text-[var(--accent-foreground)]" />
        </div>
      </div>

      {/* Copy */}
      <div className="space-y-3">
        <h2 className="font-serif text-2xl text-foreground">
          Install the GitHub App
        </h2>
        <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
          Audoclyphia needs access to your repositories to detect languages and
          generate documentation automatically on every push.
        </p>
      </div>

      {/* What we access */}
      <div className="w-full max-w-sm rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-left space-y-2">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
          We request access to
        </p>
        {[
          "Read repository metadata and file contents",
          "Receive push webhook events",
          "Create pull requests for documentation",
        ].map((item) => (
          <div key={item} className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--teal)] mt-0.5 flex-shrink-0" />
            <span className="text-xs text-muted-foreground">{item}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3 w-full max-w-sm">
        <Button
          onClick={handleInstallClick}
          className="w-full bg-[var(--teal)] hover:bg-[var(--teal)]/90 text-[var(--primary-foreground)] font-medium"
          id="btn-install-github-app"
          disabled={isPolling}
        >
          {isPolling ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Github className="w-4 h-4 mr-2" />
          )}
          {isPolling ? "Waiting for installation..." : "Install GitHub App"}
        </Button>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          id="btn-check-installation"
        >
          {isFetching ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          Already installed? Check again
        </button>
      </div>
    </div>
  );
}
