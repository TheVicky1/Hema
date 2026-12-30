import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../vite.config.js";

test("production build splits stable dependencies into their own chunks", () => {
  const groups = config.build.rollupOptions.output.codeSplitting.groups;
  assert.deepEqual(
    groups.map((g) => g.name),
    ["react-vendor", "icons"]
  );
  assert.ok(groups[0].test.test("node_modules/react/index.js"));
  assert.ok(groups[0].test.test("node_modules/react-dom/client.js"));
  assert.ok(groups[0].test.test("node_modules/react-router-dom/index.js"));
  assert.ok(groups[1].test.test("node_modules/lucide-react/dist/esm/lucide-react.js"));
});
