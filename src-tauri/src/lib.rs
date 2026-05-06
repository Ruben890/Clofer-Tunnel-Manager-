mod cloudflared;
mod commands;
mod models;
mod profiles;
mod state;
mod tunnels;

use commands::{
    cloudflared_info, delete_profile, list_profiles, list_statuses, open_cloudflared_download,
    save_profile, start_all_tunnels, start_tunnel, stop_all_tunnels, stop_tunnel,
};
use state::AppState;

pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            list_profiles,
            save_profile,
            delete_profile,
            list_statuses,
            cloudflared_info,
            open_cloudflared_download,
            start_tunnel,
            start_all_tunnels,
            stop_tunnel,
            stop_all_tunnels
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
