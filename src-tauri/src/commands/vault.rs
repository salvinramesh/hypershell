use serde::Serialize;
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VaultStatus {
    pub is_locked: bool,
    pub has_master_password: bool,
}

pub struct VaultState {
    pub is_locked: Mutex<bool>,
}

impl Default for VaultState {
    fn default() -> Self {
        Self {
            is_locked: Mutex::new(true),
        }
    }
}

#[tauri::command]
pub fn unlock_vault(
    password: String,
    state: tauri::State<'_, VaultState>,
) -> Result<VaultStatus, String> {
    // TODO: actual Argon2id verification against stored hash
    if password.is_empty() {
        return Err("Password cannot be empty".to_string());
    }

    let mut locked = state.is_locked.lock().map_err(|e| e.to_string())?;
    *locked = false;
    log::info!("Vault unlocked");

    Ok(VaultStatus {
        is_locked: false,
        has_master_password: true,
    })
}

#[tauri::command]
pub fn lock_vault(state: tauri::State<'_, VaultState>) -> Result<VaultStatus, String> {
    let mut locked = state.is_locked.lock().map_err(|e| e.to_string())?;
    *locked = true;
    log::info!("Vault locked");

    Ok(VaultStatus {
        is_locked: true,
        has_master_password: true,
    })
}

#[tauri::command]
pub fn get_vault_status(state: tauri::State<'_, VaultState>) -> Result<VaultStatus, String> {
    let locked = state.is_locked.lock().map_err(|e| e.to_string())?;
    Ok(VaultStatus {
        is_locked: *locked,
        has_master_password: true,
    })
}
