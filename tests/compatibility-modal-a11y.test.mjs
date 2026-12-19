import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// CompatibilityModal touches real DOM APIs: document.body.style.overflow,
// focus management, and DOM attributes. The fake DOM is adapted from
// not-found-page.test.mjs to support testing the scroll lock lifecycle
// and the rendered aria description (#258).

class FakeNode {
  constructor(nodeType, nodeName, text) {
    this.nodeType = nodeType;
    this.nodeName = nodeName.toUpperCase();
    this.childNodes = [];
    this.parentNode = null;
    this.attrs = {};
    this.style = {};
    this._text = text ?? "";
  }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v) {
    this.childNodes = [];
    if (v !== "") this.appendChild(new FakeNode(3, "#text", String(v)));
  }
  appendChild(child) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  removeChild(child) {
    this.childNodes = this.childNodes.filter((c) => c !== child);
    child.parentNode = null;
  }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener() {}
  removeEventListener() {}
  focus() { fakeDocument.activeElement = this; }
  get isConnected() { return true; }
  get ownerDocument() { return fakeDocument; }
  get document() { return fakeDocument; }
  get HTMLIFrameElement() { return globalThis.HTMLIFrameElement; }
}

const body = new FakeNode(1, "BODY");
body.style.overflow = "";
const fakeDocument = {
  nodeType: 9,
  body,
  activeElement: null,
  createElement: (t) => new FakeNode(1, t),
  createElementNS: (_ns, t) => new FakeNode(1, t),
  createTextNode: (t) => new FakeNode(3, "#text", String(t)),
  addEventListener() {},
  removeEventListener() {},
};
globalThis.document = fakeDocument;
globalThis.window = globalThis;
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "node" }, configurable: true, writable: true });
globalThis.HTMLIFrameElement = class {};
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

const harness = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import CompatibilityModal from "./src/components/CompatibilityModal.jsx";
export { createElement, createRoot, MemoryRouter, CompatibilityModal };
`;

const { outputFiles } = await build({
  stdin: { contents: harness, resolveDir: root, loader: "js", sourcefile: "harness.jsx" },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "silent",
});
const { createElement, createRoot, MemoryRouter, CompatibilityModal } = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64")
);

const flushTasks = async () => {
  await new Promise((resolve) => setTimeout(resolve, 50));
  await new Promise((resolve) => setTimeout(resolve, 50));
};

function mount() {
  const container = new FakeNode(1, "DIV");
  const root2 = createRoot(container);
  root2.render(createElement(MemoryRouter, null, createElement(CompatibilityModal, { onClose: () => {} })));
  return { container, unmount: () => root2.unmount() };
}

function findByAttribute(node, attribute, value) {
  if (node.getAttribute(attribute) === value) {
    return node;
  }
  for (const child of node.childNodes) {
    const found = findByAttribute(child, attribute, value);
    if (found) return found;
  }
  return null;
}

test("mounting CompatibilityModal locks body scrolling", async () => {
  fakeDocument.body.style.overflow = "";
  const mounted = mount();
  try {
    await flushTasks();
    assert.equal(
      fakeDocument.body.style.overflow,
      "hidden",
      "body scrolling must be locked while the modal is open",
    );
  } finally {
    mounted.unmount();
  }
});

test("unmounting CompatibilityModal restores an empty overflow value", async () => {
  fakeDocument.body.style.overflow = "";
  const mounted = mount();
  try {
    await flushTasks();
    assert.equal(fakeDocument.body.style.overflow, "hidden");
  } finally {
    mounted.unmount();
  }
  assert.equal(
    fakeDocument.body.style.overflow,
    "",
    "the original empty overflow value must be restored",
  );
});

test("unmounting CompatibilityModal restores a pre-existing overflow value", async () => {
  fakeDocument.body.style.overflow = "auto";
  const mounted = mount();
  try {
    await flushTasks();
    assert.equal(fakeDocument.body.style.overflow, "hidden");
  } finally {
    mounted.unmount();
  }
  assert.equal(
    fakeDocument.body.style.overflow,
    "auto",
    "the pre-existing overflow value must be restored",
  );
});

test("CompatibilityModal dialog has an aria-describedby attribute", async () => {
  const mounted = mount();
  try {
    await flushTasks();
    const dialog = findByAttribute(mounted.container, "role", "dialog");
    assert.ok(dialog, "the dialog must exist");
    assert.equal(
      dialog.getAttribute("aria-describedby"),
      "compat-modal-desc",
      "the dialog must reference the medical disclaimer",
    );
  } finally {
    mounted.unmount();
  }
});

test("CompatibilityModal aria description references the medical disclaimer", async () => {
  const mounted = mount();
  try {
    await flushTasks();
    const dialog = findByAttribute(mounted.container, "role", "dialog");
    assert.ok(dialog, "the dialog must exist");
    const descriptionId = dialog.getAttribute("aria-describedby");
    assert.ok(descriptionId, "the description ID must exist");
    const description = findByAttribute(dialog, "id", descriptionId);
    assert.ok(description, "the referenced description must exist");
    assert.match(description.textContent, /red blood cell compatibility only/);
    assert.match(description.textContent, /Always confirm with a doctor or blood bank/);
  } finally {
    mounted.unmount();
  }
});
