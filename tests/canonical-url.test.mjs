// Tests the route-to-canonical-URL mapping used by useCanonicalUrl.
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyCanonicalUrl, canonicalUrlFor, SITE_ORIGIN } from "../src/hooks/useCanonicalUrl.js";

// Minimal stand-in for the document: only the tag lookups and attribute access the hook uses.
function fakeDocument({ link = true, ogUrl = true } = {}) {
  const make = (attrs) => ({
    attrs: { ...attrs },
    getAttribute(name) { return Object.hasOwn(this.attrs, name) ? this.attrs[name] : null; },
    setAttribute(name, value) { this.attrs[name] = String(value); },
    removeAttribute(name) { delete this.attrs[name]; },
  });
  const linkEl = link ? make({ rel: "canonical", href: "https://hema-blood.vercel.app/" }) : null;
  const ogEl = ogUrl ? make({ property: "og:url", content: "https://hema-blood.vercel.app/" }) : null;
  return {
    linkEl,
    ogEl,
    querySelector(selector) {
      if (selector === 'link[rel="canonical"]') return linkEl;
      if (selector === 'meta[property="og:url"]') return ogEl;
      return null;
    },
  };
}

test("the site origin matches the production origin in index.html", () => {
  assert.equal(SITE_ORIGIN, "https://hema-blood.vercel.app");
});

test("canonicalUrlFor builds an absolute URL for each public route", () => {
  assert.equal(canonicalUrlFor("/"), "https://hema-blood.vercel.app/");
  assert.equal(canonicalUrlFor("/donors"), "https://hema-blood.vercel.app/donors");
  assert.equal(canonicalUrlFor("/become-donor"), "https://hema-blood.vercel.app/become-donor");
  assert.equal(canonicalUrlFor("/how-it-works"), "https://hema-blood.vercel.app/how-it-works");
  assert.equal(canonicalUrlFor("/about"), "https://hema-blood.vercel.app/about");
});

test("applyCanonicalUrl sets href and content on both tags", () => {
  const doc = fakeDocument();
  applyCanonicalUrl("/donors", doc);
  assert.equal(doc.linkEl.getAttribute("href"), "https://hema-blood.vercel.app/donors");
  assert.equal(doc.ogEl.getAttribute("content"), "https://hema-blood.vercel.app/donors");
});

test("applyCanonicalUrl restores the previous values when cleaned up", () => {
  const doc = fakeDocument();
  const cleanup = applyCanonicalUrl("/about", doc);
  assert.equal(typeof cleanup, "function");
  cleanup();
  assert.equal(doc.linkEl.getAttribute("href"), "https://hema-blood.vercel.app/");
  assert.equal(doc.ogEl.getAttribute("content"), "https://hema-blood.vercel.app/");
});

test("applyCanonicalUrl removes an attribute on cleanup if it was absent before", () => {
  const doc = fakeDocument();
  doc.linkEl.removeAttribute("href");
  const cleanup = applyCanonicalUrl("/about", doc);
  assert.equal(doc.linkEl.getAttribute("href"), "https://hema-blood.vercel.app/about");
  cleanup();
  assert.equal(doc.linkEl.getAttribute("href"), null);
});

test("applyCanonicalUrl skips missing tags without throwing", () => {
  const onlyLink = fakeDocument({ ogUrl: false });
  const cleanup = applyCanonicalUrl("/how-it-works", onlyLink);
  assert.equal(onlyLink.linkEl.getAttribute("href"), "https://hema-blood.vercel.app/how-it-works");
  cleanup();
  assert.equal(onlyLink.linkEl.getAttribute("href"), "https://hema-blood.vercel.app/");

  assert.equal(applyCanonicalUrl("/donors", fakeDocument({ link: false, ogUrl: false })), undefined);
  assert.equal(applyCanonicalUrl("/donors", undefined), undefined);
  assert.equal(applyCanonicalUrl("/donors", {}), undefined);
});
