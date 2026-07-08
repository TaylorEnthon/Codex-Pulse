export type UsageStatus = "loading" | "ready" | "stale" | "error";
export type UsageSource = "mock" | "official-cli" | "local-provider";

export interface UsageWindow {
  id: string;
  label: string;
  used?: number;
  limit?: number;
  remaining?: number;
  remainingPercent?: number;
  resetAt?: string;
}

export interface CodexUsageSnapshot {
  status: UsageStatus;
  source: UsageSource;
  accountLabel?: string;
  windows: UsageWindow[];
  fetchedAt?: string;
  errorMessage?: string;
  usingCache?: boolean;
}

export function normalizeUsageWindow(window: UsageWindow): UsageWindow {
  let remainingPercent = finiteNumber(window.remainingPercent);

  if (remainingPercent === undefined && finiteNumber(window.remaining) !== undefined && finiteNumber(window.limit) !== undefined && Number(window.limit) > 0) {
    remainingPercent = (Number(window.remaining) / Number(window.limit)) * 100;
  }

  if (remainingPercent === undefined && finiteNumber(window.used) !== undefined && finiteNumber(window.limit) !== undefined && Number(window.limit) > 0) {
    remainingPercent = 100 - (Number(window.used) / Number(window.limit)) * 100;
  }

  return {
    ...window,
    remainingPercent: remainingPercent === undefined ? undefined : clampPercent(remainingPercent)
  };
}

export function normalizeSnapshot(snapshot: CodexUsageSnapshot): CodexUsageSnapshot {
  return {
    ...snapshot,
    windows: Array.isArray(snapshot.windows) ? snapshot.windows.map(normalizeUsageWindow) : []
  };
}

export function formatRelativeReset(resetAt: string | undefined, now = new Date()): string {
  if (!resetAt) return "重置时间未知";

  const reset = new Date(resetAt);
  if (Number.isNaN(reset.valueOf())) return "重置时间未知";

  const minutes = Math.ceil((reset.getTime() - now.getTime()) / 60000);
  if (minutes <= 0) return "等待重置";

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours > 0 && rest > 0) return `${hours}小时${rest}分钟后重置`;
  if (hours > 0) return `${hours}小时后重置`;
  return `${rest}分钟后重置`;
}

export function formatTime(iso: string | undefined): string {
  if (!iso) return "尚未更新";
  const date = new Date(iso);
  if (Number.isNaN(date.valueOf())) return "更新时间未知";
  return date.toLocaleTimeString("zh-CN", { hour12: false });
}

export function safeErrorMessage(): string {
  return "暂时无法刷新用量，已保留最近一次成功数据。";
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}
