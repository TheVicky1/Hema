// Guards the global prefers-reduced-motion rule in src/index.css: when the
// user prefers reduced motion, animations and transitions are shortened
// globally for every element and its pseudo-elements.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "");
}

function matchingBlock(source, preludePattern) {
  const stripped = stripComments(source);
  const match = stripped.match(preludePattern);
  assert.ok(match, "src/index.css must define a prefers-reduced-motion media rule");
  const openBrace = stripped.indexOf("{", match.index);
  let depth = 1;
  let quote = "";
  for (let index = openBrace + 1; index < stripped.length; index++) {
    const char = stripped[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === "\"" || char === "'") quote = char;
    if (char === "{") depth++;
    if (char === "}" && --depth === 0) return stripped.slice(openBrace + 1, index);
  }
  assert.fail("Reduced-motion media block must be closed");
}

const reducedMotionBlock = matchingBlock(
  css,
  /@media\s*\(prefers-reduced-motion:\s*reduce\)/i
);

const prelude = reducedMotionBlock.slice(0, reducedMotionBlock.indexOf("{"));
const body = reducedMotionBlock
  .slice(reducedMotionBlock.indexOf("{"))
  .replace(/^\{/, "")
  .replace(/\}\s*$/, "");

test("global reduced-motion rule covers every element and pseudo-element", () => {
  const selectors = prelude.split(",").map((value) => value.trim());
  for (const selector of ["*", "*::before", "*::after"]) {
    assert.ok(selectors.includes(selector), `Global reduced-motion rule must cover ${selector}`);
  }
});

test("reduced motion shortens animation and transition durations", () => {
  const declarations = body
    .split(";")
    .map((decl) => decl.trim())
    .filter(Boolean);
  const byProperty = Object.fromEntries(
    declarations.map((decl) => {
      const colon = decl.indexOf(":");
      return [decl.slice(0, colon).trim(), decl.slice(colon + 1).trim()];
    })
  );
  assert.equal(byProperty["animation-duration"], "0.01ms !important", "animation-duration must be shortened");
  assert.equal(byProperty["animation-iteration-count"], "1 !important", "animation-iteration-count must be 1");
  assert.equal(byProperty["transition-duration"], "0.01ms !important", "transition-duration must be shortened");
});
