import { FormEvent, useCallback, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { FormState, TunnelProfile } from "../types";

type UseProfilesOptions = {
  editing: boolean;
  parseForm: (event: FormEvent<HTMLFormElement>) => {
    id?: string;
    name: string;
    hostname: string;
    localPort: number;
    service: string;
    localUrl: string;
  };
  resetAfterSave: (localPort: number) => void;
  setError: (message: string) => void;
  setMessage: (message: string) => void;
};

export function useProfiles({ editing, parseForm, resetAfterSave, setError, setMessage }: UseProfilesOptions) {
  const [profiles, setProfiles] = useState<TunnelProfile[]>([]);

  const refreshProfiles = useCallback(async () => {
    const items = await invoke<TunnelProfile[]>("list_profiles");
    setProfiles(items);
  }, []);

  const saveProfile = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      const input = parseForm(event);
      const updated = await invoke<TunnelProfile[]>("save_profile", { input });

      setProfiles(updated);
      setMessage(editing ? "Perfil actualizado." : "Perfil agregado.");
      resetAfterSave(input.localPort);
    },
    [editing, parseForm, resetAfterSave, setMessage]
  );

  const removeProfile = useCallback(
    async (profile: TunnelProfile) => {
      try {
        const updated = await invoke<TunnelProfile[]>("delete_profile", { id: profile.id });
        setProfiles(updated);
        setMessage(`${profile.name} eliminado.`);
      } catch (caught) {
        setError(String(caught));
        throw caught;
      }
    },
    [setError, setMessage]
  );

  function replaceProfiles(updated: TunnelProfile[]) {
    setProfiles(updated);
  }

  return {
    profiles,
    refreshProfiles,
    removeProfile,
    replaceProfiles,
    saveProfile
  };
}
