import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("provider contract documents allowed and forbidden data boundaries", async () => {
  const doc = await readFile("docs/provider-contract.md", "utf8");

  assert.match(doc, /UsageProvider/);
  assert.match(doc, /CodexUsageSnapshot/);
  assert.match(doc, /Mock Preview/);
  assert.match(doc, /Demo Data/);
  assert.match(doc, /禁止/);
  assert.match(doc, /Cookie 抓取/);
});
