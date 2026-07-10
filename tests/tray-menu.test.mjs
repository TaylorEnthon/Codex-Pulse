import test from "node:test";
import assert from "node:assert/strict";

import { createTrayTemplate } from "../dist/main/tray-menu.js";

test("tray menu exposes open refresh and quit actions", () => {
  const calls = [];
  const template = createTrayTemplate({
    open: () => calls.push("open"),
    refresh: () => calls.push("refresh"),
    quit: () => calls.push("quit")
  });

  assert.deepEqual(template.map((item) => item.label ?? item.type), ["打开 Codex Pulse", "刷新数据", "separator", "退出应用"]);
  template[0].click?.(undefined, undefined, undefined);
  template[1].click?.(undefined, undefined, undefined);
  template[3].click?.(undefined, undefined, undefined);
  assert.deepEqual(calls, ["open", "refresh", "quit"]);
});
