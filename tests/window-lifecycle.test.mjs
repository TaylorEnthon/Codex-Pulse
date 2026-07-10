import test from "node:test";
import assert from "node:assert/strict";

import { resolveWindowBounds } from "../dist/main/window-state.js";
import { defaultSettings } from "../dist/shared/app-settings.js";

test("restores saved window position inside the work area", () => {
  const bounds = resolveWindowBounds(
    { ...defaultSettings, windowPosition: { x: 100, y: 120 } },
    { x: 0, y: 0, width: 1920, height: 1080 },
    { width: 336, height: 390 }
  );

  assert.deepEqual(bounds, { x: 100, y: 120, width: 336, height: 390 });
});

test("uses bottom-right defaults without saved position", () => {
  const bounds = resolveWindowBounds(defaultSettings, { x: 0, y: 0, width: 1000, height: 800 }, { width: 300, height: 400 });

  assert.deepEqual(bounds, { x: 682, y: 382, width: 300, height: 400 });
});

test("clamps damaged saved position into the visible work area", () => {
  const bounds = resolveWindowBounds(
    { ...defaultSettings, windowPosition: { x: -999, y: 9999 } },
    { x: 10, y: 20, width: 500, height: 500 },
    { width: 300, height: 200 }
  );

  assert.deepEqual(bounds, { x: 10, y: 320, width: 300, height: 200 });
});
