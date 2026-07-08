import { CodexUsageSnapshot, normalizeSnapshot, safeErrorMessage } from "../shared/usage-model.js";
import { UsageProvider } from "./usage-provider.js";

export class UsageController {
  private snapshot: CodexUsageSnapshot = { status: "loading", source: "mock", windows: [] };
  private inflight?: Promise<CodexUsageSnapshot>;
  private retryMs: number;

  constructor(
    private readonly provider: UsageProvider,
    private readonly refreshMs = 5 * 60 * 1000
  ) {
    this.retryMs = refreshMs;
  }

  get current(): CodexUsageSnapshot {
    return this.snapshot;
  }

  refresh(): Promise<CodexUsageSnapshot> {
    if (this.inflight) return this.inflight;

    this.inflight = this.provider.getUsage()
      .then((snapshot) => {
        this.retryMs = this.refreshMs;
        this.snapshot = normalizeSnapshot({ ...snapshot, status: "ready", usingCache: false });
        return this.snapshot;
      })
      .catch(() => {
        this.retryMs = Math.min(this.retryMs * 2, 30 * 60 * 1000);
        this.snapshot = this.snapshot.windows.length > 0
          ? { ...this.snapshot, status: "stale", usingCache: true, errorMessage: safeErrorMessage() }
          : { status: "error", source: "mock", windows: [], usingCache: false, errorMessage: "暂时无法获取用量。" };
        return this.snapshot;
      })
      .finally(() => {
        this.inflight = undefined;
      });

    return this.inflight;
  }

  get nextRetryMs(): number {
    return this.retryMs;
  }
}
