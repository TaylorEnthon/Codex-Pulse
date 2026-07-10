export interface AppSettings {
  windowPosition?: {
    x: number;
    y: number;
  };
  alwaysOnTop: boolean;
  collapsed: boolean;
  refreshIntervalMinutes: RefreshIntervalMinutes;
}

export type RefreshIntervalMinutes = 1 | 5 | 15 | 30;
export const refreshIntervalOptions: RefreshIntervalMinutes[] = [1, 5, 15, 30];

export const defaultSettings: AppSettings = {
  alwaysOnTop: true,
  collapsed: false,
  refreshIntervalMinutes: 5
};

export function normalizeSettings(value: unknown): AppSettings {
  if (!isRecord(value)) return { ...defaultSettings };

  const position = isRecord(value.windowPosition)
    && Number.isFinite(value.windowPosition.x)
    && Number.isFinite(value.windowPosition.y)
    ? { x: Number(value.windowPosition.x), y: Number(value.windowPosition.y) }
    : undefined;

  return {
    ...(position ? { windowPosition: position } : {}),
    alwaysOnTop: typeof value.alwaysOnTop === "boolean" ? value.alwaysOnTop : defaultSettings.alwaysOnTop,
    collapsed: typeof value.collapsed === "boolean" ? value.collapsed : defaultSettings.collapsed,
    refreshIntervalMinutes: isRefreshInterval(value.refreshIntervalMinutes)
      ? value.refreshIntervalMinutes
      : defaultSettings.refreshIntervalMinutes
  };
}

export function isRefreshInterval(value: unknown): value is RefreshIntervalMinutes {
  return typeof value === "number" && refreshIntervalOptions.includes(value as RefreshIntervalMinutes);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
