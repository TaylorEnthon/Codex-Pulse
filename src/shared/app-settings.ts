export interface AppSettings {
  windowPosition?: {
    x: number;
    y: number;
  };
  alwaysOnTop: boolean;
  collapsed: boolean;
}

export const defaultSettings: AppSettings = {
  alwaysOnTop: true,
  collapsed: false
};

export function normalizeSettings(value: unknown): AppSettings {
  if (!isRecord(value)) return { ...defaultSettings };

  const position = isRecord(value.windowPosition)
    && Number.isFinite(value.windowPosition.x)
    && Number.isFinite(value.windowPosition.y)
    ? { x: Number(value.windowPosition.x), y: Number(value.windowPosition.y) }
    : undefined;

  return {
    windowPosition: position,
    alwaysOnTop: typeof value.alwaysOnTop === "boolean" ? value.alwaysOnTop : defaultSettings.alwaysOnTop,
    collapsed: typeof value.collapsed === "boolean" ? value.collapsed : defaultSettings.collapsed
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
