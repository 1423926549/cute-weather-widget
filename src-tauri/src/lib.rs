mod desktop_pin;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, State, WindowEvent};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedCity {
    pub name: String,
    pub latitude: f64,
    pub longitude: f64,
    pub admin1: Option<String>,
    pub country: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WidgetSettings {
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub pin_mode: String, // "desktop" | "top" | "normal"
    pub locked: bool,
    pub opacity: f64,
    pub city: Option<SavedCity>,
}

impl Default for WidgetSettings {
    fn default() -> Self {
        Self {
            x: None,
            y: None,
            pin_mode: "desktop".to_string(),
            locked: false,
            opacity: 0.96,
            city: None,
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SettingsPatch {
    pub x: Option<i32>,
    pub y: Option<i32>,
    pub pin_mode: Option<String>,
    pub locked: Option<bool>,
    pub opacity: Option<f64>,
    pub city: Option<SavedCity>,
}

struct TrayHandles {
    lock_item: CheckMenuItem<tauri::Wry>,
    pin_desktop_item: CheckMenuItem<tauri::Wry>,
    pin_top_item: CheckMenuItem<tauri::Wry>,
    pin_normal_item: CheckMenuItem<tauri::Wry>,
    opacity_100_item: CheckMenuItem<tauri::Wry>,
    opacity_88_item: CheckMenuItem<tauri::Wry>,
    opacity_75_item: CheckMenuItem<tauri::Wry>,
    autostart_item: CheckMenuItem<tauri::Wry>,
}

struct AppState {
    settings: Mutex<WidgetSettings>,
    config_path: PathBuf,
    tray_handles: Mutex<Option<TrayHandles>>,
}

fn load_settings(path: &PathBuf) -> WidgetSettings {
    fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str::<WidgetSettings>(&s).ok())
        .unwrap_or_default()
}

fn save_settings(path: &PathBuf, settings: &WidgetSettings) {
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    if let Ok(json) = serde_json::to_string_pretty(settings) {
        let _ = fs::write(path, json);
    }
}

fn sync_tray_checks(state: &AppState, settings: &WidgetSettings) {
    if let Ok(guard) = state.tray_handles.lock() {
        if let Some(h) = guard.as_ref() {
            let _ = h.lock_item.set_checked(settings.locked);
            let _ = h.pin_desktop_item.set_checked(settings.pin_mode == "desktop");
            let _ = h.pin_top_item.set_checked(settings.pin_mode == "top");
            let _ = h.pin_normal_item.set_checked(settings.pin_mode == "normal");
            let _ = h.opacity_100_item.set_checked(settings.opacity >= 0.93);
            let _ = h
                .opacity_88_item
                .set_checked(settings.opacity >= 0.80 && settings.opacity < 0.93);
            let _ = h.opacity_75_item.set_checked(settings.opacity < 0.80);
            let _ = h.autostart_item.set_checked(desktop_pin::is_autostart_enabled());
        }
    }
}

fn apply_window_pin(app: &AppHandle, mode: &str) {
    if let Some(win) = app.get_webview_window("main") {
        #[cfg(windows)]
        if let Ok(hwnd) = win.hwnd() {
            desktop_pin::apply_pin_mode(hwnd.0 as isize, mode);
        }
        #[cfg(not(windows))]
        let _ = (win, mode);
    }
}

fn position_top_right(app: &AppHandle, state: &AppState) {
    if let Some(win) = app.get_webview_window("main") {
        if let Ok(Some(monitor)) = win.primary_monitor() {
            let scale = monitor.scale_factor();
            let area = monitor.work_area();
            let win_size = win
                .outer_size()
                .unwrap_or(tauri::PhysicalSize::new((292.0 * scale) as u32, (184.0 * scale) as u32));
            let margin = (28.0 * scale) as i32;
            let x = area.position.x + area.size.width as i32 - win_size.width as i32 - margin;
            let y = area.position.y + margin;
            let _ = win.set_position(PhysicalPosition::new(x, y));
            if let Ok(mut s) = state.settings.lock() {
                s.x = Some(x);
                s.y = Some(y);
                save_settings(&state.config_path, &s);
            }
        }
    }
}

fn is_position_on_any_monitor(win: &tauri::WebviewWindow, x: i32, y: i32) -> bool {
    if let Ok(monitors) = win.available_monitors() {
        for m in monitors {
            let pos = m.position();
            let size = m.size();
            let right = pos.x + size.width as i32;
            let bottom = pos.y + size.height as i32;
            if x >= pos.x - 160 && x <= right - 60 && y >= pos.y - 40 && y <= bottom - 60 {
                return true;
            }
        }
    }
    false
}

#[tauri::command]
fn get_settings(state: State<AppState>) -> WidgetSettings {
    state.settings.lock().map(|s| s.clone()).unwrap_or_default()
}

#[tauri::command]
fn update_settings(
    app: AppHandle,
    state: State<AppState>,
    patch: SettingsPatch,
) -> Result<WidgetSettings, String> {
    let mut pin_changed = None;
    let updated = {
        let mut s = state.settings.lock().map_err(|e| e.to_string())?;
        if let Some(x) = patch.x {
            s.x = Some(x);
        }
        if let Some(y) = patch.y {
            s.y = Some(y);
        }
        if let Some(mode) = patch.pin_mode {
            if s.pin_mode != mode {
                s.pin_mode = mode.clone();
                pin_changed = Some(mode);
            }
        }
        if let Some(locked) = patch.locked {
            s.locked = locked;
        }
        if let Some(opacity) = patch.opacity {
            s.opacity = opacity.clamp(0.45, 1.0);
        }
        if let Some(city) = patch.city {
            s.city = Some(city);
        }
        save_settings(&state.config_path, &s);
        s.clone()
    };

    if let Some(mode) = pin_changed {
        apply_window_pin(&app, &mode);
    }
    sync_tray_checks(&state, &updated);
    let _ = app.emit("settings-changed", &updated);
    Ok(updated)
}

#[tauri::command]
fn resize_widget(app: AppHandle, state: State<AppState>, width: f64, height: f64) -> Result<(), String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "主窗口不存在".to_string())?;

    let scale = win.scale_factor().unwrap_or(1.0);
    let target_w = (width * scale).round() as i32;
    let target_h = (height * scale).round() as i32;

    win.set_size(LogicalSize::new(width, height))
        .map_err(|e| e.to_string())?;

    // Keep expanded window comfortably inside monitor work area
    if let (Ok(pos), Ok(Some(monitor))) = (win.outer_position(), win.current_monitor()) {
        let area = monitor.work_area();
        let min_x = area.position.x + 8;
        let min_y = area.position.y + 8;
        let max_x = area.position.x + area.size.width as i32 - target_w - 8;
        let max_y = area.position.y + area.size.height as i32 - target_h - 8;

        let clamped_x = pos.x.clamp(min_x, max_x.max(min_x));
        let clamped_y = pos.y.clamp(min_y, max_y.max(min_y));
        if clamped_x != pos.x || clamped_y != pos.y {
            let _ = win.set_position(PhysicalPosition::new(clamped_x, clamped_y));
            if let Ok(mut s) = state.settings.lock() {
                s.x = Some(clamped_x);
                s.y = Some(clamped_y);
                save_settings(&state.config_path, &s);
            }
        }
    }

    Ok(())
}

#[tauri::command]
fn get_autostart() -> bool {
    desktop_pin::is_autostart_enabled()
}

#[tauri::command]
fn set_autostart(state: State<AppState>, enabled: bool) -> Result<bool, String> {
    let res = desktop_pin::set_autostart_enabled(enabled)?;
    if let Ok(s) = state.settings.lock() {
        sync_tray_checks(&state, &s);
    }
    Ok(res)
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let config_dir = app
                .path()
                .app_config_dir()
                .unwrap_or_else(|_| PathBuf::from("."));
            let config_path = config_dir.join("settings.json");
            let initial_settings = load_settings(&config_path);

            let state = AppState {
                settings: Mutex::new(initial_settings.clone()),
                config_path,
                tray_handles: Mutex::new(None),
            };
            app.manage(state);

            // Configure main desktop widget window
            if let Some(win) = app.get_webview_window("main") {
                #[cfg(windows)]
                if let Ok(hwnd) = win.hwnd() {
                    desktop_pin::init_desktop_window(hwnd.0 as isize);
                }

                // Restore position or place at top-right of desktop
                if let (Some(x), Some(y)) = (initial_settings.x, initial_settings.y) {
                    if is_position_on_any_monitor(&win, x, y) {
                        let _ = win.set_position(PhysicalPosition::new(x, y));
                    } else {
                        let app_state = app.state::<AppState>();
                        position_top_right(app.handle(), &app_state);
                    }
                } else {
                    let app_state = app.state::<AppState>();
                    position_top_right(app.handle(), &app_state);
                }

                apply_window_pin(app.handle(), &initial_settings.pin_mode);
                let _ = win.show();

                // Save window position whenever user drags the widget
                let handle_for_move = app.handle().clone();
                win.on_window_event(move |event| {
                    if let WindowEvent::Moved(pos) = event {
                        let state = handle_for_move.state::<AppState>();
                        if let Ok(mut s) = state.settings.lock() {
                            if s.x != Some(pos.x) || s.y != Some(pos.y) {
                                s.x = Some(pos.x);
                                s.y = Some(pos.y);
                                save_settings(&state.config_path, &s);
                            }
                        };
                    }
                });
            }

            // Build system tray menu
            let toggle_expand_item =
                MenuItem::with_id(app, "toggle_expand", "展开 / 收起预报", true, None::<&str>)?;
            let refresh_item =
                MenuItem::with_id(app, "refresh", "立即刷新天气", true, None::<&str>)?;
            let reset_pos_item =
                MenuItem::with_id(app, "reset_pos", "回到桌面右上角", true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(app)?;

            let lock_item = CheckMenuItem::with_id(
                app,
                "lock",
                "锁定位置",
                true,
                initial_settings.locked,
                None::<&str>,
            )?;

            let pin_desktop_item = CheckMenuItem::with_id(
                app,
                "pin_desktop",
                "贴合桌面（推荐）",
                true,
                initial_settings.pin_mode == "desktop",
                None::<&str>,
            )?;
            let pin_top_item = CheckMenuItem::with_id(
                app,
                "pin_top",
                "始终置顶",
                true,
                initial_settings.pin_mode == "top",
                None::<&str>,
            )?;
            let pin_normal_item = CheckMenuItem::with_id(
                app,
                "pin_normal",
                "普通窗口",
                true,
                initial_settings.pin_mode == "normal",
                None::<&str>,
            )?;
            let pin_submenu = Submenu::with_items(
                app,
                "窗口层级",
                true,
                &[&pin_desktop_item, &pin_top_item, &pin_normal_item],
            )?;

            let opacity_100_item = CheckMenuItem::with_id(
                app,
                "opacity_100",
                "100% 清晰",
                true,
                initial_settings.opacity >= 0.93,
                None::<&str>,
            )?;
            let opacity_88_item = CheckMenuItem::with_id(
                app,
                "opacity_88",
                "88% 轻透",
                true,
                initial_settings.opacity >= 0.80 && initial_settings.opacity < 0.93,
                None::<&str>,
            )?;
            let opacity_75_item = CheckMenuItem::with_id(
                app,
                "opacity_75",
                "75% 柔雾",
                true,
                initial_settings.opacity < 0.80,
                None::<&str>,
            )?;
            let opacity_submenu = Submenu::with_items(
                app,
                "卡片透明度",
                true,
                &[&opacity_100_item, &opacity_88_item, &opacity_75_item],
            )?;

            let sep2 = PredefinedMenuItem::separator(app)?;
            let autostart_item = CheckMenuItem::with_id(
                app,
                "autostart",
                "开机自启动",
                true,
                desktop_pin::is_autostart_enabled(),
                None::<&str>,
            )?;
            let quit_item = MenuItem::with_id(app, "quit", "退出小云天气", true, None::<&str>)?;

            let menu = Menu::with_items(
                app,
                &[
                    &toggle_expand_item,
                    &refresh_item,
                    &reset_pos_item,
                    &sep1,
                    &lock_item,
                    &pin_submenu,
                    &opacity_submenu,
                    &sep2,
                    &autostart_item,
                    &quit_item,
                ],
            )?;

            {
                let app_state = app.state::<AppState>();
                if let Ok(mut guard) = app_state.tray_handles.lock() {
                    *guard = Some(TrayHandles {
                        lock_item,
                        pin_desktop_item,
                        pin_top_item,
                        pin_normal_item,
                        opacity_100_item,
                        opacity_88_item,
                        opacity_75_item,
                        autostart_item,
                    });
                };
            }

            let mut tray_builder = TrayIconBuilder::with_id("cloudie-tray")
                .tooltip("小云天气 · 桌面天气小组件")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| {
                    let state = app.state::<AppState>();
                    match event.id.as_ref() {
                        "toggle_expand" => {
                            let _ = app.emit("tray-toggle-expand", ());
                        }
                        "refresh" => {
                            let _ = app.emit("tray-refresh", ());
                        }
                        "reset_pos" => {
                            position_top_right(app, &state);
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                            }
                        }
                        "lock" => {
                            let updated = {
                                let mut s = state.settings.lock().unwrap();
                                s.locked = !s.locked;
                                save_settings(&state.config_path, &s);
                                s.clone()
                            };
                            sync_tray_checks(&state, &updated);
                            let _ = app.emit("settings-changed", &updated);
                        }
                        "pin_desktop" | "pin_top" | "pin_normal" => {
                            let mode = match event.id.as_ref() {
                                "pin_top" => "top",
                                "pin_normal" => "normal",
                                _ => "desktop",
                            };
                            let updated = {
                                let mut s = state.settings.lock().unwrap();
                                s.pin_mode = mode.to_string();
                                save_settings(&state.config_path, &s);
                                s.clone()
                            };
                            apply_window_pin(app, mode);
                            sync_tray_checks(&state, &updated);
                            let _ = app.emit("settings-changed", &updated);
                        }
                        "opacity_100" | "opacity_88" | "opacity_75" => {
                            let val = match event.id.as_ref() {
                                "opacity_88" => 0.88,
                                "opacity_75" => 0.75,
                                _ => 0.98,
                            };
                            let updated = {
                                let mut s = state.settings.lock().unwrap();
                                s.opacity = val;
                                save_settings(&state.config_path, &s);
                                s.clone()
                            };
                            sync_tray_checks(&state, &updated);
                            let _ = app.emit("settings-changed", &updated);
                        }
                        "autostart" => {
                            let next = !desktop_pin::is_autostart_enabled();
                            let _ = desktop_pin::set_autostart_enabled(next);
                            if let Ok(s) = state.settings.lock() {
                                sync_tray_checks(&state, &s);
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = app.emit("tray-poke", ());
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _tray = tray_builder.build(app)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_settings,
            update_settings,
            resize_widget,
            get_autostart,
            set_autostart,
            quit_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running Cloudie Weather Widget");
}
