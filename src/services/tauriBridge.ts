import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { PinMode, SavedCity, WidgetSettings } from "../types/weather";

const BROWSER_SETTINGS_KEY = "cloudie_browser_settings_v1";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const DEFAULT_SETTINGS: WidgetSettings = {
  x: null,
  y: null,
  pinMode: "desktop",
  locked: false,
  opacity: 0.96,
  city: null,
};

export interface SettingsPatch {
  x?: number;
  y?: number;
  pinMode?: PinMode;
  locked?: boolean;
  opacity?: number;
  city?: SavedCity;
}

export async function getSettings(): Promise<WidgetSettings> {
  if (!isTauriRuntime()) {
    try {
      const raw = localStorage.getItem(BROWSER_SETTINGS_KEY);
      if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<WidgetSettings>) };
    } catch {
      // ignore
    }
    return { ...DEFAULT_SETTINGS };
  }
  return invoke<WidgetSettings>("get_settings");
}

export async function updateSettings(patch: SettingsPatch): Promise<WidgetSettings> {
  if (!isTauriRuntime()) {
    const prev = await getSettings();
    const next: WidgetSettings = { ...prev, ...patch };
    try {
      localStorage.setItem(BROWSER_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    return next;
  }
  return invoke<WidgetSettings>("update_settings", { patch });
}

export async function resizeWidget(width: number, height: number): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("resize_widget", { width, height });
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauriRuntime()) return;
  await getCurrentWindow().startDragging();
}

export async function subscribeTrayEvents(handlers: {
  onSettingsChanged: (settings: WidgetSettings) => void;
  onToggleExpand: () => void;
  onRefresh: () => void;
  onPoke: () => void;
}): Promise<UnlistenFn> {
  if (!isTauriRuntime()) {
    return () => {};
  }

  const unlisteners = await Promise.all([
    listen<WidgetSettings>("settings-changed", (e) => handlers.onSettingsChanged(e.payload)),
    listen("tray-toggle-expand", () => handlers.onToggleExpand()),
    listen("tray-refresh", () => handlers.onRefresh()),
    listen("tray-poke", () => handlers.onPoke()),
  ]);

  return () => {
    unlisteners.forEach((fn) => fn());
  };
}
