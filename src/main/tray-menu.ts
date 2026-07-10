import type { MenuItemConstructorOptions } from "electron";

export interface TrayActions {
  open(): void;
  refresh(): void;
  quit(): void;
}

export function createTrayTemplate(actions: TrayActions): MenuItemConstructorOptions[] {
  return [
    { label: "打开 Codex Pulse", click: actions.open },
    { label: "刷新数据", click: actions.refresh },
    { type: "separator" },
    { label: "退出应用", click: actions.quit }
  ];
}
