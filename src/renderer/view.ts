import { AppSettings, refreshIntervalOptions } from "../shared/app-settings.js";
import { CodexUsageSnapshot, formatRelativeReset, formatTime, UsageWindow } from "../shared/usage-model.js";

export type AppView = "main" | "settings";

export interface RenderState {
  snapshot: CodexUsageSnapshot;
  settings: AppSettings;
  refreshing: boolean;
  view: AppView;
}

export function renderAppHtml(state: RenderState): string {
  return `
    <header class="titlebar">
      <div>
        <h1>${state.view === "settings" ? "Settings" : "Codex Pulse"}</h1>
        <span class="status status-${state.snapshot.status}">● ${statusText(state.snapshot.status)}</span>
      </div>
      <nav>
        ${state.view === "settings" ? `<button data-action="back" title="返回" aria-label="返回">←</button>` : ""}
        <button data-action="refresh" title="刷新" aria-label="刷新">${state.refreshing ? "…" : "↻"}</button>
        <button data-action="settings" title="设置" aria-label="设置">⚙</button>
        <button data-action="minimize" title="最小化" aria-label="最小化">−</button>
        <button data-action="close" title="隐藏" aria-label="隐藏">×</button>
      </nav>
    </header>
    ${state.view === "settings" ? renderSettings(state) : renderMain(state)}
  `;
}

function renderMain(state: RenderState): string {
  if (state.settings.collapsed) return renderCollapsed(state.snapshot);
  return renderBody(state.snapshot);
}

function renderCollapsed(value: CodexUsageSnapshot): string {
  const percent = bestRemainingPercent(value);
  return `
    <main class="collapsed-summary">
      <strong>${percent === undefined ? "额度不可用" : `剩余 ${percent}%`}</strong>
      <span>${value.source === "mock" ? "Mock Preview" : escapeHtml(value.source)}</span>
    </main>
  `;
}

function renderSettings(state: RenderState): string {
  const option = (minutes: number) => `
    <option value="${minutes}" ${state.settings.refreshIntervalMinutes === minutes ? "selected" : ""}>${minutes} 分钟</option>
  `;

  return `
    <main class="settings-list">
      <label class="setting-row">
        <span><b>始终置顶</b><small>窗口保持在其他窗口上方</small></span>
        <input type="checkbox" data-setting="alwaysOnTop" ${state.settings.alwaysOnTop ? "checked" : ""}>
      </label>
      <label class="setting-row">
        <span><b>折叠显示</b><small>只保留标题栏和快捷操作</small></span>
        <input type="checkbox" data-setting="collapsed" ${state.settings.collapsed ? "checked" : ""}>
      </label>
      <label class="setting-row">
        <span><b>Refresh interval</b><small>禁止低于 1 分钟的高频刷新</small></span>
        <select data-setting="refreshIntervalMinutes">
          ${refreshIntervalOptions.map(option).join("")}
        </select>
      </label>
      <section class="source-note">
        <b>Data Source</b>
        <strong>Mock Preview</strong>
        <p>当前为演示数据，不代表真实 Codex 账号额度。</p>
      </section>
      <button class="wide-button" data-action="back">Back</button>
    </main>
  `;
}

function renderBody(value: CodexUsageSnapshot): string {
  const windows = value.windows.length > 0
    ? value.windows.map(renderWindow).join("")
    : `<p class="empty">${emptyCopy(value)}</p>`;

  return `
    <main class="quota-list">${windows}</main>
    <footer class="footer">
      <span><b>Data Source</b>${value.source === "mock" ? "Mock Preview / Demo Data" : escapeHtml(value.source)}</span>
      <span><b>Last Update</b>${escapeHtml(formatTime(value.fetchedAt))}</span>
      <span><b>Status</b>${escapeHtml(statusText(value.status))}${value.usingCache ? " / 缓存" : ""}</span>
      ${value.errorMessage ? `<strong>${escapeHtml(value.errorMessage)}</strong>` : ""}
    </footer>
  `;
}

function emptyCopy(value: CodexUsageSnapshot): string {
  if (value.status === "loading") return "正在获取用量...";
  if (value.status === "stale") return "正在显示上一次成功数据";
  if (value.status === "error") return "暂时无法获取用量";
  return "当前没有可展示额度窗口";
}

function bestRemainingPercent(value: CodexUsageSnapshot): number | undefined {
  return value.windows.find((window) => typeof window.remainingPercent === "number")?.remainingPercent;
}

function renderWindow(window: UsageWindow): string {
  const percent = window.remainingPercent;
  const hasPercent = typeof percent === "number";
  const tone = !hasPercent ? "neutral" : percent <= 10 ? "danger" : percent <= 30 ? "warn" : "ok";
  const usage = typeof window.used === "number" && typeof window.limit === "number"
    ? `已用 ${window.used}/${window.limit}`
    : "使用量未知";

  return `
    <article class="quota tone-${tone}">
      <div class="quota-head">
        <h2>${escapeHtml(window.label)}</h2>
        <strong>${hasPercent ? `剩余 ${percent}%` : "不可用"}</strong>
      </div>
      <div class="meter"><span style="width:${hasPercent ? percent : 0}%"></span></div>
      <div class="quota-meta">
        <span>${escapeHtml(usage)}</span>
        <span>${escapeHtml(formatRelativeReset(window.resetAt))}</span>
      </div>
    </article>
  `;
}

function statusText(status: CodexUsageSnapshot["status"]): string {
  return {
    loading: "获取中",
    ready: "已连接",
    stale: "数据过期",
    error: "获取失败"
  }[status];
}

function escapeHtml(value: unknown): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}
