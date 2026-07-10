import { AppSettings } from "../shared/app-settings.js";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function resolveWindowBounds(settings: AppSettings, workArea: Rect, size: Pick<Rect, "width" | "height">): Rect {
  const fallback = {
    x: workArea.x + workArea.width - size.width - 18,
    y: workArea.y + workArea.height - size.height - 18
  };
  const position = settings.windowPosition ?? fallback;

  return {
    x: clamp(position.x, workArea.x, workArea.x + workArea.width - size.width),
    y: clamp(position.y, workArea.y, workArea.y + workArea.height - size.height),
    width: size.width,
    height: size.height
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
