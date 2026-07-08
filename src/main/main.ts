import { app, BrowserWindow, ipcMain, Menu, nativeImage, screen, Tray } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { UsageController } from "./usage-controller.js";
import { MockUsageProvider } from "./usage-provider.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const controller = new UsageController(new MockUsageProvider());
let mainWindow: BrowserWindow | undefined;
let tray: Tray | undefined;
let refreshTimer: NodeJS.Timeout | undefined;
let isQuitting = false;

app.whenReady().then(() => {
  createWindow();
  createTray();
  scheduleRefresh();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (refreshTimer) clearTimeout(refreshTimer);
});

function createWindow(): void {
  const size = { width: 336, height: 390 };
  const workArea = screen.getPrimaryDisplay().workArea;

  mainWindow = new BrowserWindow({
    ...size,
    x: workArea.x + workArea.width - size.width - 18,
    y: workArea.y + workArea.height - size.height - 18,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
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
  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray(): void {
  tray = new Tray(nativeImage.createFromDataURL(trayIconDataUrl));
  tray.setToolTip("Codex Pulse Desktop");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "显示悬浮窗", click: () => mainWindow?.show() },
    { label: "手动刷新", click: () => pushRefresh() },
    { type: "separator" },
    { label: "退出", click: () => { isQuitting = true; app.quit(); } }
  ]));
  tray.on("click", () => mainWindow?.show());
}

ipcMain.handle("usage:get", () => controller.current);
ipcMain.handle("usage:refresh", () => pushRefresh());
ipcMain.handle("window:minimize", () => mainWindow?.minimize());
ipcMain.handle("window:hide", () => mainWindow?.hide());
ipcMain.handle("window:close", () => mainWindow?.hide());
ipcMain.handle("window:toggleAlwaysOnTop", () => {
  const enabled = !mainWindow?.isAlwaysOnTop();
  mainWindow?.setAlwaysOnTop(enabled);
  return enabled;
});

async function pushRefresh() {
  const snapshot = await controller.refresh();
  mainWindow?.webContents.send("usage:update", snapshot);
  scheduleRefresh();
  return snapshot;
}

function scheduleRefresh(): void {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    void pushRefresh();
  }, controller.nextRetryMs);
}

const trayIconDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIklEQVR42mNk+M9Qz0AEYBxVSF+gGnAwMDAw0A0YGBgAAP//AwB6QgIR8e7tVAAAAABJRU5ErkJggg==";
