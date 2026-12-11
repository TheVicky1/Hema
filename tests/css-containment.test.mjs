// Guards the CSS containment rules in App.css: off-screen donor cards and FAQ
// items skip layout/paint via content-visibility, wave backgrounds isolate
// layout/style, and print output always shows every donor card.
//
// Each check resolves the cascade for the selector across every rule in the
// file (including selector lists and nested media blocks), so a later rule
// that overrides or removes a declaration fails the test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");

// Ignore examples in comments, then separate every print block from the
// screen cascade and combine their contents for the print assertions.
const uncommentedCss = css.replace(/\/\*[\s\S]*?\*\//g, "");
const printRule = /@media\s+print\s*\{/g;
let screenCss = "";
let printCss = "";
let cursor = 0;

for (const match of uncommentedCss.matchAll(printRule)) {
  const openBrace = match.index + match[0].lastIndexOf("{");
  let depth = 1;
  let closeBrace = openBrace + 1;

  while (depth > 0 && closeBrace < uncommentedCss.length) {
    if (uncommentedCss[closeBrace] === "{") depth++;
    if (uncommentedCss[closeBrace] === "}") depth--;
    closeBrace++;
  }

  assert.equal(depth, 0, "@media print block must be closed");
  screenCss += uncommentedCss.slice(cursor, match.index);
  printCss += `${uncommentedCss.slice(openBrace + 1, closeBrace - 1)}\n`;
  cursor = closeBrace;
}

screenCss += uncommentedCss.slice(cursor);

// Last-wins declarations for `selector` across all rules in `source`.
function declarations(source, selector) {
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const decls = new Map();
  for (const match of stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(",").map((s) => s.trim());
    if (!selectors.includes(selector)) continue;
    for (const decl of match[2].split(";")) {
      const colon = decl.indexOf(":");
      if (colon === -1) continue;
      decls.set(decl.slice(0, colon).trim(), decl.slice(colon + 1).trim());
    }
  }
  return decls;
}

test("donor cards and FAQ items use content-visibility: auto with intrinsic sizes", () => {
  const donor = declarations(screenCss, ".donor-card");
  assert.equal(donor.get("content-visibility"), "auto", ".donor-card must use content-visibility: auto");
  assert.equal(donor.get("contain-intrinsic-size"), "auto 260px", ".donor-card must set contain-intrinsic-size: auto 260px");

  const faq = declarations(screenCss, ".faq-item");
  assert.equal(faq.get("content-visibility"), "auto", ".faq-item must use content-visibility: auto");
  assert.equal(faq.get("contain-intrinsic-size"), "auto 72px", ".faq-item must set contain-intrinsic-size: auto 72px");
});

test("wave background isolates layout and style", () => {
  const wave = declarations(screenCss, ".wave-bg");
  assert.equal(wave.get("contain"), "layout style", ".wave-bg must use contain: layout style");
});

test("print styles reset content-visibility on donor cards", () => {
  assert.ok(printCss, "@media print block is missing from App.css");
  const printDonor = declarations(printCss, ".donor-card");
  assert.equal(
    printDonor.get("content-visibility"),
    "visible",
    "@media print must set .donor-card { content-visibility: visible }",
  );
});
