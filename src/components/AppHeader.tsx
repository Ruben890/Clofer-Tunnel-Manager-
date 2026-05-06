import cloferLogo from "../assets/clofer-logo.svg";

type AppHeaderProps = {
  hasProfiles: boolean;
  runningCount: number;
  globalBusy: boolean;
  onStartAll: () => void;
  onStopAll: () => void;
};

export function AppHeader({ hasProfiles, runningCount, globalBusy, onStartAll, onStopAll }: AppHeaderProps) {
  return (
    <section className="topbar">
      <div className="brand-block">
        <img className="brand-logo" src={cloferLogo} alt="Clofer" />
        <div className="brand-title">
          <p className="eyebrow">Cloudflare Access</p>
          <h1>Tunnel Manager</h1>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="secondary" disabled={!hasProfiles || globalBusy} onClick={onStartAll}>
          Iniciar todos
        </button>
        <button type="button" className="danger ghost" disabled={runningCount === 0 || globalBusy} onClick={onStopAll}>
          Detener todos
        </button>
      </div>
    </section>
  );
}
