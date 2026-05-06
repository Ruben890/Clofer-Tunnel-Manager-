export type TunnelProfile = {
  id: string;
  name: string;
  hostname: string;
  localPort: number;
  service: string;
  localUrl: string | null;
};

export type TunnelStatus = {
  id: string;
  running: boolean;
};

export type CloudflaredInfo = {
  installed: boolean;
  path: string | null;
  installHint: string;
  downloadUrl: string;
};

export type FormState = {
  id?: string;
  name: string;
  hostname: string;
  localPort: string;
  service: string;
  customService: string;
  localUrl: string;
};
