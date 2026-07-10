import test from "node:test";
import assert from "node:assert/strict";

import { applySettingsPatch, nextRefreshDelayMs, refreshIntervalMs } from "../dist/main/settings-actions.js";
import { defaultSettings } from "../dist/shared/app-settings.js";

test("updates allowed settings and rejects unsafe refresh intervals", () => {
  assert.equal(applySettingsPatch(defaultSettings, { refreshIntervalMinutes: 15 }).refreshIntervalMinutes, 15);
  assert.equal(applySettingsPatch(defaultSettings, { refreshIntervalMinutes: 2 }).refreshIntervalMinutes, defaultSettings.refreshIntervalMinutes);
  assert.equal(refreshIntervalMs({ ...defaultSettings, refreshIntervalMinutes: 30 }), 30 * 60 * 1000);
  assert.equal(nextRefreshDelayMs(10 * 60 * 1000, { ...defaultSettings, refreshIntervalMinutes: 1 }), 10 * 60 * 1000);
});

test("does not copy sensitive or unknown fields into settings", () => {
  const settings = applySettingsPatch(defaultSettings, {
    collapsed: true,
    token: "secret",
    cookie: "session"
  });

  assert.deepEqual(Object.keys(settings).sort(), ["alwaysOnTop", "collapsed", "refreshIntervalMinutes"].sort());
  assert.equal(settings.collapsed, true);
});
