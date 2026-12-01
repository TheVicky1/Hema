import assert from 'node:assert/strict';
import { calculateDistanceKm, formatDistanceKm } from '../src/utils/distance.js';

// Same point.
assert.equal(calculateDistanceKm(51.5, -0.12, 51.5, -0.12), 0);

// London -> Paris, roughly 344 km by great-circle distance.
const londonParis = calculateDistanceKm(51.5074, -0.1278, 48.8566, 2.3522);
assert.ok(londonParis > 340 && londonParis < 347, `London-Paris was ${londonParis}`);

// Symmetry and the antimeridian (Sydney -> Auckland, ~2160 km).
const sydAkl = calculateDistanceKm(-33.8688, 151.2093, -36.8485, 174.7633);
assert.ok(sydAkl > 2150 && sydAkl < 2170, `Sydney-Auckland was ${sydAkl}`);
assert.equal(calculateDistanceKm(-36.8485, 174.7633, -33.8688, 151.2093), sydAkl);

// Poles: 1 degree of latitude is about 111.2 km.
const polar = calculateDistanceKm(89, 0, 90, 0);
assert.ok(polar > 110 && polar < 113, `polar step was ${polar}`);

// Invalid coordinates are reported as null rather than NaN.
assert.equal(calculateDistanceKm(NaN, 0, 1, 1), null);
assert.equal(formatDistanceKm(null), '');
assert.equal(formatDistanceKm(4.2), '4.2 km away');

console.log(`distance checks passed (London-Paris ${londonParis} km, Sydney-Auckland ${sydAkl} km)`);
