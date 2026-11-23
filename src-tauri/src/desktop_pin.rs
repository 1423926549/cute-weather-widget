#[cfg(windows)]
use std::ffi::OsStr;
#[cfg(windows)]
use std::os::windows::ffi::OsStrExt;
#[cfg(windows)]
use std::sync::atomic::{AtomicU8, Ordering};

#[cfg(windows)]
use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM, LRESULT, WPARAM};
#[cfg(windows)]
use windows_sys::Win32::System::Registry::{
    RegCloseKey, RegDeleteValueW, RegOpenKeyExW, RegQueryValueExW, RegSetValueExW,
    HKEY, HKEY_CURRENT_USER, KEY_READ, KEY_WRITE, REG_SZ,
};
#[cfg(windows)]
use windows_sys::Win32::UI::Shell::{DefSubclassProc, SetWindowSubclass};
#[cfg(windows)]
use windows_sys::Win32::UI::WindowsAndMessaging::{
    EnumWindows, FindWindowExW, FindWindowW, GetWindowLongPtrW, SetWindowLongPtrW, SetWindowPos,
    GWLP_HWNDPARENT, GWL_EXSTYLE, HWND_BOTTOM, HWND_NOTOPMOST, HWND_TOPMOST, SC_MINIMIZE,
    SWP_FRAMECHANGED, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, SWP_NOZORDER, WINDOWPOS,
    WM_SYSCOMMAND, WM_WINDOWPOSCHANGING, WS_EX_APPWINDOW, WS_EX_TOOLWINDOW,
};

/// 0 = desktop pin, 1 = always on top, 2 = normal
#[cfg(windows)]
static PIN_MODE_STATE: AtomicU8 = AtomicU8::new(0);

#[cfg(windows)]
const SUBCLASS_ID: usize = 0xC10D_1E01;

#[cfg(windows)]
fn wide_null(s: &str) -> Vec<u16> {
    OsStr::new(s).encode_wide().chain(std::iter::once(0)).collect()
}

#[cfg(windows)]
unsafe extern "system" fn enum_workerw_proc(hwnd: HWND, lparam: LPARAM) -> BOOL {
    let shell_class = wide_null("SHELLDLL_DefView");
    let def_view = FindWindowExW(hwnd, std::ptr::null_mut(), shell_class.as_ptr(), std::ptr::null());
    if !def_view.is_null() {
        let out = lparam as *mut HWND;
        *out = hwnd;
        return 0; // stop enumeration
    }
    1
}

/// Find the top-level desktop shell window that hosts desktop icons (`Progman` or `WorkerW`).
/// Setting `GWLP_HWNDPARENT` (owner) to this window keeps our transparent WebView2 widget
/// interactive, above the wallpaper, below normal windows, and immune to `Win + D` minimizing.
#[cfg(windows)]
fn find_desktop_shell_owner() -> HWND {
    unsafe {
        let progman_class = wide_null("Progman");
        let progman = FindWindowW(progman_class.as_ptr(), std::ptr::null());
        if !progman.is_null() {
            let shell_class = wide_null("SHELLDLL_DefView");
            let def_view =
                FindWindowExW(progman, std::ptr::null_mut(), shell_class.as_ptr(), std::ptr::null());
            if !def_view.is_null() {
                return progman;
            }
        }

        let mut host_workerw: HWND = std::ptr::null_mut();
        EnumWindows(
            Some(enum_workerw_proc),
            &mut host_workerw as *mut HWND as LPARAM,
        );
        if !host_workerw.is_null() {
            return host_workerw;
        }
        progman
    }
}

#[cfg(windows)]
unsafe extern "system" fn desktop_subclass_proc(
    hwnd: HWND,
    msg: u32,
    wparam: WPARAM,
    lparam: LPARAM,
    _uid: usize,
    _ref_data: usize,
) -> LRESULT {
    let mode = PIN_MODE_STATE.load(Ordering::Relaxed);

    // Block accidental minimize (e.g. Win+D / Win+M) in desktop mode
    if msg == WM_SYSCOMMAND && (wparam & 0xFFF0) == SC_MINIMIZE as usize && mode == 0 {
        return 0;
    }

    // Keep widget pinned to desktop bottom layer when in desktop mode
    if msg == WM_WINDOWPOSCHANGING && mode == 0 && lparam != 0 {
        let wp = &mut *(lparam as *mut WINDOWPOS);
        if (wp.flags & SWP_NOZORDER) == 0 {
            wp.hwndInsertAfter = HWND_BOTTOM;
        }
    }

    DefSubclassProc(hwnd, msg, wparam, lparam)
}

