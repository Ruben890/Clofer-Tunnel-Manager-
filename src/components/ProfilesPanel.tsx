import { ProfileCard } from "./ProfileCard";
import type { TunnelProfile } from "../types";

type ProfilesPanelProps = {
  busyId: string | null;
  profiles: TunnelProfile[];
  runningIds: Set<string>;
  onDelete: (profile: TunnelProfile) => void;
  onEdit: (profile: TunnelProfile) => void;
  onStart: (profile: TunnelProfile) => void;
  onStop: (profile: TunnelProfile) => void;
};

export function ProfilesPanel({ busyId, profiles, runningIds, onDelete, onEdit, onStart, onStop }: ProfilesPanelProps) {
  return (
    <section className="profiles">
      <div className="section-heading">
        <p className="eyebrow">Conexiones</p>
        <h2>{profiles.length} perfiles guardados</h2>
      </div>

      <div className="profile-list">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            busy={busyId === profile.id}
            profile={profile}
            running={runningIds.has(profile.id)}
            onDelete={onDelete}
            onEdit={onEdit}
            onStart={onStart}
            onStop={onStop}
          />
        ))}

        {profiles.length === 0 && (
          <div className="empty-state">
            <h3>Sin perfiles todavía</h3>
            <p>Agrega un nombre, el servicio, el hostname de Cloudflare Access y el puerto local que quieres exponer.</p>
          </div>
        )}
      </div>
    </section>
  );
}
