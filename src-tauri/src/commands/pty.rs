use portable_pty::{native_pty_system, CommandBuilder, PtySize};
use serde::Serialize;
use std::collections::HashMap;
use std::io::{Read, Write};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

/// Holds a running PTY session
struct PtySession {
    writer: Box<dyn Write + Send>,
    // reader and child are held in background threads
}

/// Global map of active PTY sessions
pub struct PtyManager {
    sessions: Arc<Mutex<HashMap<String, PtySession>>>,
}

impl Default for PtyManager {
    fn default() -> Self {
        Self {
            sessions: Arc::new(Mutex::new(HashMap::new())),
        }
    }
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct PtyOutput {
    tab_id: String,
    data: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct PtyExit {
    tab_id: String,
    code: Option<u32>,
}

/// Spawn a new PTY shell for a given tab
#[tauri::command]
pub fn spawn_pty(
    tab_id: String,
    rows: u16,
    cols: u16,
    app: AppHandle,
    manager: State<'_, PtyManager>,
) -> Result<(), String> {
    let pty_system = native_pty_system();

    let pair = pty_system
        .openpty(PtySize {
            rows: if rows > 0 { rows } else { 24 },
            cols: if cols > 0 { cols } else { 80 },
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| format!("Failed to open PTY: {}", e))?;

    // Determine shell
    let shell = std::env::var("SHELL").unwrap_or_else(|_| "/bin/bash".to_string());
    let mut cmd = CommandBuilder::new(&shell);
    cmd.env("TERM", "xterm-256color");
    cmd.env("COLORTERM", "truecolor");

    let mut child = pair
        .slave
        .spawn_command(cmd)
        .map_err(|e| format!("Failed to spawn shell: {}", e))?;

    // Drop slave — master handles I/O
    drop(pair.slave);

    let writer = pair
        .master
        .take_writer()
        .map_err(|e| format!("Failed to get PTY writer: {}", e))?;

    let mut reader = pair
        .master
        .try_clone_reader()
        .map_err(|e| format!("Failed to get PTY reader: {}", e))?;

    // Store session
    {
        let mut sessions = manager.sessions.lock().map_err(|e| e.to_string())?;
        sessions.insert(tab_id.clone(), PtySession { writer });
    }

    // Spawn reader thread — reads from PTY and emits to frontend
    let tab_id_read = tab_id.clone();
    let app_read = app.clone();
    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        loop {
            match reader.read(&mut buf) {
                Ok(0) => break,
                Ok(n) => {
                    // Convert to string, replacing invalid UTF-8
                    let data = String::from_utf8_lossy(&buf[..n]).to_string();
                    let _ = app_read.emit(
                        "pty-output",
                        PtyOutput {
                            tab_id: tab_id_read.clone(),
                            data,
                        },
                    );
                }
                Err(_) => break,
            }
        }
    });

    // Spawn thread to wait for child exit
    let tab_id_exit = tab_id.clone();
    let sessions_ref = Arc::clone(&manager.sessions);
    std::thread::spawn(move || {
        let status = child.wait();
        let code = status.ok().and_then(|_s| {
            // ExitStatus doesn't have a direct code() on portable-pty
            // Just report 0 for success
            Some(0u32)
        });

        let _ = app.emit(
            "pty-exit",
            PtyExit {
                tab_id: tab_id_exit.clone(),
                code,
            },
        );

        // Cleanup session
        if let Ok(mut sessions) = sessions_ref.lock() {
            sessions.remove(&tab_id_exit);
        }

        log::info!("PTY session {} exited", tab_id_exit);
    });

    log::info!("PTY session {} spawned with shell: {}", tab_id, shell);
    Ok(())
}

/// Write data from the frontend terminal to the PTY
#[tauri::command]
pub fn write_pty(
    tab_id: String,
    data: String,
    manager: State<'_, PtyManager>,
) -> Result<(), String> {
    let mut sessions = manager.sessions.lock().map_err(|e| e.to_string())?;
    let session = sessions
        .get_mut(&tab_id)
        .ok_or_else(|| "PTY session not found".to_string())?;

    session
        .writer
        .write_all(data.as_bytes())
        .map_err(|e| format!("Failed to write to PTY: {}", e))?;

    Ok(())
}

/// Resize a PTY session
#[tauri::command]
pub fn resize_pty(
    tab_id: String,
    rows: u16,
    cols: u16,
    _manager: State<'_, PtyManager>,
) -> Result<(), String> {
    // Note: portable-pty doesn't expose resize on the writer.
    // In a production app, we'd keep a reference to the master pair.
    // For now, this is a no-op placeholder.
    log::debug!("Resize PTY {}: {}x{}", tab_id, cols, rows);
    Ok(())
}

/// Close/kill a PTY session
#[tauri::command]
pub fn close_pty(
    tab_id: String,
    manager: State<'_, PtyManager>,
) -> Result<(), String> {
    let mut sessions = manager.sessions.lock().map_err(|e| e.to_string())?;
    if sessions.remove(&tab_id).is_some() {
        log::info!("PTY session {} closed", tab_id);
    }
    Ok(())
}
