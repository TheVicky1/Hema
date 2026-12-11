import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BLOOD_GROUPS, compatibleHintFor, isCompatibleDonor } from "../src/utils/compatibility.js";

const donorsSrc = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
const cssSrc = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");

test("compatibleHintFor lists the donor types included for a recipient group", () => {
  assert.equal(compatibleHintFor("A+", true), "O-, O+, A-, A+");
  assert.equal(compatibleHintFor("AB-", true), "O-, A-, B-, AB-");
  assert.equal(compatibleHintFor("O-", true), "O-");
});

test("compatibleHintFor is empty unless a type is selected and Include Compatible is on", () => {
  assert.equal(compatibleHintFor("A+", false), "");
  assert.equal(compatibleHintFor("All", true), "");
  assert.equal(compatibleHintFor("All", false), "");
});

test("compatibleHintFor matches isCompatibleDonor for every recipient and donor group", () => {
  for (const recipient of BLOOD_GROUPS) {
    const listed = compatibleHintFor(recipient, true).split(", ").filter(Boolean);
    for (const donor of BLOOD_GROUPS) {
      assert.equal(
        listed.includes(donor),
        isCompatibleDonor(recipient, donor),
        `hint and filter disagree for recipient ${recipient} and donor ${donor}`,
      );
    }
  }
});

test("DonorsPage uses compatibleHintFor for the note and filters with isCompatibleDonor", () => {
  assert.match(donorsSrc, /compatibleHintFor\(selectedGroup, includeCompatible\)/, "hint must come from compatibleHintFor");
  assert.match(donorsSrc, /isCompatibleDonor\(selectedGroup, d\.bloodGroup\)/, "grid must filter with isCompatibleDonor");
});

test("DonorsPage renders the hint in a polite live region", () => {
  assert.match(
    donorsSrc,
    /<p className="compat-hint" aria-live="polite">/,
    "compatibility hint must be a polite live region",
  );
  assert.match(
    donorsSrc,
    /Showing compatible donors for \{selectedGroup\}: \{compatibleHint\}/,
    "hint text must read 'Showing compatible donors for <group>: <types>'",
  );
});

test("App.css styles the compatibility hint", () => {
  assert.match(cssSrc, /\.compat-hint\s*\{/, "missing .compat-hint rule");
});
