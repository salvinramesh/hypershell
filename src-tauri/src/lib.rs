mod commands;

use commands::connections::ConnectionStore;
use commands::vault::VaultState;
use commands::pty::PtyManager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(ConnectionStore::default())
        .manage(VaultState::default())
        .manage(PtyManager::default())
        .invoke_handler(tauri::generate_handler![
            commands::greet,
            commands::connections::list_connections,
            commands::connections::add_connection,
            commands::connections::update_connection,
            commands::connections::delete_connection,
            commands::vault::unlock_vault,
            commands::vault::lock_vault,
            commands::vault::get_vault_status,
            commands::pty::spawn_pty,
            commands::pty::write_pty,
            commands::pty::resize_pty,
            commands::pty::close_pty,
        ])
        .setup(|_app| {
            env_logger::init();
            log::info!("HyperShell starting up...");
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
