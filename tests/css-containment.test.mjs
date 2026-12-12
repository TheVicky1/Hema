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

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

function closingBrace(source, openBrace) {
  let depth = 1;
  let quote = "";
  for (let index = openBrace + 1; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === "\"" || char === "'") quote = char;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return index;
  }
  assert.fail("CSS block must be closed");
}

function parseRules(source) {
  const rules = [];
  function visit(block, media = []) {
    let start = 0;
    let quote = "";
    let parens = 0;
    for (let index = 0; index < block.length; index++) {
      const char = block[index];
      if (quote) {
        if (char === "\\") index++;
        else if (char === quote) quote = "";
      } else if (char === "\"" || char === "'") quote = char;
      else if (char === "(") parens++;
      else if (char === ")") parens--;
      else if (char === "{" && parens === 0) {
        const prelude = block.slice(start, index).trim();
        const end = closingBrace(block, index);
        const contents = block.slice(index + 1, end);
        if (prelude.startsWith("@")) {
          const nestedMedia = prelude.match(/^@media\s+(.+)$/i);
          visit(contents, nestedMedia ? [...media, nestedMedia[1].trim()] : media);
        } else if (prelude) {
          rules.push({ selector: prelude, declarations: contents, media });
        }
        start = end + 1;
        index = end;
      } else if (char === ";" && parens === 0) start = index + 1;
    }
  }
  visit(stripComments(source));
  return rules;
}

const rules = parseRules(css);

function isPrintMedia(condition) {
  return /^print(?:\s|$)/i.test(condition);
}

function isScreenOnlyMedia(condition) {
  return /^(?:screen|not\s+print)(?:\s|$)/i.test(condition);
}

function mediaScenarios(target, sourceRules = rules) {
  const paths = sourceRules
    .map((rule) => rule.media)
    .filter((path) => path.length > 0 && (target === "print" ? path.some(isPrintMedia) && !path.some(isScreenOnlyMedia) : !path.some(isPrintMedia)));
  return [...new Map(paths.map((path) => [path.join("\u0000"), path])).values()];
}

function appliesToScenario(rule, scenario) {
  return rule.media.every((condition, index) => scenario[index] === condition);
}

function declarations(selector, target, scenario = [], sourceRules = rules) {
  const decls = new Map();
  for (const rule of sourceRules) {
    const selectors = rule.selector.split(",").map((value) => value.trim());
    if (!selectors.includes(selector) || !appliesToScenario(rule, scenario)) continue;
    if (target === "screen" && rule.media.some(isPrintMedia)) continue;
    if (target === "print" && rule.media.some(isScreenOnlyMedia)) continue;
    for (const decl of rule.declarations.split(";")) {
      const colon = decl.indexOf(":");
      if (colon === -1) continue;
      decls.set(decl.slice(0, colon).trim(), decl.slice(colon + 1).trim());
    }
  }
  return decls;
}

test("donor cards and FAQ items use content-visibility: auto with intrinsic sizes", () => {
  for (const scenario of [[], ...mediaScenarios("screen")]) {
    const context = scenario.length ? ` in @media ${scenario.join(" and ")}` : "";
    const donor = declarations(".donor-card", "screen", scenario);
    assert.equal(donor.get("content-visibility"), "auto", `.donor-card must use content-visibility: auto${context}`);
    assert.equal(donor.get("contain-intrinsic-size"), "auto 260px", `.donor-card must set contain-intrinsic-size: auto 260px${context}`);

    const faq = declarations(".faq-item", "screen", scenario);
    assert.equal(faq.get("content-visibility"), "auto", `.faq-item must use content-visibility: auto${context}`);
    assert.equal(faq.get("contain-intrinsic-size"), "auto 72px", `.faq-item must set contain-intrinsic-size: auto 72px${context}`);
  }
});

test("wave background isolates layout and style", () => {
  for (const scenario of [[], ...mediaScenarios("screen")]) {
    const wave = declarations(".wave-bg", "screen", scenario);
    assert.equal(wave.get("contain"), "layout style", ".wave-bg must use contain: layout style");
  }
});

test("print styles reset content-visibility on donor cards", () => {
  const printRules = rules.filter((rule) => rule.media.some(isPrintMedia) && rule.selector.split(",").map((value) => value.trim()).includes(".donor-card"));
  assert.ok(printRules.length, "@media print must explicitly reset .donor-card");
  assert.ok(printRules.some((rule) => rule.declarations.split(";").some((decl) => /^\s*content-visibility\s*:\s*visible\s*$/i.test(decl))), "@media print must explicitly set .donor-card { content-visibility: visible }");

  for (const scenario of mediaScenarios("print")) {
    const printDonor = declarations(".donor-card", "print", scenario);
    assert.equal(printDonor.get("content-visibility"), "visible", `printed .donor-card must remain visible in @media ${scenario.join(" and ")}`);
  }
});

test("declaration resolution keeps media breakpoints separate and applies print cascade order", () => {
  const sample = parseRules(`
    .donor-card { content-visibility: auto; }
    @media (max-width: 600px) { .donor-card { content-visibility: visible; } }
    @media (min-width: 601px) { .donor-card { content-visibility: auto; } }
  `);
  const screenValues = mediaScenarios("screen", sample).map((scenario) => declarations(".donor-card", "screen", scenario, sample).get("content-visibility"));
  assert.deepEqual(screenValues, ["visible", "auto"]);
  const printSample = parseRules(`
    .donor-card { content-visibility: auto; }
    @media print { .donor-card { content-visibility: visible; } }
    .donor-card { content-visibility: auto; }
  `);
  const printScenario = mediaScenarios("print", printSample)[0];
  assert.equal(declarations(".donor-card", "print", printScenario, printSample).get("content-visibility"), "auto");
});
