pub mod connections;
pub mod vault;
pub mod pty;

#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to HyperShell.", name)
}
