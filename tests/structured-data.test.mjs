// Route-specific JSON-LD: WebSite + SearchAction on HomePage and
// Organization on AboutPage (issue #270).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildWebSiteSchema,
  buildOrganizationSchema,
  injectJsonLd,
} from "../src/utils/structuredData.js";

// Minimal document stand-in: createElement, head.appendChild and remove()
// are the only DOM operations injectJsonLd performs.
function makeFakeDocument() {
  const head = {
    children: [],
    appendChild(node) {
      node.parent = head;
      head.children.push(node);
      return node;
    },
  };
  return {
    head,
    createElement(tagName) {
      const attrs = {};
      return {
        tagName,
        type: undefined,
        textContent: "",
        parent: null,
        setAttribute(name, value) {
          attrs[name] = String(value);
        },
        getAttribute(name) {
          return attrs[name] ?? null;
        },
        remove() {
          if (!this.parent) return;
          this.parent.children = this.parent.children.filter((c) => c !== this);
          this.parent = null;
        },
      };
    },
  };
}

test("buildWebSiteSchema has a SearchAction targeting /donors?city=", () => {
  const schema = buildWebSiteSchema();
  assert.equal(schema["@context"], "https://schema.org");
  assert.equal(schema["@type"], "WebSite");
  assert.ok(schema.name);
  assert.ok(schema.url.startsWith("https://"));
  assert.equal(schema.potentialAction["@type"], "SearchAction");
  assert.equal(
    schema.potentialAction.target.urlTemplate,
    "https://hema-blood.vercel.app/donors?city={search_term_string}",
  );
  assert.equal(schema.potentialAction["query-input"], "required name=search_term_string");
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(schema)));
});

test("buildOrganizationSchema has name, url, logo, description and sameAs", () => {
  const schema = buildOrganizationSchema();
  assert.equal(schema["@context"], "https://schema.org");
  assert.equal(schema["@type"], "Organization");
  assert.equal(schema.name, "HEMA");
  assert.ok(schema.url.startsWith("https://"));
  assert.ok(schema.logo.startsWith("https://"));
  assert.ok(schema.description.length > 0);
  assert.deepEqual(schema.sameAs, ["https://github.com/TheVicky1/Hema"]);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(schema)));
});

test("injectJsonLd appends one ld+json script to head with the serialized schema", () => {
  const doc = makeFakeDocument();
  const schema = buildWebSiteSchema();
  injectJsonLd(schema, "hema-website", doc);

  assert.equal(doc.head.children.length, 1);
  const [script] = doc.head.children;
  assert.equal(script.tagName, "script");
  assert.equal(script.type, "application/ld+json");
  assert.equal(script.getAttribute("data-schema"), "hema-website");
  assert.deepEqual(JSON.parse(script.textContent), schema);
});

test("the cleanup returned by injectJsonLd removes the script on unmount", () => {
  const doc = makeFakeDocument();
  const cleanup = injectJsonLd(buildOrganizationSchema(), "hema-organization", doc);
  assert.equal(doc.head.children.length, 1);

  cleanup();
  assert.equal(doc.head.children.length, 0);
});

test("mounting twice does not duplicate; each cleanup removes only its own script", () => {
  const doc = makeFakeDocument();
  const cleanupHome = injectJsonLd(buildWebSiteSchema(), "hema-website", doc);
  const cleanupAbout = injectJsonLd(buildOrganizationSchema(), "hema-organization", doc);
  assert.equal(doc.head.children.length, 2);

  cleanupHome();
  assert.equal(doc.head.children.length, 1);
  assert.equal(doc.head.children[0].getAttribute("data-schema"), "hema-organization");

  cleanupAbout();
  assert.equal(doc.head.children.length, 0);
});
