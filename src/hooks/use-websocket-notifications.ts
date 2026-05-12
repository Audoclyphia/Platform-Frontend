"use client";

import { useSession } from "next-auth/react";
import { useGitHubInstallations } from "@/hooks/use-github";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LanguageValidationNotification } from "@/types/language-validation";
import { toast } from "sonner";

function getWsBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_PLATFORM_WS_URL?.replace(/\/$/, "");
  if (configured) {
    return configured;
  }
  if (typeof window === "undefined") {
    return "";
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.hostname}:3000`;
}

export interface UseWebSocketNotificationsResult {
  isConnected: boolean;
  lastNotification: LanguageValidationNotification | null;
  detailModal: LanguageValidationNotification | null;
  dismissDetailModal: () => void;
  subscribe: (installationId: number) => void;
  unsubscribe: () => void;
}

export function useWebSocketNotifications(): UseWebSocketNotificationsResult {
  const { data: session, status } = useSession();
  const { data: installations } = useGitHubInstallations(false);
  const [isConnected, setIsConnected] = useState(false);
  const [lastNotification, setLastNotification] = useState<LanguageValidationNotification | null>(
    null
  );
  const [detailModal, setDetailModal] = useState<LanguageValidationNotification | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const accessToken = session?.accessToken;

  const installationKey = useMemo(
    () =>
      [...(installations ?? []).map((i) => i.installationId)].sort((a, b) => a - b).join(","),
    [installations]
  );

  const showToast = useCallback((n: LanguageValidationNotification) => {
    const { data } = n;
    const lines = [
      `Repositories processed: ${data.totalRepositories}`,
      `Added: ${data.supportedCount}`,
      `Skipped (languages): ${data.unsupportedCount}`,
    ];
    if (data.unsupportedRepositoryNames.length > 0) {
      lines.push(`Skipped: ${data.unsupportedRepositoryNames.slice(0, 5).join(", ")}${data.unsupportedRepositoryNames.length > 5 ? "…" : ""}`);
    }
    const noLangDetected =
      data.unsupportedCount > 0 &&
      data.details?.every(
        (d) => !d.languages.length || d.languages.every((l) => l.percentage === 0)
      );
    if (noLangDetected) {
      lines.push("Some repositories had no detectable languages from GitHub.");
    }
    toast.message("Repository language check", {
      description: lines.join("\n"),
      duration: 12_000,
      action: {
        label: "Details",
        onClick: () => {
          setDetailModal(n);
        },
      },
    });
  }, []);

  useEffect(() => {
    const installationIds = installationKey
      ? installationKey.split(",").map((s) => Number.parseInt(s, 10)).filter(Number.isFinite)
      : [];

    if (status !== "authenticated" || !accessToken || installationIds.length === 0) {
      return undefined;
    }

    const base = getWsBaseUrl();
    if (!base) {
      return undefined;
    }

    const wsUrl = `${base}/ws/notifications`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      for (const id of installationIds) {
        ws.send(
          JSON.stringify({
            action: "subscribe",
            installationId: String(id),
            token: accessToken,
          })
        );
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      wsRef.current = null;
    };

    ws.onerror = () => {
      setIsConnected(false);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as {
          event?: string;
          data?: LanguageValidationNotification;
        };
        if (msg.event === "language_validation" && msg.data?.type === "language_validation") {
          setLastNotification(msg.data);
          showToast(msg.data);
        }
      } catch {
        /* ignore */
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [status, accessToken, installationKey, showToast]);

  const subscribe = useCallback(
    (installationId: number) => {
      const ws = wsRef.current;
      const token = accessToken;
      if (!ws || ws.readyState !== WebSocket.OPEN || !token) {
        return;
      }
      ws.send(
        JSON.stringify({
          action: "subscribe",
          installationId: String(installationId),
          token,
        })
      );
    },
    [accessToken]
  );

  const unsubscribe = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setIsConnected(false);
  }, []);

  const dismissDetailModal = useCallback(() => {
    setDetailModal(null);
  }, []);

  return {
    isConnected,
    lastNotification,
    detailModal,
    dismissDetailModal,
    subscribe,
    unsubscribe,
  };
}
