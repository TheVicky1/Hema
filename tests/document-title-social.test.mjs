// Tests the Open Graph / Twitter Card sync used by useDocumentTitle.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { applySocialMeta, useDocumentTitle } from "../src/hooks/useDocumentTitle.js";

// Minimal stand-in for the document: only the tag lookups and attribute access the helper uses.
function fakeDocument({ tags = ["og:title", "og:description", "twitter:title", "twitter:description"] } = {}) {
  const selectors = {
    "og:title": 'meta[property="og:title"]',
    "og:description": 'meta[property="og:description"]',
    "twitter:title": 'meta[name="twitter:title"]',
    "twitter:description": 'meta[name="twitter:description"]',
  };
  const els = {};
  for (const tag of tags) {
    els[tag] = {
      attrs: { content: `home ${tag}` },
      getAttribute(name) { return Object.hasOwn(this.attrs, name) ? this.attrs[name] : null; },
      setAttribute(name, value) { this.attrs[name] = String(value); },
      removeAttribute(name) { delete this.attrs[name]; },
    };
  }
  return {
    els,
    querySelector(selector) {
      const tag = Object.keys(selectors).find((k) => selectors[k] === selector);
      return tag && els[tag] ? els[tag] : null;
    },
  };
}

test("applySocialMeta sets og and twitter title/description from the route", () => {
  const doc = fakeDocument();
  applySocialMeta("Donors | HEMA", "Find donors.", doc);
  assert.equal(doc.els["og:title"].getAttribute("content"), "Donors | HEMA");
  assert.equal(doc.els["og:description"].getAttribute("content"), "Find donors.");
  assert.equal(doc.els["twitter:title"].getAttribute("content"), "Donors | HEMA");
  assert.equal(doc.els["twitter:description"].getAttribute("content"), "Find donors.");
});

test("applySocialMeta restores the previous values on cleanup", () => {
  const doc = fakeDocument();
  const cleanup = applySocialMeta("About | HEMA", "About HEMA.", doc);
  assert.equal(typeof cleanup, "function");
  cleanup();
  assert.equal(doc.els["og:title"].getAttribute("content"), "home og:title");
  assert.equal(doc.els["twitter:description"].getAttribute("content"), "home twitter:description");
});

test("applySocialMeta keeps pre-existing tags and skips missing ones without throwing", () => {
  const doc = fakeDocument({ tags: ["og:title"] });
  const cleanup = applySocialMeta("Donors", "Find donors.", doc);
  assert.equal(doc.els["og:title"].getAttribute("content"), "Donors");
  cleanup();
  assert.equal(doc.els["og:title"].getAttribute("content"), "home og:title");

  assert.equal(applySocialMeta("Donors", "Find donors.", fakeDocument({ tags: [] })), undefined);
  assert.equal(applySocialMeta("Donors", "Find donors.", undefined), undefined);
  assert.equal(applySocialMeta("Donors", "Find donors.", {}), undefined);
});

test("applySocialMeta leaves a tag alone when its value is undefined", () => {
  const doc = fakeDocument();
  applySocialMeta(undefined, "Only a description.", doc);
  assert.equal(doc.els["og:title"].getAttribute("content"), "home og:title");
  assert.equal(doc.els["og:description"].getAttribute("content"), "Only a description.");
});

// ---- Hook-level tests: run useDocumentTitle's effect and its cleanup against a browser-like document. ----

const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;

// Calls the hook with a stub React dispatcher that only captures useEffect, then runs the captured
// effects. Returns the cleanup that React would run on unmount.
function mountRoute(title, description) {
  const effects = [];
  const previousDispatcher = internals.H;
  internals.H = { useEffect: (effect) => { effects.push(effect); } };
  try {
    useDocumentTitle(title, description);
  } finally {
    internals.H = previousDispatcher;
  }
  const cleanups = effects.map((effect) => effect());
  return () => cleanups.forEach((cleanup) => { if (typeof cleanup === "function") cleanup(); });
}

