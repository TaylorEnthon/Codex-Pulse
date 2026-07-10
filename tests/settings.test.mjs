import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { loadSettings, saveSettings } from "../dist/main/settings-storage.js";
import { defaultSettings } from "../dist/shared/app-settings.js";

test("loads default settings when no settings file exists", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "codex-pulse-settings-"));

  assert.deepEqual(await loadSettings(dir), defaultSettings);
});

test("normalizes refresh interval settings", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "codex-pulse-settings-"));
  await writeFile(path.join(dir, "settings.json"), JSON.stringify({ refreshIntervalMinutes: 15 }));
  assert.equal((await loadSettings(dir)).refreshIntervalMinutes, 15);

  await writeFile(path.join(dir, "settings.json"), JSON.stringify({ refreshIntervalMinutes: 2 }));
  assert.equal((await loadSettings(dir)).refreshIntervalMinutes, defaultSettings.refreshIntervalMinutes);
});

test("saves and loads only UI settings", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "codex-pulse-settings-"));
  const settings = {
    windowPosition: { x: 30, y: 40 },
    alwaysOnTop: false,
    collapsed: true,
    refreshIntervalMinutes: 30
  };

  await saveSettings(dir, settings);

  assert.deepEqual(await loadSettings(dir), settings);
  assert.doesNotMatch(await readFile(path.join(dir, "settings.json"), "utf8"), /token|cookie|session|password|secret/i);
});

test("recovers defaults from damaged settings", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "codex-pulse-settings-"));
  await writeFile(path.join(dir, "settings.json"), "{ bad json");

  assert.deepEqual(await loadSettings(dir), defaultSettings);
});
