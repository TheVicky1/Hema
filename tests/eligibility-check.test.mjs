import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Bundle JSX for node:test and mount the real component without a DOM dependency.
const harness = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import EligibilityCheck from "./src/components/EligibilityCheck.jsx";

export { createElement, createRoot, MemoryRouter, EligibilityCheck };
`;

const { outputFiles } = await build({
  stdin: { contents: harness, resolveDir: root, loader: "js" },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "silent",
});

const { createElement, createRoot, MemoryRouter, EligibilityCheck } = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64")
);

// Provide the DOM APIs ReactDOM needs for this component's controls and events.
class FakeNode {
  constructor(nodeType, nodeName, text) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.tagName = nodeName;
    this.namespaceURI = "http://www.w3.org/1999/xhtml";
    this.childNodes = [];
    this.parentNode = null;
    this.listeners = {};
    this.attrs = {};
    this.style = {};
    this.checked = false;
    this.disabled = false;
    this._text = text;
  }
  get ownerDocument() { return fakeDocument; }
  get document() { return fakeDocument; }
  get isConnected() { return true; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((child) => child.textContent).join("");
  }
  set textContent(value) {
    this.childNodes = [];
    if (value !== "") this.appendChild(new FakeNode(3, "#text", String(value)));
  }
  appendChild(child) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  insertBefore(child, reference) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    const index = this.childNodes.indexOf(reference);
    if (index < 0) this.childNodes.push(child);
    else this.childNodes.splice(index, 0, child);
    return child;
  }
  removeChild(child) {
    this.childNodes = this.childNodes.filter((node) => node !== child);
    child.parentNode = null;
    return child;
  }
  setAttribute(name, value) {
    this.attrs[name] = String(value);
    if (name === "disabled") this.disabled = true;
    if (name === "checked") this.checked = true;
    if (name === "type") this.type = String(value);
  }
  removeAttribute(name) {
    delete this.attrs[name];
    if (name === "disabled") this.disabled = false;
    if (name === "checked") this.checked = false;
  }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  removeEventListener() {}
}

const fakeDocument = {
  nodeType: 9,
  activeElement: null,
  defaultView: null,
  createElement: (name) => new FakeNode(1, name.toUpperCase()),
  createElementNS: (namespace, name) => new FakeNode(1, name.toUpperCase()),
  createTextNode: (text) => new FakeNode(3, "#text", String(text)),
  addEventListener() {},
  removeEventListener() {},
};
fakeDocument.defaultView = globalThis;
globalThis.window = globalThis;
globalThis.document = fakeDocument;
globalThis.HTMLIFrameElement = class {};
Object.defineProperty(globalThis, "navigator", {
  value: { userAgent: "node" },
  configurable: true,
  writable: true,
});
globalThis.requestAnimationFrame = (callback) => setTimeout(() => callback(performance.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes) walk(child, visit);
}

function findAll(container, predicate) {
  const found = [];
  walk(container, (node) => {
    if (node.nodeType === 1 && predicate(node)) found.push(node);
  });
  return found;
}

function dispatch(node, type) {
  const event = {
    type,
    target: node,
    bubbles: true,
    cancelable: true,
    button: 0,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.cancelBubble = true; },
  };
  // React delegates synthetic events from the root, so bubble through ancestors.
  for (let current = node; current && !event.cancelBubble; current = current.parentNode) {
    for (const listener of current.listeners[type] ?? []) listener(event);
  }
}

const checkboxes = (container) => findAll(container, (node) => node.nodeName === "INPUT" && node.type === "checkbox");
const result = (container) => findAll(
  container,
  (node) => node.attrs.class === "eligibility-result" && node.attrs.role === "status",
)[0];
const donateLink = (container) => findAll(container, (node) => node.nodeName === "A" && node.attrs.href === "/become-donor")[0];
const resetButton = (container) => findAll(
  container,
  (node) => node.nodeName === "BUTTON" && node.textContent.includes("Reset"),
)[0];
const flush = () => new Promise((resolve) => setTimeout(resolve, 30));

async function mount() {
  const container = fakeDocument.createElement("div");
  const root = createRoot(container);
  root.render(createElement(MemoryRouter, null, createElement(EligibilityCheck)));
  await flush();
  return { container, root };
}

async function select(container, index) {
  const checkbox = checkboxes(container)[index];
  // Mirror the browser's checkbox toggle before dispatching its click event.
  checkbox.checked = !checkbox.checked;
  dispatch(checkbox, "click");
  await flush();
}

test("EligibilityCheck starts with a neutral, accessible result", async () => {
  const { container, root } = await mount();
  try {
    assert.equal(checkboxes(container).length, 4);
    assert.equal(checkboxes(container).every((checkbox) => !checkbox.checked), true);
    assert.match(result(container).textContent, /Tick the statements above/);
    assert.equal(result(container).attrs["aria-live"], "polite");
    assert.equal(donateLink(container), undefined);
  } finally {
    root.unmount();
  }
});

test("partial selections show waiting guidance without the donor CTA", async () => {
  const { container, root } = await mount();
  try {
    await select(container, 0);
    await select(container, 1);
    assert.match(result(container).textContent, /Some boxes are still unticked/);
    assert.equal(donateLink(container), undefined);
  } finally {
    root.unmount();
  }
});

test("selecting all four criteria shows eligibility and the donor CTA", async () => {
  const { container, root } = await mount();
  try {
    for (let index = 0; index < 4; index += 1) await select(container, index);
    assert.match(result(container).textContent, /You look eligible to donate!/);
    assert.equal(donateLink(container).attrs.href, "/become-donor");
  } finally {
    root.unmount();
  }
});

test("Reset clears all criteria and restores the initial state", async () => {
  const { container, root } = await mount();
  try {
    await select(container, 0);
    await select(container, 2);
    assert.equal(resetButton(container).disabled, false);
    dispatch(resetButton(container), "click");
    await flush();
    assert.equal(checkboxes(container).every((checkbox) => !checkbox.checked), true);
    assert.match(result(container).textContent, /Tick the statements above/);
    assert.equal(resetButton(container).disabled, true);
  } finally {
    root.unmount();
  }
});
