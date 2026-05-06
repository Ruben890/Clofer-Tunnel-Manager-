use std::{
    net::TcpListener,
    process::{Command, Stdio},
};

use tauri::State;

use crate::{
    cloudflared::{find_cloudflared, install_hint},
    models::{TunnelProfile, TunnelStatus},
    state::AppState,
};

pub fn is_port_available(port: u16) -> bool {
    TcpListener::bind(("127.0.0.1", port)).is_ok()
}

pub fn reap_finished_children(state: &AppState) -> Result<(), String> {
    let mut children = state
        .children
        .lock()
        .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;

    let mut finished = Vec::new();
    for (id, child) in children.iter_mut() {
        if child
            .try_wait()
            .map_err(|error| format!("No se pudo consultar un túnel: {error}"))?
            .is_some()
        {
            finished.push(id.clone());
        }
    }

    for id in finished {
        children.remove(&id);
    }

    Ok(())
}

pub fn list_statuses(state: &AppState) -> Result<Vec<TunnelStatus>, String> {
    reap_finished_children(state)?;

    let children = state
        .children
        .lock()
        .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;

    Ok(children
        .keys()
        .map(|id| TunnelStatus {
            id: id.clone(),
            running: true,
        })
        .collect())
}

pub fn start_tunnel(state: State<AppState>, profile: TunnelProfile) -> Result<(), String> {
    reap_finished_children(&state)?;

    {
        let children = state
            .children
            .lock()
            .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;

        if children.contains_key(&profile.id) {
            return Ok(());
        }
    }

    let cloudflared = find_cloudflared().ok_or_else(install_hint)?;

    if !is_port_available(profile.local_port) {
        return Err(format!(
            "El puerto {} ya está en uso. Prueba otro puerto para {}.",
            profile.local_port, profile.name
        ));
    }

    let local_url = profile
        .local_url
        .clone()
        .filter(|value| !value.trim().is_empty())
        .unwrap_or_else(|| format!("{}://localhost:{}", profile.service, profile.local_port));

    let child = Command::new(cloudflared)
        .args([
            "access",
            &profile.service,
            "--hostname",
            &profile.hostname,
            "--url",
            &local_url,
        ])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|error| format!("No se pudo iniciar el túnel {}: {error}", profile.name))?;

    let mut children = state
        .children
        .lock()
        .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;

    children.insert(profile.id, child);
    Ok(())
}

pub fn start_all_tunnels(state: State<AppState>, profiles: Vec<TunnelProfile>) -> Result<(), String> {
    for profile in profiles {
        start_tunnel(state.clone(), profile)?;
    }

    Ok(())
}

pub fn stop_tunnel(state: State<AppState>, id: String) -> Result<(), String> {
    let mut children = state
        .children
        .lock()
        .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;

    if let Some(mut child) = children.remove(&id) {
        child
            .kill()
            .map_err(|error| format!("No se pudo detener el túnel: {error}"))?;
        let _ = child.wait();
    }

    Ok(())
}

pub fn stop_all_tunnels(state: State<AppState>) -> Result<(), String> {
    let ids = {
        let children = state
            .children
            .lock()
            .map_err(|_| "No se pudo acceder al estado de procesos.".to_string())?;
        children.keys().cloned().collect::<Vec<_>>()
    };

    for id in ids {
        stop_tunnel(state.clone(), id)?;
    }

    Ok(())
}
