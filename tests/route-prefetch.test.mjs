// Route prefetch: each route chunk loads at most once, Data Saver disables prefetching,
// and unknown paths are ignored without loading anything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createRoutePrefetcher, ROUTE_LOADERS } from "../src/utils/routePrefetch.js";

function makeLoaders() {
  const calls = { "/donors": 0, "/about": 0 };
  return {
    calls,
    loaders: {
      "/donors": () => { calls["/donors"] += 1; return Promise.resolve({}); },
      "/about":  () => { calls["/about"] += 1; return Promise.resolve({}); },
    },
  };
}

test("a route is prefetched once; repeat hovers are no-ops", async () => {
  const { calls, loaders } = makeLoaders();
  const prefetch = createRoutePrefetcher(loaders);
  assert.equal(prefetch("/donors"), true);
  assert.equal(prefetch("/donors"), false);
  assert.equal(prefetch("/donors"), false);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls["/donors"], 1);
});

test("Data Saver (navigator.connection.saveData) skips prefetching", async () => {
  const { calls, loaders } = makeLoaders();
  const prefetch = createRoutePrefetcher(loaders);
  assert.equal(prefetch("/about", { saveData: true }), false);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls["/about"], 0);
  assert.equal(prefetch("/about", { saveData: false }), true);
});

test("unknown paths are ignored safely", async () => {
  const { calls, loaders } = makeLoaders();
  const prefetch = createRoutePrefetcher(loaders);
  assert.equal(prefetch("/nope"), false);
  assert.equal(prefetch("__proto__"), false);
  assert.equal(prefetch(undefined), false);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(calls, { "/donors": 0, "/about": 0 });
});

test("a failed chunk load can be retried on the next hover", async () => {
  let attempts = 0;
  const prefetch = createRoutePrefetcher({
    "/donors": () => {
      attempts += 1;
      return attempts === 1 ? Promise.reject(new Error("offline")) : Promise.resolve({});
    },
  });
  assert.equal(prefetch("/donors"), true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(prefetch("/donors"), true);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(attempts, 2);
});

test("ROUTE_LOADERS covers the lazy-loaded routes in the navigation", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const navbar = readFileSync(path.join(root, "src/components/Navbar.jsx"), "utf8");
  assert.match(navbar, /onMouseEnter=\{\(\) => prefetchRoute\(to\)\}/);
  assert.match(navbar, /onFocus=\{\(\) => prefetchRoute\(to\)\}/);
  assert.deepEqual(
    Object.keys(ROUTE_LOADERS).sort(),
    ["/", "/donors", "/become-donor", "/how-it-works", "/about"].sort(),
  );
});
