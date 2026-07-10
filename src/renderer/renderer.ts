import { AppSettings, defaultSettings, isRefreshInterval } from "../shared/app-settings.js";
import { CodexUsageSnapshot } from "../shared/usage-model.js";
import { AppView, renderAppHtml } from "./view.js";

let snapshot: CodexUsageSnapshot = { status: "loading", source: "mock", windows: [] };
let settings: AppSettings = defaultSettings;
let refreshing = false;
let view: AppView = "main";

const app = document.querySelector<HTMLDivElement>("#app");

void boot();

async function boot(): Promise<void> {
  render();
  settings = await window.codexPulse.getSettings();
  window.codexPulse.onSettingsUpdate((next) => {
    settings = next;
    render();
  });
  window.codexPulse.onUsageUpdate((next) => {
    snapshot = next;
    refreshing = false;
    render();
  });
  snapshot = await window.codexPulse.getUsage();
  render();
  await refresh();
}

async function refresh(): Promise<void> {
  if (refreshing) return;
  refreshing = true;
  render();
  snapshot = await window.codexPulse.refreshUsage();
  refreshing = false;
  render();
}

function render(): void {
  if (!app) return;
  app.innerHTML = renderAppHtml({ snapshot, settings, refreshing, view });
}

document.addEventListener("click", (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("button[data-action]") : null;
  const action = button?.dataset.action;
  if (!action) return;

  if (action === "refresh") void refresh();
  if (action === "settings") {
    view = "settings";
    render();
  }
  if (action === "back") {
    view = "main";
    render();
  }
  if (action === "minimize") void window.codexPulse.minimize();
  if (action === "close") void window.codexPulse.close();
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;

  const setting = target.dataset.setting;
  if (setting === "alwaysOnTop" && target instanceof HTMLInputElement) void updateSettings({ alwaysOnTop: target.checked });
  if (setting === "collapsed" && target instanceof HTMLInputElement) void updateSettings({ collapsed: target.checked });
  if (setting === "refreshIntervalMinutes") {
    const minutes = Number(target.value);
    if (isRefreshInterval(minutes)) void updateSettings({ refreshIntervalMinutes: minutes });
  }
});

async function updateSettings(patch: Partial<AppSettings>): Promise<void> {
  settings = await window.codexPulse.updateSettings(patch);
  render();
}
