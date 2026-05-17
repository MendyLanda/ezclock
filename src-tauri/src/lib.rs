mod panel;
mod tray;

use chrono::{DateTime, Offset, Timelike, Utc};
use chrono_tz::Tz;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CityTime {
    pub city_id: String,
    pub name: String,
    pub timezone: String,
    pub time: String,
    pub date: String,
    pub offset_hours: f64,
    pub is_working_hours: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkingHoursConfig {
    pub start: u32,
    pub end: u32,
}

fn is_in_working_hours(hour: u32, config: &WorkingHoursConfig) -> bool {
    if config.start <= config.end {
        hour >= config.start && hour < config.end
    } else {
        hour >= config.start || hour < config.end
    }
}

#[tauri::command]
fn get_city_time(
    city_id: String,
    name: String,
    timezone: String,
    offset_minutes: i64,
    use_24h: bool,
    working_hours: WorkingHoursConfig,
) -> Result<CityTime, String> {
    let tz: Tz = timezone.parse().map_err(|_| format!("Invalid timezone: {}", timezone))?;
    let now = Utc::now();
    let offset = chrono::TimeDelta::minutes(offset_minutes);
    let adjusted: DateTime<Utc> = now + offset;
    let local = adjusted.with_timezone(&tz);

    let time_format = if use_24h { "%H:%M" } else { "%I:%M %p" };
    let time = local.format(time_format).to_string();
    let date = local.format("%a, %b %d").to_string();

    let hour = local.hour();
    let offset_hours = local.offset().fix().local_minus_utc() as f64 / 3600.0;

    Ok(CityTime {
        city_id,
        name,
        timezone,
        time,
        date,
        offset_hours,
        is_working_hours: is_in_working_hours(hour, &working_hours),
    })
}

#[tauri::command]
fn init_panel(app_handle: tauri::AppHandle) {
    panel::init(&app_handle).expect("Failed to initialize panel");
}

#[tauri::command]
fn hide_panel(app_handle: tauri::AppHandle) {
    use tauri_nspanel::ManagerExt;
    if let Ok(panel) = app_handle.get_webview_panel("main") {
        panel.hide();
    }
}

#[tauri::command]
fn open_settings(app_handle: tauri::AppHandle) {
    use tauri::Manager;
    if let Some(window) = app_handle.get_webview_window("settings") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[tauri::command]
fn close_settings(app_handle: tauri::AppHandle) {
    use tauri::Manager;
    if let Some(window) = app_handle.get_webview_window("settings") {
        let _ = window.hide();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_nspanel::init())
        .invoke_handler(tauri::generate_handler![
            init_panel,
            hide_panel,
            get_city_time,
            open_settings,
            close_settings,
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            tray::create(app.handle())?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_, _| {});
}
