"use client";

import { useWebSocketNotifications } from "@/hooks/use-websocket-notifications";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function LanguageValidationNotificationHost() {
  const { detailModal, dismissDetailModal } = useWebSocketNotifications();
  if (!detailModal) {
    return null;
  }
  const { data } = detailModal;

  return (
    <Dialog open onOpenChange={(open) => !open && dismissDetailModal()}>
      <DialogContent className="sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>Language validation</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            Supported and added: {data.supportedCount} · Skipped: {data.unsupportedCount} · Total:{" "}
            {data.totalRepositories}
          </p>
          {data.unsupportedLanguages.length > 0 && (
            <div>
              <p className="font-medium text-foreground">Unsupported languages seen</p>
              <ul className="list-disc pl-5">
                {data.unsupportedLanguages.map((lang) => (
                  <li key={lang}>{lang}</li>
                ))}
              </ul>
            </div>
          )}
          {data.details && data.details.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              <p className="font-medium text-foreground">Skipped repositories</p>
              {data.details.map((d) => (
                <div key={d.repositoryName} className="rounded-md border border-border/60 p-2">
                  <p className="font-medium text-foreground">{d.repositoryName}</p>
                  {d.languages.length === 0 ? (
                    <p className="text-xs">No language data from GitHub for this repository.</p>
                  ) : (
                    <ul className="mt-1 space-y-0.5 text-xs">
                      {d.languages.map((l) => (
                        <li key={`${d.repositoryName}-${l.name}`}>
                          {l.name}: {l.percentage.toFixed(1)}% ·{" "}
                          {l.supported ? "supported" : "not supported"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="text-xs">
            Need help?{" "}
            <a
              href={data.helpUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-2"
            >
              Supported languages documentation
            </a>
          </p>
          <p className="text-xs">
            If a repository was skipped, trim unsupported files or request a new parser. If every
            repository was skipped, verify the app has access and that GitHub detected languages.
          </p>
        </div>
        <DialogFooter showCloseButton>
          <Button type="button" variant="secondary" onClick={dismissDetailModal}>
            Dismiss
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
