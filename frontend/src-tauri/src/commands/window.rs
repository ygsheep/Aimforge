use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct WindowItem {
    pub hwnd: isize,
    pub title: String,
    pub class_name: String,
}

#[tauri::command]
pub async fn get_window_list() -> Result<Vec<WindowItem>, String> {
    // TODO: 实现窗口列表获取
    Ok(vec![])
}