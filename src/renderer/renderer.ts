import { CodexUsageSnapshot, formatRelativeReset, formatTime, UsageWindow } from "../shared/usage-model.js";

let snapshot: CodexUsageSnapshot = { status: "loading", source: "mock", windows: [] };
let collapsed = false;
let refreshing = false;
let alwaysOnTop = true;

const app = document.querySelector<HTMLDivElement>("#app");

void boot();

async function boot(): Promise<void> {
  render();
  const settings = await window.codexPulse.getSettings();
  collapsed = settings.collapsed;
  alwaysOnTop = settings.alwaysOnTop;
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
  app.innerHTML = `
    <header class="titlebar">
      <div>
        <h1>Codex Pulse</h1>
        <span class="status status-${snapshot.status}">● ${statusText(snapshot.status)}</span>
      </div>
      <nav>
        <button data-action="refresh" title="刷新" aria-label="刷新">${refreshing ? "…" : "↻"}</button>
        <button data-action="pin" title="置顶" aria-label="置顶">${alwaysOnTop ? "◆" : "◇"}</button>
        <button data-action="minimize" title="最小化" aria-label="最小化">−</button>
        <button data-action="collapse" title="折叠" aria-label="折叠">${collapsed ? "▣" : "▢"}</button>
        <button data-action="close" title="隐藏" aria-label="隐藏">×</button>
      </nav>
    </header>
    ${collapsed ? "" : renderBody(snapshot)}
  `;
}

function renderBody(value: CodexUsageSnapshot): string {
  const windows = value.windows.length > 0
    ? value.windows.map(renderWindow).join("")
    : `<p class="empty">${value.status === "loading" ? "正在获取用量..." : "暂无可显示额度窗口"}</p>`;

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

document.addEventListener("click", (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("button[data-action]") : null;
  const action = button?.dataset.action;
  if (!action) return;

  if (action === "refresh") void refresh();
  if (action === "pin") void window.codexPulse.toggleAlwaysOnTop().then((enabled) => {
    alwaysOnTop = enabled;
    render();
  });
  if (action === "minimize") void window.codexPulse.minimize();
  if (action === "close") void window.codexPulse.close();
  if (action === "collapse") {
    collapsed = !collapsed;
    void window.codexPulse.setCollapsed(collapsed);
    render();
  }
});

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
