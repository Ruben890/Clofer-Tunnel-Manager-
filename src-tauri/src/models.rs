use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TunnelProfile {
    pub id: String,
    pub name: String,
    pub hostname: String,
    pub local_port: u16,
    #[serde(default = "default_service")]
    pub service: String,
    #[serde(default)]
    pub local_url: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TunnelStatus {
    pub id: String,
    pub running: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CloudflaredInfo {
    pub installed: bool,
    pub path: Option<String>,
    pub install_hint: String,
    pub download_url: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileInput {
    pub id: Option<String>,
    pub name: String,
    pub hostname: String,
    pub local_port: u16,
    pub service: String,
    pub local_url: Option<String>,
}

fn default_service() -> String {
    "rdp".to_string()
}
