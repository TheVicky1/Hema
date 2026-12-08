// Blood type pills show a live count of available donors per group, with an
// accessible label such as "O positive, 3 donors available".
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { countAvailableByGroup } from "../src/utils/donorCounts.js";

const src = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");

test("available donor counts include group counts and the All total", () => {
  const groups = ["All", "A+", "O+"];
  const counts = countAvailableByGroup(
    [
      { bloodGroup: "A+", available: true },
      { bloodGroup: "O+", available: true },
      { bloodGroup: "A+", available: false },
      { bloodGroup: "AB-", available: true },
    ],
    groups,
  );

  assert.deepEqual(counts, { All: 3, "A+": 1, "O+": 1 });
  assert.match(src, /countAvailableByGroup\(donors, BLOOD_GROUPS\)/, "page does not use the tested count helper");
});

test("each blood type pill renders its count and an accessible label", () => {
  const pills = src.match(/<button\s+key=\{bg\}[\s\S]*?<\/button>/);
  assert.ok(pills, "blood type pill button not found");
  assert.match(pills[0], /className="pill-count"/, "count badge missing from pill");
  assert.match(pills[0], /aria-label=\{loading \? spoken : `\$\{spoken\}, \$\{count\} /, "aria-label with count missing from pill");
  assert.match(src, /aria-label=\{loading \? spoken :/, "loading pills should not announce an unknown count");
  assert.match(src, /!loading \&\& <span className="pill-count"/, "loading pills should hide the count");
});
