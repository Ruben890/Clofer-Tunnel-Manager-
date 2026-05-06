import { cloudflaredDownloadUrl } from "../constants/palette";
import type { CloudflaredInfo } from "../types";

type StatusBandProps = {
  cloudflared: CloudflaredInfo | null;
  error: string;
  message: string;
  runningCount: number;
  onOpenDownload: () => void;
};

export function StatusBand({ cloudflared, error, message, runningCount, onOpenDownload }: StatusBandProps) {
  const missingCloudflared = cloudflared && !cloudflared.installed;

  return (
    <section className={`status-band ${missingCloudflared ? "warning" : ""}`} aria-live="polite">
      <div>
        <span className="label">Estado</span>
        <strong>{runningCount} activos</strong>
      </div>

      <div className="status-copy">
        <p>{error || (missingCloudflared ? cloudflared.installHint : message)}</p>
        {missingCloudflared && (
          <div className="install-actions">
            <button type="button" onClick={onOpenDownload}>
              Descargar cloudflared
            </button>
            <a href={cloudflaredDownloadUrl} target="_blank" rel="noreferrer">
              {cloudflaredDownloadUrl}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
