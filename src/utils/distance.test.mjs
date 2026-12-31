import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateDistanceKm } from "./distance.js";

test("returns zero for the same coordinates", () => {
  assert.equal(calculateDistanceKm(40, -74, 40, -74), 0);
  assert.equal(calculateDistanceKm(0, 0, 0, 0), 0);
});

test("calculates known distances rounded to one decimal place", () => {
  assert.equal(calculateDistanceKm(0, 0, 0, 1), 111.2);
  // New York (40.7128, -74.006) to London (51.5074, -0.1278)
  assert.equal(calculateDistanceKm(40.7128, -74.006, 51.5074, -0.1278), 5570.2);
  // Numeric string coordinates (e.g. from JSONPlaceholder address.geo)
  assert.equal(calculateDistanceKm("0", "0", "0", "1"), 111.2);
});

test("handles antipodal coordinates safely without returning NaN", () => {
  assert.equal(calculateDistanceKm(0, 0, 0, 180), 20015.1);
});

test("returns null for missing or invalid coordinates", () => {
  assert.equal(calculateDistanceKm(null, 0, 0, 1), null);
  assert.equal(calculateDistanceKm(undefined, 0, 0, 1), null);
  assert.equal(calculateDistanceKm("", 0, 0, 1), null);
  assert.equal(calculateDistanceKm("   ", 0, 0, 1), null);
  assert.equal(calculateDistanceKm(0, NaN, 0, 1), null);
  assert.equal(calculateDistanceKm(0, 0, Infinity, 1), null);
  assert.equal(calculateDistanceKm(true, 0, 0, 1), null);
  assert.equal(calculateDistanceKm([], 0, 0, 1), null);
  assert.equal(calculateDistanceKm("abc", 0, 0, 1), null);
  assert.equal(calculateDistanceKm(91, 0, 0, 1), null);
  assert.equal(calculateDistanceKm(-91, 0, 0, 1), null);
  assert.equal(calculateDistanceKm(0, 181, 0, 1), null);
  assert.equal(calculateDistanceKm(0, -181, 0, 1), null);
});