// Browser-like document holding the homepage values that index.html ships with.
function fakeBrowserDocument({ withHead = true, withSocialTags = true } = {}) {
  const makeEl = (attrs) => ({
    attrs: { ...attrs },
    getAttribute(name) { return Object.hasOwn(this.attrs, name) ? this.attrs[name] : null; },
    setAttribute(name, value) { this.attrs[name] = String(value); },
    removeAttribute(name) { delete this.attrs[name]; },
    remove() { this.removed = true; },
  });
  const tags = {
    'meta[name="description"]': makeEl({ name: "description", content: "Home description." }),
  };
  if (withSocialTags) {
    tags['meta[property="og:title"]'] = makeEl({ property: "og:title", content: "home og:title" });
    tags['meta[property="og:description"]'] = makeEl({ property: "og:description", content: "home og:description" });
    tags['meta[name="twitter:title"]'] = makeEl({ name: "twitter:title", content: "home twitter:title" });
    tags['meta[name="twitter:description"]'] = makeEl({ name: "twitter:description", content: "home twitter:description" });
  }
  return {
    title: "HEMA home",
    tags,
    head: withHead ? { appendChild() {} } : null,
    querySelector(selector) { return this.tags[selector] ?? null; },
    createElement() { return makeEl({}); },
  };
}

function withDocument(doc, fn) {
  const previous = globalThis.document;
  globalThis.document = doc;
  try {
    fn();
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}

test("useDocumentTitle sets the route's social tags and restores the homepage ones on unmount", () => {
  const doc = fakeBrowserDocument();
  withDocument(doc, () => {
    const unmount = mountRoute("Donors | HEMA", "Find donors.");
    assert.equal(doc.title, "Donors | HEMA");
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "Donors | HEMA");
    assert.equal(doc.tags['meta[property="og:description"]'].getAttribute("content"), "Find donors.");
    assert.equal(doc.tags['meta[name="twitter:title"]'].getAttribute("content"), "Donors | HEMA");
    assert.equal(doc.tags['meta[name="twitter:description"]'].getAttribute("content"), "Find donors.");
    assert.equal(doc.tags['meta[name="description"]'].getAttribute("content"), "Find donors.");

    unmount();
    assert.equal(doc.title, "HEMA home");
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "home og:title");
    assert.equal(doc.tags['meta[property="og:description"]'].getAttribute("content"), "home og:description");
    assert.equal(doc.tags['meta[name="twitter:title"]'].getAttribute("content"), "home twitter:title");
    assert.equal(doc.tags['meta[name="twitter:description"]'].getAttribute("content"), "home twitter:description");
    assert.equal(doc.tags['meta[name="description"]'].getAttribute("content"), "Home description.");
  });
});

test("useDocumentTitle keeps social tags on the current route when navigating between routes", () => {
  const doc = fakeBrowserDocument();
  withDocument(doc, () => {
    const leaveDonors = mountRoute("Find Blood Donors | HEMA", "Search donors.");
    leaveDonors();
    const leaveAbout = mountRoute("About | HEMA", "About HEMA.");
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "About | HEMA");
    assert.equal(doc.tags['meta[name="twitter:description"]'].getAttribute("content"), "About HEMA.");
    leaveAbout();
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "home og:title");
  });
});

test("useDocumentTitle restores social tags on the early-return branch when there is no head", () => {
  const doc = fakeBrowserDocument({ withHead: false });
  withDocument(doc, () => {
    const unmount = mountRoute("Donors | HEMA", "Find donors.");
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "Donors | HEMA");
    unmount();
    assert.equal(doc.title, "HEMA home");
    assert.equal(doc.tags['meta[property="og:title"]'].getAttribute("content"), "home og:title");
  });
});

test("useDocumentTitle does not throw when the social tags are absent", () => {
  const doc = fakeBrowserDocument({ withSocialTags: false });
  withDocument(doc, () => {
    const unmount = mountRoute("Donors | HEMA", "Find donors.");
    assert.equal(doc.title, "Donors | HEMA");
    unmount();
    assert.equal(doc.title, "HEMA home");
    assert.equal(doc.tags['meta[name="description"]'].getAttribute("content"), "Home description.");
  });
});
