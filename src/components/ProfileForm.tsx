import type { FormEvent } from "react";
import type { FormState } from "../types";

type ProfileFormProps = {
  form: FormState;
  globalBusy: boolean;
  onClear: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateField: (field: keyof FormState, value: string) => void;
};

export function ProfileForm({ form, globalBusy, onClear, onSave, onUpdateField }: ProfileFormProps) {
  const editing = Boolean(form.id);

  return (
    <section className="profile-form">
      <div className="section-heading">
        <p className="eyebrow">{editing ? "Editar perfil" : "Nuevo perfil"}</p>
        <h2>{editing ? form.name || "Perfil" : "Agregar conexión"}</h2>
      </div>

      <form onSubmit={onSave}>
        <label>
          Nombre
          <input
            value={form.name}
            onChange={(event) => onUpdateField("name", event.target.value)}
            placeholder="Servidor oficina"
            autoComplete="off"
          />
        </label>

        <label>
          Servicio
          <select
            value={form.service}
            onChange={(event) => onUpdateField("service", event.target.value)}
          >
            <option value="rdp">RDP</option>
            <option value="ssh">SSH</option>
            <option value="tcp">TCP</option>
            <option value="smb">SMB</option>
            <option value="http">HTTP</option>
            <option value="https">HTTPS</option>
            <option value="custom">Personalizado</option>
          </select>
        </label>

        {form.service === "custom" && (
          <>
            <label>
              Servicio cloudflared
              <input
                value={form.customService}
                onChange={(event) => onUpdateField("customService", event.target.value)}
                placeholder="tcp"
                autoCapitalize="none"
                autoComplete="off"
              />
            </label>

            <label>
              URL local completa
              <input
                value={form.localUrl}
                onChange={(event) => onUpdateField("localUrl", event.target.value)}
                placeholder="tcp://localhost:5432"
                autoCapitalize="none"
                autoComplete="off"
              />
            </label>
          </>
        )}

        <label>
          Hostname
          <input
            value={form.hostname}
            onChange={(event) => onUpdateField("hostname", event.target.value)}
            placeholder="app.example.com"
            autoCapitalize="none"
            autoComplete="off"
          />
        </label>

        <label>
          Puerto local
          <input
            value={form.localPort}
            onChange={(event) => onUpdateField("localPort", event.target.value)}
            inputMode="numeric"
            placeholder="3390"
          />
        </label>

        <div className="form-actions">
          <button type="submit" disabled={globalBusy}>
            {editing ? "Guardar cambios" : "Agregar perfil"}
          </button>
          <button type="button" className="ghost" onClick={onClear}>
            Limpiar
          </button>
        </div>
      </form>
    </section>
  );
}
