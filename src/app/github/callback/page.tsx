"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { FullScreenLoader } from "@/components/ui/full-screen-loader";
import { apiFetch } from "@/lib/api-client";
import { toast } from "sonner";

function GitHubCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"processing" | "success" | "error">("processing");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const installationId = searchParams.get("installation_id");
    const setupAction = searchParams.get("setup_action");

    if (!installationId) {
      setStatus("error");
      setErrorMsg("No installation ID provided.");
      return;
    }

    const linkInstallation = async () => {
      try {
        await apiFetch(`/github/installations`, {
          method: "POST",
          body: JSON.stringify({ installationId: parseInt(installationId, 10) }),
        });
        
        setStatus("success");
        
        // If opened as a popup by our app, close it
        if (window.opener) {
          window.close();
        } else {
          // If navigated directly, redirect to onboarding
          router.push("/onboarding");
        }
      } catch (error) {
        console.error("Failed to link installation:", error);
        setStatus("error");
        setErrorMsg("Failed to link your GitHub account. Please try again.");
        toast.error("GitHub Connection Failed");
      }
    };

    if (setupAction === "install" || setupAction === "update") {
      linkInstallation();
    } else {
      // Just installationId present (maybe a redirect without action)
      linkInstallation();
    }
  }, [searchParams, router]);

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="p-6 max-w-sm w-full bg-card border border-border rounded-xl shadow-lg text-center space-y-4">
          <h2 className="text-xl font-serif text-red-500">Connection Failed</h2>
          <p className="text-sm text-muted-foreground">{errorMsg}</p>
          <button 
            onClick={() => window.opener ? window.close() : router.push("/onboarding")}
            className="w-full bg-muted text-foreground px-4 py-2 rounded hover:bg-muted/80 transition"
          >
            {window.opener ? "Close Window" : "Return to Onboarding"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <FullScreenLoader 
      message="Connecting to GitHub..." 
      description="We are linking your repositories. This will only take a moment." 
    />
  );
}

export default function GitHubCallbackPage() {
  return (
    <Suspense fallback={<FullScreenLoader message="Loading..." />}>
      <GitHubCallbackContent />
    </Suspense>
  );
}
