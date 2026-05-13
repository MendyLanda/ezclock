use tauri::{
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, Runtime, WindowEvent,
};
use tauri_plugin_positioner::{Position, WindowExt};

#[tauri::command]
fn get_current_times(locations: Vec<String>) -> Vec<serde_json::Value> {
    use chrono::Utc;
    use chrono_tz::Tz;

    let now = Utc::now();

    locations
        .iter()
        .filter_map(|tz_str| {
            tz_str.parse::<Tz>().ok().map(|tz| {
                let local_time = now.with_timezone(&tz);
                serde_json::json!({
                    "timezone": tz_str,
                    "hour": local_time.format("%H").to_string(),
                    "minute": local_time.format("%M").to_string(),
                    "hour12": local_time.format("%I").to_string(),
                    "ampm": local_time.format("%p").to_string(),
                    "date": local_time.format("%a, %b %d").to_string(),
                    "offset": local_time.format("%:z").to_string(),
                })
            })
        })
        .collect()
}

fn create_tray<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<()> {
    let _ = TrayIconBuilder::with_id("main")
        .icon(app.default_window_icon().unwrap().clone())
        .icon_as_template(true)
        .tooltip("EZClock")
        .on_tray_icon_event(|tray, event| {
            tauri_plugin_positioner::on_tray_event(tray.app_handle(), &event);

            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) {
                        let _ = window.hide();
                    } else {
                        let _ = window.move_window(Position::TrayCenter);
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
            }
        })
        .build(app)?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_positioner::init())
        .setup(|app| {
            #[cfg(target_os = "macos")]
            {
                app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            }

            create_tray(app.handle())?;

            if let Some(window) = app.get_webview_window("main") {
                window.on_window_event(|event| {
                    if let WindowEvent::Focused(false) = event {
                        // Window lost focus - you could hide it here if desired
                    }
                });
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_current_times])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
