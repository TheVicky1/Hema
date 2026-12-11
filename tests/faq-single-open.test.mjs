// Regression test: the HowItWorks FAQ keeps its single-open accordion
// behaviour. Opening one item closes the others; Expand All remains a
// separate toggle (issue #256).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pageSrc = readFileSync(path.join(root, "src/pages/HowItWorksPage.jsx"), "utf8");

test("opening a FAQ item closes the others (single-open accordion)", () => {
  assert.match(
    pageSrc,
    /setOpenFaqs\(\(prev\) => \(prev\.has\(index\) \? new Set\(\) : new Set\(\[index\]\)\)\)/,
    "toggleFaq must replace the open set with only the clicked index",
  );
});

test("Expand All / Collapse All still opens every item", () => {
  assert.match(pageSrc, /new Set\(faqs\.map\(\(_, i\) => i\)\)/);
});
