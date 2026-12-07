// Unit tests for DonorContext actions: requestDonor, cancelRequest, addDonor.
// Bundles DonorProvider (which uses useDonors via context) with esbuild and
// renders it into a minimal fake DOM, following the pattern in
// tests/saved-donors.test.mjs. fetch and localStorage are replaced with
// controllable stubs; Math.random is sequenced so donor availability is
// deterministic (donor 1 available, donor 2 unavailable, donor 3 available).
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const harness = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { DonorProvider } from "./src/context/DonorContext.jsx";
import { useDonors } from "./src/context/useDonors.js";
import { setToastHandler } from "./src/utils/toast.js";
export { createElement, createRoot, DonorProvider, useDonors, setToastHandler };
`;

const { outputFiles } = await build({
  stdin: { contents: harness, resolveDir: root, loader: "js" },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "silent",
});
const { createElement, createRoot, DonorProvider, useDonors, setToastHandler } = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64")
);

// ---- minimal fake DOM -------------------------------------------------------
// DonorProvider renders no DOM of its own (the Probe child returns null), so
// this only needs to satisfy react-dom/client's root-container checks.
class FakeNode {
  constructor(nodeType, nodeName, text) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.childNodes = [];
    this.parentNode = null;
    this.listeners = {};
    this._text = text;
    this.attrs = {};
    this.style = {};
  }
  get nodeValue() {
    return this._text;
  }
  set nodeValue(v) {
    this._text = String(v);
  }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v) {
    this.childNodes = [];
    if (v !== "") this.appendChild(new FakeNode(3, "#text", String(v)));
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
  }
  get ownerDocument() {
    return fakeDocument;
  }
  get isConnected() {
    return true;
  }
  appendChild(child) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  insertBefore(child, ref) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    const i = this.childNodes.indexOf(ref);
    if (i < 0) this.childNodes.push(child);
    else this.childNodes.splice(i, 0, child);
    return child;
  }
  removeChild(child) {
    this.childNodes = this.childNodes.filter((c) => c !== child);
    child.parentNode = null;
    return child;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
  addEventListener(type, fn) {
    (this.listeners[type] ??= []).push(fn);
  }
  removeEventListener() {}
}
const fakeDocument = {
  nodeType: 9,
  activeElement: null,
  defaultView: null,
  createElement: (t) => new FakeNode(1, t.toUpperCase()),
  createElementNS: (ns, t) => new FakeNode(1, t.toUpperCase()),
  createTextNode: (t) => new FakeNode(3, "#text", String(t)),
  addEventListener() {},
  removeEventListener() {},
};
fakeDocument.defaultView = globalThis;

// ---- controllable environment -----------------------------------------------
function makeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(k) { return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    clear() { data.clear(); },
  };
}

const users = [
  { id: 1, name: "Leanne Graham", email: "a@x.test", address: { city: "Gwenborough" }, phone: "1", company: { name: "Acme" } },
  { id: 2, name: "Ervin Howell", email: "b@x.test", address: { city: "Wisokyburgh" }, phone: "2", company: { name: "Beta" } },
  { id: 3, name: "Clementine Bauch", email: "c@x.test", address: { city: "McKenziehaven" }, phone: "3", company: { name: "Gamma" } },
];

globalThis.window = globalThis;
globalThis.HTMLIFrameElement = class {};
globalThis.document = fakeDocument;
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "node" }, configurable: true, writable: true });
globalThis.matchMedia = () => ({ matches: true });
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.fetch = async () => ({ json: async () => users });
globalThis.sessionStorage = makeStorage();

const flushTasks = () => new Promise((resolve) => setTimeout(resolve, 50));

// DonorProvider maps each fetched user with four Math.random() calls, in this
// order: blood group index, available (> 0.3), donation count, last donated.
// Sequence: donor 1 available, donor 2 unavailable, donor 3 available.
const RANDOM_SEQUENCE = [0.9, 0.9, 0.5, 0.5, 0.9, 0.1, 0.5, 0.5, 0.9, 0.9, 0.5, 0.5];
const realRandom = Math.random;
function stubRandom() {
  let i = 0;
  Math.random = () => RANDOM_SEQUENCE[i++] ?? 0.5;
}
function restoreRandom() {
  Math.random = realRandom;
}

// Captures the live context value on every provider render.
let captured = null;
function Probe() {
  captured = useDonors();
  return null;
}

// Mounts a fresh provider against the given localStorage; returns the root
// and a helper to read the latest donors plus the toasts fired so far.
async function mount(storage) {
  globalThis.localStorage = storage;
  captured = null;
  const toasts = [];
  setToastHandler((options) => toasts.push(options));
  stubRandom();
  const container = fakeDocument.createElement("div");
  const reactRoot = createRoot(container);
  reactRoot.render(createElement(DonorProvider, null, createElement(Probe)));
  await flushTasks();
  await flushTasks();
  restoreRandom();
  assert.ok(captured, "DonorContext should be captured by Probe");
  assert.equal(captured.loading, false, "donors should finish loading");
  assert.equal(captured.donors.length, 3, "all stubbed donors should load");
  return { reactRoot, toasts, donors: () => captured.donors, ctx: () => captured };
}

const byId = (donors, id) => donors.find((d) => d.id === id);

test("requestDonor marks an available donor as requested", async () => {
  const { reactRoot, toasts, donors, ctx } = await mount(makeStorage());
  assert.equal(byId(donors(), 1).available, true, "donor 1 is the available fixture donor");
  assert.equal(byId(donors(), 1).requested, false);

  ctx().requestDonor(1);
  await flushTasks();

  assert.equal(byId(donors(), 1).requested, true, "available donor should become requested");
  assert.equal(byId(donors(), 2).requested, false, "other donors untouched");
  assert.equal(byId(donors(), 3).requested, false, "other donors untouched");
  assert.equal(toasts.filter((t) => t.type === "success").length, 1, "one success toast expected");
  reactRoot.unmount();
});

test("requestDonor ignores an unavailable donor", async () => {
  const { reactRoot, toasts, donors, ctx } = await mount(makeStorage());
  assert.equal(byId(donors(), 2).available, false, "donor 2 is the unavailable fixture donor");

  ctx().requestDonor(2);
  await flushTasks();

  assert.equal(byId(donors(), 2).requested, false, "unavailable donor must stay unrequested");
  assert.equal(toasts.filter((t) => t.type === "success").length, 0, "no success toast for an unavailable donor");
  reactRoot.unmount();
});

test("requestDonor ignores an already-requested donor (no duplicate)", async () => {
  const { reactRoot, toasts, donors, ctx } = await mount(makeStorage());

  ctx().requestDonor(1);
  await flushTasks();
  ctx().requestDonor(1);
  await flushTasks();

  assert.equal(byId(donors(), 1).requested, true);
  assert.equal(donors().length, 3, "no donor should be added or removed");
  assert.equal(toasts.filter((t) => t.type === "success").length, 1, "duplicate request must not toast again");
  reactRoot.unmount();
});

test("requestDonor ignores an unknown id", async () => {
  const { reactRoot, toasts, donors, ctx } = await mount(makeStorage());

  ctx().requestDonor(999);
  await flushTasks();

  assert.deepEqual(donors().map((d) => d.requested), [false, false, false]);
  assert.equal(toasts.filter((t) => t.type === "success").length, 0);
  reactRoot.unmount();
});

test("cancelRequest reverts requested back to false", async () => {
  const { reactRoot, donors, ctx } = await mount(makeStorage());

  ctx().requestDonor(3);
  await flushTasks();
  assert.equal(byId(donors(), 3).requested, true);

  ctx().cancelRequest(3);
  await flushTasks();

  assert.equal(byId(donors(), 3).requested, false, "cancelRequest should clear the request");
  assert.equal(donors().length, 3, "no donor should be added or removed");
  reactRoot.unmount();
});

test("cancelRequest on a donor that was never requested leaves it unrequested", async () => {
  const { reactRoot, donors, ctx } = await mount(makeStorage());

  ctx().cancelRequest(1);
  await flushTasks();

  assert.equal(byId(donors(), 1).requested, false);
  reactRoot.unmount();
});

test("addDonor prepends a valid donor record", async () => {
  const { reactRoot, donors, ctx } = await mount(makeStorage());

  ctx().addDonor({
    name: "  Test User ",
    email: " t@x.test ",
    city: "Testville",
    phone: " 555-1234 ",
    bloodGroup: "O+",
    availability: "available",
  });
  await flushTasks();

  assert.equal(donors().length, 4, "one donor should be added");
  const added = donors()[0];
  assert.equal(added.name, "Test User", "name should be trimmed");
  assert.equal(added.email, "t@x.test", "email should be trimmed");
  assert.equal(added.city, "Testville");
  assert.equal(added.phone, "555-1234", "phone should be trimmed");
  assert.equal(added.bloodGroup, "O+");
  assert.equal(added.available, true, "availability 'available' maps to available: true");
  assert.equal(added.requested, false, "new donor starts unrequested");
  assert.equal(added.company, "Community Volunteer");
  assert.equal(added.donationCount, 0);
  assert.equal(added.lastDonated, "New donor");
  assert.equal(typeof added.id, "number", "new donor gets a generated id");
  reactRoot.unmount();
});

test("addDonor with a non-available availability creates an unavailable donor", async () => {
  const { reactRoot, donors, ctx } = await mount(makeStorage());

  ctx().addDonor({
    name: "Busy Donor",
    email: "b@x.test",
    city: "Testville",
    phone: "555-0000",
    bloodGroup: "A-",
    availability: "unavailable",
  });
  await flushTasks();

  assert.equal(donors()[0].available, false);
  assert.equal(donors()[0].requested, false);
  reactRoot.unmount();
});
