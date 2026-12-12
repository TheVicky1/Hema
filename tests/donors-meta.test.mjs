// Filter-aware document title/description for the donor directory
// (issue #284): a pure helper builds the meta from the active filters.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildDonorsPageMeta } from "../src/utils/donorsMeta.js";

const DEFAULT_META = {
  title: "Find Blood Donors | HEMA - Blood Donor Finder",
  description:
    "Search and filter available blood donors by blood group and city on HEMA.",
};

test("default state falls back to the standard title and description", () => {
  assert.deepEqual(buildDonorsPageMeta(), DEFAULT_META);
  assert.deepEqual(buildDonorsPageMeta({}), DEFAULT_META);
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "All", cityQuery: "", showAvailOnly: false }),
    DEFAULT_META,
  );
});

test("blood group only is named in the title and description", () => {
  assert.deepEqual(buildDonorsPageMeta({ selectedGroup: "O-" }), {
    title: "O- Blood Donors | HEMA - Blood Donor Finder",
    description: "Find O- blood donors on HEMA.",
  });
});

test("city only is named in the title and description", () => {
  assert.deepEqual(buildDonorsPageMeta({ cityQuery: "Mumbai" }), {
    title: "Blood Donors in Mumbai | HEMA - Blood Donor Finder",
    description: "Find blood donors in Mumbai on HEMA.",
  });
});

test("availability flag alone prefixes the subject", () => {
  assert.deepEqual(buildDonorsPageMeta({ showAvailOnly: true }), {
    title: "Available Blood Donors | HEMA - Blood Donor Finder",
    description: "Find available blood donors on HEMA.",
  });
});

test("blood group and city combine as in a shared filtered URL", () => {
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "O-", cityQuery: "Mumbai", showAvailOnly: true }),
    {
      title: "Available O- Blood Donors in Mumbai | HEMA - Blood Donor Finder",
      description: "Find available O- blood donors in Mumbai on HEMA.",
    },
  );
  assert.equal(
    buildDonorsPageMeta({ selectedGroup: "O-", cityQuery: "Mumbai" }).title,
    "O- Blood Donors in Mumbai | HEMA - Blood Donor Finder",
  );
});

test("blood group with availability, and city with availability", () => {
  assert.equal(
    buildDonorsPageMeta({ selectedGroup: "A+", showAvailOnly: true }).title,
    "Available A+ Blood Donors | HEMA - Blood Donor Finder",
  );
  assert.equal(
    buildDonorsPageMeta({ cityQuery: "Pune", showAvailOnly: true }).title,
    "Available Blood Donors in Pune | HEMA - Blood Donor Finder",
  );
});

test("whitespace-only and padded filter values fall back or are trimmed", () => {
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "All", cityQuery: "   ", showAvailOnly: false }),
    DEFAULT_META,
  );
  assert.equal(
    buildDonorsPageMeta({ cityQuery: "  Mumbai  " }).title,
    "Blood Donors in Mumbai | HEMA - Blood Donor Finder",
  );
});

test("DonorsPage feeds the computed meta to useDocumentTitle", () => {
  const page = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
  assert.ok(
    page.includes('import { buildDonorsPageMeta } from "../utils/donorsMeta";'),
    "DonorsPage must import buildDonorsPageMeta",
  );
  assert.match(
    page,
    /buildDonorsPageMeta\(\{\s*selectedGroup,\s*cityQuery,\s*showAvailOnly\s*\}\)/,
    "DonorsPage must build meta from selectedGroup, cityQuery, and showAvailOnly",
  );
  assert.ok(
    page.includes("useDocumentTitle(title, description)"),
    "DonorsPage must pass the computed title and description to useDocumentTitle",
  );
});
