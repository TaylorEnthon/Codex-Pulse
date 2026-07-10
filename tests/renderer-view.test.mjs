import test from "node:test";
import assert from "node:assert/strict";

import { renderAppHtml } from "../dist/renderer/view.js";
import { defaultSettings } from "../dist/shared/app-settings.js";

const snapshot = {
  status: "ready",
  source: "mock",
  windows: [],
  fetchedAt: "2026-07-10T12:31:05.000Z"
};

test("main view includes a settings button", () => {
  const html = renderAppHtml({ snapshot, settings: defaultSettings, refreshing: false, view: "main" });

  assert.match(html, /data-action="settings"/);
});

test("settings view shows mock data notice and refresh interval options", () => {
  const html = renderAppHtml({ snapshot, settings: defaultSettings, refreshing: false, view: "settings" });

  assert.match(html, /Settings/);
  assert.match(html, /Mock Preview/);
  assert.match(html, /不代表真实 Codex 账号额度/);
  assert.match(html, /1 分钟/);
  assert.match(html, /30 分钟/);
  assert.match(html, /data-action="back"/);
});

test("collapsed view still shows core quota and mock source", () => {
  const html = renderAppHtml({
    snapshot: {
      ...snapshot,
      windows: [{ id: "five-hour", label: "5小时额度", remainingPercent: 78 }]
    },
    settings: { ...defaultSettings, collapsed: true },
    refreshing: false,
    view: "main"
  });

  assert.match(html, /剩余 78%/);
  assert.match(html, /Mock Preview/);
  assert.match(html, /data-action="settings"/);
});

test("stale error and empty states use friendly copy", () => {
  assert.match(renderAppHtml({
    snapshot: { status: "stale", source: "mock", windows: [], usingCache: true },
    settings: defaultSettings,
    refreshing: false,
    view: "main"
  }), /正在显示上一次成功数据/);

  assert.match(renderAppHtml({
    snapshot: { status: "error", source: "mock", windows: [], errorMessage: "x" },
    settings: defaultSettings,
    refreshing: false,
    view: "main"
  }), /暂时无法获取用量/);

  assert.match(renderAppHtml({
    snapshot: { status: "ready", source: "mock", windows: [] },
    settings: defaultSettings,
    refreshing: false,
    view: "main"
  }), /当前没有可展示额度窗口/);
});
