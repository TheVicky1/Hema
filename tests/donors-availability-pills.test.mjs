// Blood type pills show a live count of available donors per group, with an
// accessible label such as "O positive, 3 donors available".
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");

test("available donor counts per blood group are derived with useMemo", () => {
  assert.match(src, /const availableByGroup = useMemo\(/, "availableByGroup memo missing");
  assert.match(src, /if \(!d\.available\) continue;/, "counts do not filter on d.available");
});

test("each blood type pill renders its count and an accessible label", () => {
  const pills = src.match(/<button\s+key=\{bg\}[\s\S]*?<\/button>/);
  assert.ok(pills, "blood type pill button not found");
  assert.match(pills[0], /className="pill-count"/, "count badge missing from pill");
  assert.match(pills[0], /aria-label=\{`\$\{spoken\}, \$\{count\} /, "aria-label with count missing from pill");
});
