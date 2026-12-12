import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/components/EligibilityCheck.jsx", import.meta.url), "utf8");
const cssSrc = readFileSync(new URL("../src/App.css", import.meta.url), "utf8");

test("EligibilityCheck uses a 90-day wait for the next eligible date", () => {
  assert.match(src, /const WAIT_DAYS = 90;/, "must define a 90-day wait constant");
  assert.match(src, /last\.getDate\(\) \+ WAIT_DAYS/, "next eligible date must be last donation + WAIT_DAYS");
});

test("last donation date input is optional, labelled and capped at today", () => {
  assert.match(
    src,
    /<label htmlFor="eligibility-last-donation">/,
    "date input must have a label bound by htmlFor",
  );
  assert.match(src, /id="eligibility-last-donation"/, "date input id must match the label");
  assert.match(src, /type="date"/, "must use a native date input");
  assert.match(src, /max=\{todayIso\(\)\}/, "date input must not allow future dates");
});

test("next eligible result is announced in a polite live region", () => {
  assert.match(
    src,
    /<p className="eligibility-next" role="status" aria-live="polite">/,
    "estimator output must be a polite live region",
  );
  assert.match(src, /already eligible to donate today/, "must tell donors when they are already eligible");
  assert.match(src, /Your Next Eligible Date is \$\{nextEligibleLabel\}/, "must show the formatted next eligible date");
});

test("parses the date value as a local calendar date to avoid UTC shifts", () => {
  assert.match(src, /new Date\(y, m - 1, d\)/, "must build the date from local year, month and day");
});

test("Reset clears the last donation date and is enabled while it is set", () => {
  assert.match(src, /setLastDonation\(""\);/, "reset must clear the date input value");
  assert.match(src, /disabled=\{!started && !lastDonation\}/, "reset must be enabled when a date is set");
});

test("App.css styles the date input and the next eligible output", () => {
  assert.match(cssSrc, /\.eligibility-date\s*\{/, "missing .eligibility-date rule");
  assert.match(cssSrc, /\.eligibility-date input\[type="date"\]\s*\{/, "missing date input rule");
  assert.match(cssSrc, /\.eligibility-next\s*\{/, "missing .eligibility-next rule");
});
