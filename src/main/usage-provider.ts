import { CodexUsageSnapshot, normalizeSnapshot } from "../shared/usage-model.js";

export interface UsageProvider {
  getUsage(): Promise<CodexUsageSnapshot>;
}

export class MockUsageProvider implements UsageProvider {
  async getUsage(): Promise<CodexUsageSnapshot> {
    const now = new Date();

    return normalizeSnapshot({
      status: "ready",
      source: "mock",
      accountLabel: "Mock preview",
      fetchedAt: now.toISOString(),
      usingCache: false,
      windows: [
        {
          id: "five-hour",
          label: "5小时额度",
          used: 3,
          limit: 14,
          resetAt: new Date(now.getTime() + 92 * 60 * 1000).toISOString()
        },
        {
          id: "weekly",
          label: "每周额度",
          used: 42,
          limit: 100,
          resetAt: nextMonday(now).toISOString()
        }
      ]
    });
  }
}

function nextMonday(now: Date): Date {
  const next = new Date(now);
  const day = next.getDay() || 7;
  next.setDate(next.getDate() + (8 - day));
  next.setHours(0, 0, 0, 0);
  return next;
}
