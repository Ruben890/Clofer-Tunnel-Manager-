import { useCallback, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { CloudflaredInfo } from "../types";

export function useCloudflared(onError: (message: string) => void) {
  const [cloudflared, setCloudflared] = useState<CloudflaredInfo | null>(null);

  const refreshCloudflared = useCallback(async () => {
    const info = await invoke<CloudflaredInfo>("cloudflared_info");
    setCloudflared(info);
  }, []);

  const openCloudflaredDownload = useCallback(async () => {
    try {
      await invoke("open_cloudflared_download");
    } catch (caught) {
      onError(String(caught));
    }
  }, [onError]);

  return {
    cloudflared,
    openCloudflaredDownload,
    refreshCloudflared
  };
}
