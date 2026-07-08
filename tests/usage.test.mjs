import test from "node:test";
import assert from "node:assert/strict";

import { formatRelativeReset, normalizeSnapshot, normalizeUsageWindow, safeErrorMessage } from "../dist/shared/usage-model.js";
import { UsageController } from "../dist/main/usage-controller.js";

test("normalizes quota percentages and abnormal fields", () => {
  assert.equal(normalizeUsageWindow({ id: "zero", label: "Zero", used: 0, limit: 0 }).remainingPercent, undefined);
  assert.equal(normalizeUsageWindow({ id: "half", label: "Half", used: 5, limit: 10 }).remainingPercent, 50);
  assert.equal(normalizeUsageWindow({ id: "over", label: "Over", used: 15, limit: 10 }).remainingPercent, 0);
  assert.deepEqual(normalizeSnapshot({ status: "ready", source: "mock", windows: undefined }).windows, []);
});

test("formats invalid and past reset times safely", () => {
  const now = new Date("2026-07-08T00:00:00.000Z");

  assert.equal(formatRelativeReset("2026-07-08T01:32:00.000Z", now), "1小时32分钟后重置");
  assert.equal(formatRelativeReset("bad-date", now), "重置时间未知");
  assert.equal(formatRelativeReset("2026-07-07T23:00:00.000Z", now), "等待重置");
});

test("keeps cache on provider failure and avoids duplicate refreshes", async () => {
  let calls = 0;
  const provider = {
    async getUsage() {
      calls += 1;
      if (calls === 1) {
        return {
          status: "ready",
          source: "mock",
          windows: [{ id: "five-hour", label: "5小时额度", used: 2, limit: 10 }],
          fetchedAt: "2026-07-08T00:00:00.000Z"
        };
      }
      throw new Error("token=secret-cookie");
    }
  };
  const controller = new UsageController(provider, 300000);

  await controller.refresh();
  const first = controller.refresh();
  const second = controller.refresh();

  assert.equal(first, second);
  await first;
  assert.equal(calls, 2);
  assert.equal(controller.current.status, "stale");
  assert.equal(controller.current.usingCache, true);
  assert.equal(controller.current.windows[0].remainingPercent, 80);
  assert.doesNotMatch(controller.current.errorMessage, /secret|token|cookie/i);
});

test("security helper never exposes raw sensitive errors", () => {
  assert.doesNotMatch(safeErrorMessage(), /token|cookie|password|secret/i);
});
