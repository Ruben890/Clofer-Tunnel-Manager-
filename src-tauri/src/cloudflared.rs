use std::{
    env,
    path::PathBuf,
    process::{Command, Stdio},
};

use crate::models::CloudflaredInfo;

pub const CLOUDFLARED_DOWNLOAD_URL: &str = "https://developers.cloudflare.com/tunnel/downloads/";

pub fn cloudflared_candidates() -> Vec<PathBuf> {
    let mut candidates = vec![PathBuf::from("cloudflared")];

    if cfg!(windows) {
        candidates.push(PathBuf::from("cloudflared.exe"));

        if let Ok(program_files) = env::var("ProgramFiles") {
            candidates.push(PathBuf::from(&program_files).join("cloudflared").join("cloudflared.exe"));
            candidates.push(PathBuf::from(program_files).join("Cloudflare").join("cloudflared.exe"));
        }

        if let Ok(program_files_x86) = env::var("ProgramFiles(x86)") {
            candidates.push(PathBuf::from(&program_files_x86).join("cloudflared").join("cloudflared.exe"));
            candidates.push(PathBuf::from(program_files_x86).join("Cloudflare").join("cloudflared.exe"));
        }
    } else {
        candidates.extend([
            PathBuf::from("/opt/homebrew/bin/cloudflared"),
            PathBuf::from("/usr/local/bin/cloudflared"),
            PathBuf::from("/usr/bin/cloudflared"),
        ]);
    }

    candidates
}

pub fn install_hint() -> String {
    if cfg!(windows) {
        format!(
            "No se encontró cloudflared. En Windows puedes instalarlo con winget install --id Cloudflare.cloudflared o descargarlo desde {CLOUDFLARED_DOWNLOAD_URL}"
        )
    } else if cfg!(target_os = "macos") {
        format!(
            "No se encontró cloudflared. En macOS puedes instalarlo con brew install cloudflare/cloudflare/cloudflared o descargarlo desde {CLOUDFLARED_DOWNLOAD_URL}"
        )
    } else {
        format!("No se encontró cloudflared. Descárgalo desde {CLOUDFLARED_DOWNLOAD_URL}")
    }
}

pub fn find_cloudflared() -> Option<PathBuf> {
    cloudflared_candidates().into_iter().find_map(|candidate| {
        Command::new(&candidate)
            .arg("--version")
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .status()
            .ok()
            .filter(|status| status.success())
            .map(|_| candidate)
    })
}

pub fn cloudflared_info() -> CloudflaredInfo {
    let path = find_cloudflared();

    CloudflaredInfo {
        installed: path.is_some(),
        path: path.map(|path| path.to_string_lossy().to_string()),
        install_hint: install_hint(),
        download_url: CLOUDFLARED_DOWNLOAD_URL.to_string(),
    }
}

pub fn open_cloudflared_download() -> Result<(), String> {
    let status = if cfg!(windows) {
        Command::new("cmd")
            .args(["/C", "start", "", CLOUDFLARED_DOWNLOAD_URL])
            .status()
    } else if cfg!(target_os = "macos") {
        Command::new("open").arg(CLOUDFLARED_DOWNLOAD_URL).status()
    } else {
        Command::new("xdg-open").arg(CLOUDFLARED_DOWNLOAD_URL).status()
    };

    status
        .map_err(|error| format!("No se pudo abrir la página de descarga: {error}"))?
        .success()
        .then_some(())
        .ok_or_else(|| format!("No se pudo abrir la página de descarga: {CLOUDFLARED_DOWNLOAD_URL}"))
}
