import { contextBridge, ipcRenderer } from "electron";
import { AppSettings } from "../shared/app-settings.js";
import { CodexUsageSnapshot } from "../shared/usage-model.js";

const api = {
  getUsage: (): Promise<CodexUsageSnapshot> => ipcRenderer.invoke("usage:get"),
  refreshUsage: (): Promise<CodexUsageSnapshot> => ipcRenderer.invoke("usage:refresh"),
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke("settings:get"),
  setCollapsed: (collapsed: boolean): Promise<AppSettings> => ipcRenderer.invoke("settings:setCollapsed", collapsed),
  minimize: (): Promise<void> => ipcRenderer.invoke("window:minimize"),
  hide: (): Promise<void> => ipcRenderer.invoke("window:hide"),
  close: (): Promise<void> => ipcRenderer.invoke("window:close"),
  toggleAlwaysOnTop: (): Promise<boolean> => ipcRenderer.invoke("window:toggleAlwaysOnTop"),
  onUsageUpdate: (callback: (snapshot: CodexUsageSnapshot) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, snapshot: CodexUsageSnapshot) => callback(snapshot);
    ipcRenderer.on("usage:update", listener);
    return () => ipcRenderer.off("usage:update", listener);
  }
};

contextBridge.exposeInMainWorld("codexPulse", api);

export type CodexPulseApi = typeof api;
