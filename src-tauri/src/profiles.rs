use std::{
    fs,
    path::{Path, PathBuf},
};
use tauri::Manager;
use uuid::Uuid;

use crate::models::{ProfileInput, TunnelProfile};

pub fn profiles_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("No se pudo resolver la carpeta de datos: {error}"))?;

    fs::create_dir_all(&data_dir)
        .map_err(|error| format!("No se pudo crear la carpeta de datos: {error}"))?;

    Ok(data_dir.join("profiles.json"))
}

pub fn load_profiles_from(path: &Path) -> Result<Vec<TunnelProfile>, String> {
    if !path.exists() {
        return Ok(Vec::new());
    }

    let contents = fs::read_to_string(path)
        .map_err(|error| format!("No se pudieron leer los perfiles: {error}"))?;

    serde_json::from_str(&contents)
        .map_err(|error| format!("No se pudieron interpretar los perfiles: {error}"))
}

pub fn save_profiles_to(path: &Path, profiles: &[TunnelProfile]) -> Result<(), String> {
    let contents = serde_json::to_string_pretty(profiles)
        .map_err(|error| format!("No se pudieron preparar los perfiles: {error}"))?;

    fs::write(path, contents).map_err(|error| format!("No se pudieron guardar los perfiles: {error}"))
}

pub fn validate_profile(input: &ProfileInput) -> Result<(), String> {
    if input.name.trim().is_empty() {
        return Err("Ponle un nombre al perfil.".to_string());
    }

    if input.hostname.trim().is_empty() {
        return Err("El hostname no puede estar vacío.".to_string());
    }

    if input.local_port == 0 {
        return Err("El puerto debe estar entre 1 y 65535.".to_string());
    }

    let service = input.service.trim();
    if service.is_empty() {
        return Err("El servicio no puede estar vacío.".to_string());
    }

    if !service
        .chars()
        .all(|character| character.is_ascii_alphanumeric() || character == '-' || character == '_')
    {
        return Err("El servicio solo puede contener letras, números, guion o guion bajo.".to_string());
    }

    if let Some(local_url) = &input.local_url {
        let trimmed_url = local_url.trim();
        if !trimmed_url.is_empty() && !trimmed_url.contains("://") {
            return Err("La URL local personalizada debe incluir el esquema, por ejemplo tcp://localhost:5432.".to_string());
        }
    }

    Ok(())
}

pub fn list_profiles(app: &tauri::AppHandle) -> Result<Vec<TunnelProfile>, String> {
    let path = profiles_path(app)?;
    load_profiles_from(&path)
}

pub fn save_profile(app: &tauri::AppHandle, input: ProfileInput) -> Result<Vec<TunnelProfile>, String> {
    validate_profile(&input)?;

    let path = profiles_path(app)?;
    let mut profiles = load_profiles_from(&path)?;
    let profile = TunnelProfile {
        id: input.id.unwrap_or_else(|| Uuid::new_v4().to_string()),
        name: input.name.trim().to_string(),
        hostname: input.hostname.trim().to_string(),
        local_port: input.local_port,
        service: input.service.trim().to_lowercase(),
        local_url: input
            .local_url
            .map(|value| value.trim().to_string())
            .filter(|value| !value.is_empty()),
    };

    if let Some(existing) = profiles.iter_mut().find(|item| item.id == profile.id) {
        *existing = profile;
    } else {
        profiles.push(profile);
    }

    profiles.sort_by_key(|item| item.name.to_lowercase());
    save_profiles_to(&path, &profiles)?;
    Ok(profiles)
}

pub fn delete_profile(app: &tauri::AppHandle, id: &str) -> Result<Vec<TunnelProfile>, String> {
    let path = profiles_path(app)?;
    let mut profiles = load_profiles_from(&path)?;
    profiles.retain(|profile| profile.id != id);
    save_profiles_to(&path, &profiles)?;
    Ok(profiles)
}
