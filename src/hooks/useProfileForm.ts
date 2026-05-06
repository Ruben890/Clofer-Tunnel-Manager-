import { FormEvent, useMemo, useState } from "react";
import type { FormState, TunnelProfile } from "../types";

const emptyForm: FormState = {
  name: "",
  hostname: "",
  localPort: "3390",
  service: "rdp",
  customService: "",
  localUrl: ""
};

export function useProfileForm(profiles: TunnelProfile[]) {
  const [form, setForm] = useState<FormState>(emptyForm);

  const editing = Boolean(form.id);
  const nextPort = useMemo(() => {
    const ports = profiles.map((profile) => profile.localPort);
    return ports.length ? Math.max(...ports) + 1 : 3390;
  }, [profiles]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function editProfile(profile: TunnelProfile) {
    const presetServices = new Set(["rdp", "ssh", "tcp", "smb", "http", "https"]);
    const service = profile.service || "rdp";
    const isPreset = presetServices.has(service);

    setForm({
      id: profile.id,
      name: profile.name,
      hostname: profile.hostname,
      localPort: String(profile.localPort),
      service: isPreset ? service : "custom",
      customService: isPreset ? "" : service,
      localUrl: profile.localUrl || ""
    });
  }

  function clearForm() {
    setForm({ ...emptyForm, localPort: String(nextPort) });
  }

  function resetAfterSave(localPort: number) {
    setForm({ ...emptyForm, localPort: String(localPort + 1) });
  }

  function parseForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const localPort = Number(form.localPort);
    if (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535) {
      throw new Error("El puerto debe estar entre 1 y 65535.");
    }

    const customMode = form.service === "custom";
    const service = customMode ? form.customService.trim().toLowerCase() : form.service;

    if (customMode && !service) {
      throw new Error("Escribe el servicio personalizado de cloudflared access.");
    }

    return {
      id: form.id,
      name: form.name,
      hostname: form.hostname,
      localPort,
      service,
      localUrl: customMode ? form.localUrl.trim() : ""
    };
  }

  return {
    clearForm,
    editProfile,
    editing,
    form,
    parseForm,
    resetAfterSave,
    updateField
  };
}
