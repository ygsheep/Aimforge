use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct WindowInfo {
    pub id: String,
    pub title: String,
    pub process_name: String,
}

#[tauri::command]
pub async fn list_windows() -> Result<Vec<WindowInfo>, String> {
    // TODO: 实现窗口列表获取
    Ok(vec![])
}

#[tauri::command]
pub async fn capture_screen(window_id: String) -> Result<Vec<u8>, String> {
    // TODO: 实现屏幕捕获
    Ok(vec![])
}