#[cfg(windows)]
pub fn init_desktop_window(hwnd_raw: isize) {
    let hwnd = hwnd_raw as HWND;
    unsafe {
        // Hide from Alt+Tab and taskbar cleanly via WS_EX_TOOLWINDOW
        let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
        let new_style = (ex_style | WS_EX_TOOLWINDOW as isize) & !(WS_EX_APPWINDOW as isize);
        SetWindowLongPtrW(hwnd, GWL_EXSTYLE, new_style);
        SetWindowPos(
            hwnd,
            std::ptr::null_mut(),
            0,
            0,
            0,
            0,
            SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED,
        );

        SetWindowSubclass(hwnd, Some(desktop_subclass_proc), SUBCLASS_ID, 0);
    }
}

#[cfg(windows)]
pub fn apply_pin_mode(hwnd_raw: isize, mode: &str) {
    let hwnd = hwnd_raw as HWND;
    unsafe {
        match mode {
            "top" => {
                PIN_MODE_STATE.store(1, Ordering::Relaxed);
                SetWindowLongPtrW(hwnd, GWLP_HWNDPARENT, 0);
                SetWindowPos(
                    hwnd,
                    HWND_TOPMOST,
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );
            }
            "normal" => {
                PIN_MODE_STATE.store(2, Ordering::Relaxed);
                SetWindowLongPtrW(hwnd, GWLP_HWNDPARENT, 0);
                SetWindowPos(
                    hwnd,
                    HWND_NOTOPMOST,
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );
            }
            _ => {
                // Default: "desktop"
                PIN_MODE_STATE.store(0, Ordering::Relaxed);
                let owner = find_desktop_shell_owner();
                if !owner.is_null() {
                    SetWindowLongPtrW(hwnd, GWLP_HWNDPARENT, owner as isize);
                }
                SetWindowPos(
                    hwnd,
                    HWND_NOTOPMOST,
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );
                SetWindowPos(
                    hwnd,
                    HWND_BOTTOM,
                    0,
                    0,
                    0,
                    0,
                    SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                );
            }
        }
    }
}

#[cfg(not(windows))]
pub fn init_desktop_window(_hwnd_raw: isize) {}

#[cfg(not(windows))]
pub fn apply_pin_mode(_hwnd_raw: isize, _mode: &str) {}

const RUN_SUBKEY: &str = "Software\\Microsoft\\Windows\\CurrentVersion\\Run";
const AUTOSTART_VALUE: &str = "CloudieWeatherWidget";

#[cfg(windows)]
pub fn is_autostart_enabled() -> bool {
    unsafe {
        let subkey = wide_null(RUN_SUBKEY);
        let value_name = wide_null(AUTOSTART_VALUE);
        let mut hkey: HKEY = std::ptr::null_mut();
        if RegOpenKeyExW(HKEY_CURRENT_USER, subkey.as_ptr(), 0, KEY_READ, &mut hkey) != 0 {
            return false;
        }
        let mut data_len: u32 = 0;
        let status = RegQueryValueExW(
            hkey,
            value_name.as_ptr(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            std::ptr::null_mut(),
            &mut data_len,
        );
        RegCloseKey(hkey);
        status == 0 && data_len > 0
    }
}

#[cfg(windows)]
pub fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    unsafe {
        let subkey = wide_null(RUN_SUBKEY);
        let value_name = wide_null(AUTOSTART_VALUE);
        let mut hkey: HKEY = std::ptr::null_mut();
        let open_res = RegOpenKeyExW(HKEY_CURRENT_USER, subkey.as_ptr(), 0, KEY_WRITE, &mut hkey);
        if open_res != 0 {
            return Err(format!("无法打开启动项注册表 (code {open_res})"));
        }

        let res = if enabled {
            let exe = std::env::current_exe().map_err(|e| e.to_string())?;
            let quoted = format!("\"{}\"", exe.display());
            let wide = wide_null(&quoted);
            let bytes = std::slice::from_raw_parts(
                wide.as_ptr() as *const u8,
                wide.len() * std::mem::size_of::<u16>(),
            );
            RegSetValueExW(
                hkey,
                value_name.as_ptr(),
                0,
                REG_SZ,
                bytes.as_ptr(),
                bytes.len() as u32,
            )
        } else {
            let del = RegDeleteValueW(hkey, value_name.as_ptr());
            // ERROR_FILE_NOT_FOUND (2) is fine when disabling
            if del == 2 { 0 } else { del }
        };

        RegCloseKey(hkey);
        if res != 0 {
            return Err(format!("更新开机自启失败 (code {res})"));
        }
        Ok(enabled)
    }
}

#[cfg(not(windows))]
pub fn is_autostart_enabled() -> bool {
    false
}

#[cfg(not(windows))]
pub fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    Ok(enabled)
}
