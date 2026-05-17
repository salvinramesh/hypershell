use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::State;
use uuid::Uuid;
use chrono::Utc;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Connection {
    pub id: String,
    pub name: String,
    pub hostname: String,
    pub port: u16,
    pub username: String,
    pub auth_method: String,
    pub credential_id: Option<String>,
    pub group_id: Option<String>,
    pub jump_host_id: Option<String>,
    pub startup_script: Option<String>,
    pub notes: Option<String>,
    pub tags: Option<Vec<String>>,
    pub is_favorite: bool,
    pub last_connected: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

pub struct ConnectionStore(pub Mutex<Vec<Connection>>);

impl Default for ConnectionStore {
    fn default() -> Self {
        Self(Mutex::new(Vec::new()))
    }
}

#[tauri::command]
pub fn list_connections(store: State<'_, ConnectionStore>) -> Result<Vec<Connection>, String> {
    let connections = store.0.lock().map_err(|e| e.to_string())?;
    Ok(connections.clone())
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddConnectionRequest {
    pub name: String,
    pub hostname: String,
    pub port: Option<u16>,
    pub username: Option<String>,
    pub auth_method: Option<String>,
    pub notes: Option<String>,
    pub tags: Option<Vec<String>>,
}

#[tauri::command]
pub fn add_connection(
    req: AddConnectionRequest,
    store: State<'_, ConnectionStore>,
) -> Result<Connection, String> {
    let now = Utc::now().to_rfc3339();
    let conn = Connection {
        id: Uuid::new_v4().to_string(),
        name: req.name,
        hostname: req.hostname,
        port: req.port.unwrap_or(22),
        username: req.username.unwrap_or_else(|| "root".to_string()),
        auth_method: req.auth_method.unwrap_or_else(|| "password".to_string()),
        credential_id: None,
        group_id: None,
        jump_host_id: None,
        startup_script: None,
        notes: req.notes,
        tags: req.tags,
        is_favorite: false,
        last_connected: None,
        created_at: now.clone(),
        updated_at: now,
    };

    let mut connections = store.0.lock().map_err(|e| e.to_string())?;
    connections.push(conn.clone());
    log::info!("Added connection: {} ({})", conn.name, conn.hostname);
    Ok(conn)
}

#[tauri::command]
pub fn update_connection(
    id: String,
    updates: serde_json::Value,
    store: State<'_, ConnectionStore>,
) -> Result<Connection, String> {
    let mut connections = store.0.lock().map_err(|e| e.to_string())?;
    let conn = connections.iter_mut().find(|c| c.id == id)
        .ok_or_else(|| "Connection not found".to_string())?;

    if let Some(name) = updates.get("name").and_then(|v| v.as_str()) { conn.name = name.to_string(); }
    if let Some(host) = updates.get("hostname").and_then(|v| v.as_str()) { conn.hostname = host.to_string(); }
    if let Some(port) = updates.get("port").and_then(|v| v.as_u64()) { conn.port = port as u16; }
    if let Some(user) = updates.get("username").and_then(|v| v.as_str()) { conn.username = user.to_string(); }
    if let Some(fav) = updates.get("isFavorite").and_then(|v| v.as_bool()) { conn.is_favorite = fav; }
    conn.updated_at = Utc::now().to_rfc3339();

    log::info!("Updated connection: {}", conn.name);
    Ok(conn.clone())
}

#[tauri::command]
pub fn delete_connection(id: String, store: State<'_, ConnectionStore>) -> Result<(), String> {
    let mut connections = store.0.lock().map_err(|e| e.to_string())?;
    let len_before = connections.len();
    connections.retain(|c| c.id != id);
    if connections.len() == len_before {
        return Err("Connection not found".to_string());
    }
    log::info!("Deleted connection: {}", id);
    Ok(())
}
