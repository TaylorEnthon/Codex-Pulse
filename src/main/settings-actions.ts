import { AppSettings, isRefreshInterval, normalizeSettings } from "../shared/app-settings.js";

export type SettingsPatch = Partial<AppSettings>;

export function applySettingsPatch(current: AppSettings, patch: SettingsPatch): AppSettings {
  return normalizeSettings({
    ...current,
    windowPosition: patch.windowPosition ?? current.windowPosition,
    alwaysOnTop: typeof patch.alwaysOnTop === "boolean" ? patch.alwaysOnTop : current.alwaysOnTop,
    collapsed: typeof patch.collapsed === "boolean" ? patch.collapsed : current.collapsed,
    refreshIntervalMinutes: isRefreshInterval(patch.refreshIntervalMinutes)
      ? patch.refreshIntervalMinutes
      : current.refreshIntervalMinutes
  });
}

export function refreshIntervalMs(settings: AppSettings): number {
  return settings.refreshIntervalMinutes * 60 * 1000;
}

export function nextRefreshDelayMs(providerDelayMs: number, settings: AppSettings): number {
  return Math.max(providerDelayMs, refreshIntervalMs(settings));
}
