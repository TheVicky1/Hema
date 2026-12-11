// Regression test: the HowItWorks FAQ keeps its single-open accordion
// behaviour. Opening one item closes the others; Expand All remains a
// separate toggle (issue #256).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { toggleAllFaqsState, toggleFaqState } from "../src/utils/faqToggles.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pageSrc = readFileSync(path.join(root, "src/pages/HowItWorksPage.jsx"), "utf8");

const openFaqIndexes = (state) => [...state].sort((left, right) => left - right);

test("opening a FAQ item closes the previously open item", () => {
  assert.deepEqual(openFaqIndexes(toggleFaqState(new Set([0]), 1)), [1]);
});

test("clicking the open FAQ item closes it", () => {
  assert.deepEqual(openFaqIndexes(toggleFaqState(new Set([1]), 1)), []);
});

test("Expand All opens every FAQ item", () => {
  assert.deepEqual(openFaqIndexes(toggleAllFaqsState(new Set([1]), 3)), [0, 1, 2]);
});

test("Collapse All closes every FAQ item", () => {
  assert.deepEqual(openFaqIndexes(toggleAllFaqsState(new Set([0, 1, 2]), 3)), []);
});

test("the How It Works page uses the tested FAQ transitions", () => {
  assert.match(pageSrc, /setOpenFaqs\(\(prev\) => toggleFaqState\(prev, index\)\)/);
  assert.match(pageSrc, /setOpenFaqs\(\(prev\) => toggleAllFaqsState\(prev, faqs\.length\)\)/);
});
