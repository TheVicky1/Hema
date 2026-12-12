import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/BecomeDonorPage.jsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");

test("BecomeDonorPage defines INITIAL_FORM and a Reset Form button", () => {
  assert.match(page, /const INITIAL_FORM = \{/, "must define INITIAL_FORM constant");
  assert.match(page, /type="button"[\s\S]*?onClick=\{handleReset\}[\s\S]*?Reset Form/, "must render a Reset Form button");
  assert.match(page, /disabled=\{loading \|\| !hasFormChanges\}/, "Reset Form must be disabled while loading or pristine");
  assert.match(page, /setForm\(\{ \.\.\.INITIAL_FORM \}\);\s*setErrors\(\{\}\);/, "resetForm must clear form fields and validation errors");
});

test("App.css defines responsive .form-actions layout", () => {
  assert.match(css, /\.form-actions\s*\{/, "missing .form-actions rule");
  assert.match(css, /\.form-actions \.form-submit\s*\{/, "missing .form-actions .form-submit rule");
});
