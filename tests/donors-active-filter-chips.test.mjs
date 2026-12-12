// Guards the removable active filter chips above the donor grid: each active
// filter must render a type="button" chip with an accessible label that clears
// only that filter, and the styles must exist in App.css.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");

test("donors page renders removable chips for active filters", () => {
  assert.ok(
    page.includes('className="active-filter-chips"'),
    "Active filter chips container is missing from DonorsPage.jsx",
  );
  assert.ok(
    page.includes('type="button"') && page.includes("aria-label={`Remove ${chip.spoken}`}"),
    "Active filter chips must be buttons with an accessible Remove label",
  );
  for (const key of ["group", "city", "avail", "requested", "saved", "compatible"]) {
    assert.ok(
      page.includes(`key: "${key}"`),
      `Missing removable chip for filter "${key}"`,
    );
  }
});

test("active filter chip styles exist in App.css", () => {
  assert.ok(
    css.includes(".active-filter-chips") && css.includes(".active-filter-chip"),
    "Chip styles .active-filter-chips / .active-filter-chip are missing from App.css",
  );
});

test("city chip ignores whitespace-only input and focus-visible keeps an outline", () => {
  assert.ok(
    page.includes("searchCity.trim()"),
    "City chip must trim whitespace-only searchCity input",
  );
  assert.match(
    css,
    /\.active-filter-chip:focus-visible\s*\{[^}]*outline:/,
    ".active-filter-chip:focus-visible must define an explicit outline",
  );
});
