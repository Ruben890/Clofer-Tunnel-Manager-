import { useCallback, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { TunnelProfile, TunnelStatus } from "../types";

function normalizeStatuses(statuses: TunnelStatus[]) {
  return new Set(statuses.filter((status) => status.running).map((status) => status.id));
}

type UseTunnelProcessesOptions = {
  profiles: TunnelProfile[];
  refreshCloudflared: () => Promise<void>;
  setError: (message: string) => void;
  setMessage: (message: string) => void;
};

export function useTunnelProcesses({ profiles, refreshCloudflared, setError, setMessage }: UseTunnelProcessesOptions) {
  const [runningIds, setRunningIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [globalBusy, setGlobalBusy] = useState(false);

  const refreshStatuses = useCallback(async () => {
    const statuses = await invoke<TunnelStatus[]>("list_statuses");
    setRunningIds(normalizeStatuses(statuses));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      refreshStatuses().catch((caught) => setError(String(caught)));
    }, 2500);

    return () => window.clearInterval(timer);
  }, [refreshStatuses, setError]);

  const startTunnel = useCallback(
    async (profile: TunnelProfile) => {
      setBusyId(profile.id);
      setError("");

      try {
        await invoke("start_tunnel", { profile });
        await refreshStatuses();
        await refreshCloudflared();
        setMessage(`Túnel ${profile.service.toUpperCase()} abierto: localhost:${profile.localPort}`);
      } catch (caught) {
        await refreshCloudflared().catch(() => undefined);
        setError(String(caught));
      } finally {
        setBusyId(null);
      }
    },
    [refreshCloudflared, refreshStatuses, setError, setMessage]
  );

  const stopTunnel = useCallback(
    async (profile: TunnelProfile) => {
      setBusyId(profile.id);
      setError("");

      try {
        await invoke("stop_tunnel", { id: profile.id });
        await refreshStatuses();
        setMessage(`Túnel detenido: ${profile.name}.`);
      } catch (caught) {
        setError(String(caught));
      } finally {
        setBusyId(null);
      }
    },
    [refreshStatuses, setError, setMessage]
  );

  const startAll = useCallback(async () => {
    setGlobalBusy(true);
    setError("");

    try {
      await invoke("start_all_tunnels", { profiles });
      await refreshStatuses();
      await refreshCloudflared();
      setMessage("Todos los túneles disponibles fueron iniciados.");
    } catch (caught) {
      await refreshStatuses();
      await refreshCloudflared().catch(() => undefined);
      setError(String(caught));
    } finally {
      setGlobalBusy(false);
    }
  }, [profiles, refreshCloudflared, refreshStatuses, setError, setMessage]);

  const stopAll = useCallback(async () => {
    setGlobalBusy(true);
    setError("");

    try {
      await invoke("stop_all_tunnels");
      await refreshStatuses();
      setMessage("Todos los túneles fueron detenidos.");
    } catch (caught) {
      setError(String(caught));
    } finally {
      setGlobalBusy(false);
    }
  }, [refreshStatuses, setError, setMessage]);

  return {
    busyId,
    globalBusy,
    refreshStatuses,
    runningCount: runningIds.size,
    runningIds,
    setBusyId,
    startAll,
    startTunnel,
    stopAll,
    stopTunnel
  };
}
