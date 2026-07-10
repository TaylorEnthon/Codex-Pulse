import test from "node:test";
import assert from "node:assert/strict";

import { createTrayTemplate, createTrayTooltip } from "../dist/main/tray-menu.js";
import { defaultSettings } from "../dist/shared/app-settings.js";

test("tray menu exposes open refresh pin state and quit actions", () => {
  const calls = [];
  const template = createTrayTemplate(defaultSettings, {
    open: () => calls.push("open"),
    refresh: () => calls.push("refresh"),
    toggleAlwaysOnTop: () => calls.push("pin"),
    quit: () => calls.push("quit")
  });

  assert.deepEqual(template.map((item) => item.label ?? item.type), ["打开 Codex Pulse", "刷新数据", "始终置顶", "separator", "退出应用"]);
  assert.equal(template[2].checked, true);
  template[0].click?.(undefined, undefined, undefined);
  template[1].click?.(undefined, undefined, undefined);
  template[2].click?.(undefined, undefined, undefined);
  template[4].click?.(undefined, undefined, undefined);
  assert.deepEqual(calls, ["open", "refresh", "pin", "quit"]);
});

test("tray tooltip stays short and safe", () => {
  const tooltip = createTrayTooltip({
    status: "ready",
    source: "mock",
    windows: [],
    fetchedAt: "2026-07-10T12:31:00.000Z"
  });

  assert.match(tooltip, /Codex Pulse/);
  assert.match(tooltip, /Demo data/);
  assert.ok(tooltip.length <= 80);
  assert.doesNotMatch(tooltip, /token|cookie|session|password/i);
});
