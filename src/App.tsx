import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { ProfileForm } from "./components/ProfileForm";
import { ProfilesPanel } from "./components/ProfilesPanel";
import { StatusBand } from "./components/StatusBand";
import { useCloudflared } from "./hooks/useCloudflared";
import { useProfileForm } from "./hooks/useProfileForm";
import { useProfiles } from "./hooks/useProfiles";
import { useTunnelProcesses } from "./hooks/useTunnelProcesses";
import type { TunnelProfile } from "./types";

export default function App() {
  const [message, setMessage] = useState("Listo para abrir túneles por Cloudflare Access.");
  const [error, setError] = useState("");

  const handleError = useCallback((value: string) => setError(value), []);
  const { cloudflared, openCloudflaredDownload, refreshCloudflared } = useCloudflared(handleError);

  const [profilesSnapshot, setProfilesSnapshot] = useState<TunnelProfile[]>([]);
  const profileForm = useProfileForm(profilesSnapshot);

  const profilesState = useProfiles({
    editing: profileForm.editing,
    parseForm: profileForm.parseForm,
    resetAfterSave: profileForm.resetAfterSave,
    setError,
    setMessage
  });

  const tunnelProcesses = useTunnelProcesses({
    profiles: profilesState.profiles,
    refreshCloudflared,
    setError,
    setMessage
  });

  useEffect(() => {
    setProfilesSnapshot(profilesState.profiles);
  }, [profilesState.profiles]);

  useEffect(() => {
    async function loadInitialData() {
      try {
        setError("");
        await Promise.all([
          profilesState.refreshProfiles(),
          tunnelProcesses.refreshStatuses(),
          refreshCloudflared()
        ]);
      } catch (caught) {
        setError(String(caught));
      }
    }

    loadInitialData();
  }, [profilesState.refreshProfiles, refreshCloudflared, tunnelProcesses.refreshStatuses]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    tunnelProcesses.setBusyId(null);
    setError("");
    try {
      await profilesState.saveProfile(event);
    } catch (caught) {
      setError(String(caught));
    }
  }

  async function removeProfile(profile: TunnelProfile) {
    tunnelProcesses.setBusyId(profile.id);
    setError("");

    try {
      await profilesState.removeProfile(profile);
      await tunnelProcesses.refreshStatuses();
    } catch {
      // The hook already published the error message.
    } finally {
      tunnelProcesses.setBusyId(null);
    }
  }

  function editProfile(profile: TunnelProfile) {
    profileForm.editProfile(profile);
    setMessage(`Editando ${profile.name}.`);
    setError("");
  }

  return (
    <main className="app-shell">
      <AppHeader
        hasProfiles={profilesState.profiles.length > 0}
        runningCount={tunnelProcesses.runningCount}
        globalBusy={tunnelProcesses.globalBusy}
        onStartAll={tunnelProcesses.startAll}
        onStopAll={tunnelProcesses.stopAll}
      />

      <StatusBand
        cloudflared={cloudflared}
        error={error}
        message={message}
        runningCount={tunnelProcesses.runningCount}
        onOpenDownload={openCloudflaredDownload}
      />

      <div className="workspace">
        <ProfileForm
          form={profileForm.form}
          globalBusy={tunnelProcesses.globalBusy}
          onClear={profileForm.clearForm}
          onSave={saveProfile}
          onUpdateField={profileForm.updateField}
        />

        <ProfilesPanel
          busyId={tunnelProcesses.busyId}
          profiles={profilesState.profiles}
          runningIds={tunnelProcesses.runningIds}
          onDelete={removeProfile}
          onEdit={editProfile}
          onStart={tunnelProcesses.startTunnel}
          onStop={tunnelProcesses.stopTunnel}
        />
      </div>
    </main>
  );
}
