use tauri::State;

use crate::{
    cloudflared,
    models::{CloudflaredInfo, ProfileInput, TunnelProfile, TunnelStatus},
    profiles, tunnels,
    state::AppState,
};

#[tauri::command]
pub fn list_profiles(app: tauri::AppHandle) -> Result<Vec<TunnelProfile>, String> {
    profiles::list_profiles(&app)
}

#[tauri::command]
pub fn save_profile(app: tauri::AppHandle, input: ProfileInput) -> Result<Vec<TunnelProfile>, String> {
    profiles::save_profile(&app, input)
}

#[tauri::command]
pub fn delete_profile(
    app: tauri::AppHandle,
    state: State<AppState>,
    id: String,
) -> Result<Vec<TunnelProfile>, String> {
    tunnels::stop_tunnel(state, id.clone())?;
    profiles::delete_profile(&app, &id)
}

#[tauri::command]
pub fn list_statuses(state: State<AppState>) -> Result<Vec<TunnelStatus>, String> {
    tunnels::list_statuses(&state)
}

#[tauri::command]
pub fn cloudflared_info() -> CloudflaredInfo {
    cloudflared::cloudflared_info()
}

#[tauri::command]
pub fn open_cloudflared_download() -> Result<(), String> {
    cloudflared::open_cloudflared_download()
}

#[tauri::command]
pub fn start_tunnel(state: State<AppState>, profile: TunnelProfile) -> Result<(), String> {
    tunnels::start_tunnel(state, profile)
}

#[tauri::command]
pub fn start_all_tunnels(state: State<AppState>, profiles: Vec<TunnelProfile>) -> Result<(), String> {
    tunnels::start_all_tunnels(state, profiles)
}

#[tauri::command]
pub fn stop_tunnel(state: State<AppState>, id: String) -> Result<(), String> {
    tunnels::stop_tunnel(state, id)
}

#[tauri::command]
pub fn stop_all_tunnels(state: State<AppState>) -> Result<(), String> {
    tunnels::stop_all_tunnels(state)
}
