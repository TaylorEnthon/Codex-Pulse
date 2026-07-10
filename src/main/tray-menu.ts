import type { MenuItemConstructorOptions } from "electron";
import { AppSettings } from "../shared/app-settings.js";
import { CodexUsageSnapshot, formatTime } from "../shared/usage-model.js";

export interface TrayActions {
  open(): void;
  refresh(): void;
  toggleAlwaysOnTop(): void;
  quit(): void;
}

export function createTrayTemplate(settings: AppSettings, actions: TrayActions): MenuItemConstructorOptions[] {
  return [
    { label: "打开 Codex Pulse", click: actions.open },
    { label: "刷新数据", click: actions.refresh },
    { label: "始终置顶", type: "checkbox", checked: settings.alwaysOnTop, click: actions.toggleAlwaysOnTop },
    { type: "separator" },
    { label: "退出应用", click: actions.quit }
  ];
}

export function createTrayTooltip(snapshot: CodexUsageSnapshot): string {
  const source = snapshot.source === "mock" ? "Demo data" : snapshot.source;
  const updated = snapshot.fetchedAt ? `, last updated ${formatTime(snapshot.fetchedAt)}` : "";
  return `Codex Pulse - ${source}${updated}`.slice(0, 80);
}
