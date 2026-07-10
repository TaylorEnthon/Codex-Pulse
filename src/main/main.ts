import { app, BrowserWindow, ipcMain, Menu, nativeImage, screen, Tray } from "electron";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppSettings } from "../shared/app-settings.js";
import { applySettingsPatch, nextRefreshDelayMs, SettingsPatch } from "./settings-actions.js";
import { loadSettings, saveSettings } from "./settings-storage.js";
import { createTrayTemplate, createTrayTooltip } from "./tray-menu.js";
import { UsageController } from "./usage-controller.js";
import { MockUsageProvider } from "./usage-provider.js";
import { resolveWindowBounds } from "./window-state.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const controller = new UsageController(new MockUsageProvider());
const hasSingleInstanceLock = app.requestSingleInstanceLock();
let mainWindow: BrowserWindow | undefined;
let tray: Tray | undefined;
let refreshTimer: NodeJS.Timeout | undefined;
let isQuitting = false;
let settings: AppSettings;
const windowSize = { width: 336, height: 390 };
const smokeFileArg = process.argv.find((arg) => arg.startsWith("--codex-pulse-smoke-file="));
const smokeFile = smokeFileArg?.slice("--codex-pulse-smoke-file=".length);

app.whenReady().then(async () => {
  if (!hasSingleInstanceLock) {
    app.quit();
    return;
  }
  settings = await loadSettings(app.getPath("userData"));
  createWindow();
  createTray();
  scheduleRefresh();
  if (process.argv.includes("--codex-pulse-smoke")) {
    if (smokeFile) writeFileSync(smokeFile, "ready", "utf8");
    setTimeout(quitApp, 250);
  }
});

app.on("second-instance", () => {
  showWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  isQuitting = true;
  if (refreshTimer) clearTimeout(refreshTimer);
  tray?.destroy();
  ipcMain.removeHandler("usage:get");
  ipcMain.removeHandler("usage:refresh");
  ipcMain.removeHandler("settings:get");
  ipcMain.removeHandler("settings:update");
  ipcMain.removeHandler("window:minimize");
  ipcMain.removeHandler("window:hide");
  ipcMain.removeHandler("window:close");
  ipcMain.removeHandler("window:toggleAlwaysOnTop");
});

function createWindow(): void {
  const workArea = screen.getPrimaryDisplay().workArea;
  const bounds = resolveWindowBounds(settings, workArea, windowSize);

  mainWindow = new BrowserWindow({
    ...bounds,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: settings.alwaysOnTop,
    skipTaskbar: false,
    transparent: true,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  mainWindow.on("move", () => saveWindowPosition());
  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
  mainWindow.on("closed", () => {
    mainWindow = undefined;
  });
}

function createTray(): void {
  if (tray) return;
  tray = new Tray(nativeImage.createFromDataURL(trayIconDataUrl));
  updateTray();
  tray.on("click", showWindow);
}

function updateTray(): void {
  tray?.setToolTip(createTrayTooltip(controller.current));
  tray?.setContextMenu(Menu.buildFromTemplate(createTrayTemplate(settings, {
    open: showWindow,
    refresh: () => { void pushRefresh(); },
    toggleAlwaysOnTop: () => { void updateSettings({ alwaysOnTop: !settings.alwaysOnTop }); },
    quit: quitApp
  })));
}

ipcMain.handle("usage:get", () => controller.current);
ipcMain.handle("usage:refresh", () => pushRefresh());
ipcMain.handle("settings:get", () => settings);
ipcMain.handle("settings:update", (_event, patch: SettingsPatch) => updateSettings(patch));
ipcMain.handle("window:minimize", () => mainWindow?.minimize());
ipcMain.handle("window:hide", () => mainWindow?.hide());
ipcMain.handle("window:close", () => mainWindow?.hide());
ipcMain.handle("window:toggleAlwaysOnTop", () => {
  const enabled = !mainWindow?.isAlwaysOnTop();
  void updateSettings({ alwaysOnTop: enabled });
  return enabled;
});

async function pushRefresh() {
  const snapshot = await controller.refresh();
  mainWindow?.webContents.send("usage:update", snapshot);
  updateTray();
  scheduleRefresh();
  return snapshot;
}

function scheduleRefresh(): void {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    void pushRefresh();
  }, nextRefreshDelayMs(controller.nextRetryMs, settings));
}

function showWindow(): void {
  if (!mainWindow) createWindow();
  mainWindow?.show();
  mainWindow?.focus();
}

function quitApp(): void {
  isQuitting = true;
  app.quit();
}

function saveWindowPosition(): void {
  const bounds = mainWindow?.getBounds();
  if (!bounds) return;
  settings = { ...settings, windowPosition: { x: bounds.x, y: bounds.y } };
  void saveSettings(app.getPath("userData"), settings);
}

async function updateSettings(patch: SettingsPatch): Promise<AppSettings> {
  const previousInterval = settings.refreshIntervalMinutes;
  settings = applySettingsPatch(settings, patch);
  mainWindow?.setAlwaysOnTop(settings.alwaysOnTop);
  void saveSettings(app.getPath("userData"), settings);
  mainWindow?.webContents.send("settings:update", settings);
  updateTray();
  if (settings.refreshIntervalMinutes !== previousInterval) scheduleRefresh();
  return settings;
}

const trayIconDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIklEQVR42mNk+M9Qz0AEYBxVSF+gGnAwMDAw0A0YGBgAAP//AwB6QgIR8e7tVAAAAABJRU5ErkJggg==";
