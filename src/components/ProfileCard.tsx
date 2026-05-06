import type { TunnelProfile } from "../types";

type ProfileCardProps = {
  busy: boolean;
  profile: TunnelProfile;
  running: boolean;
  onDelete: (profile: TunnelProfile) => void;
  onEdit: (profile: TunnelProfile) => void;
  onStart: (profile: TunnelProfile) => void;
  onStop: (profile: TunnelProfile) => void;
};

export function ProfileCard({ busy, profile, running, onDelete, onEdit, onStart, onStop }: ProfileCardProps) {
  return (
    <article className="profile-card">
      <div className="profile-main">
        <div className={`dot ${running ? "online" : ""}`} />
        <div>
          <h3>{profile.name}</h3>
          <p>{profile.hostname}</p>
        </div>
      </div>

      <div className="service-pill" title={profile.localUrl || undefined}>
        {profile.service.toUpperCase()}
      </div>

      <div className="port-box">
        <span>localhost</span>
        <strong>{profile.localPort}</strong>
      </div>

      <div className="card-actions">
        {running ? (
          <button type="button" className="danger" disabled={busy} onClick={() => onStop(profile)}>
            Detener
          </button>
        ) : (
          <button type="button" disabled={busy} onClick={() => onStart(profile)}>
            Iniciar
          </button>
        )}
        <button type="button" className="secondary" disabled={busy} onClick={() => onEdit(profile)}>
          Editar
        </button>
        <button type="button" className="ghost danger-text" disabled={busy} onClick={() => onDelete(profile)}>
          Borrar
        </button>
      </div>
    </article>
  );
}
