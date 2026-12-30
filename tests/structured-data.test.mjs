// Route-specific JSON-LD: WebSite + SearchAction on HomePage and
// Organization on AboutPage (issue #270), SearchResultsPage on DonorsPage
// and WebPage on BecomeDonorPage (issue #285).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  buildWebSiteSchema,
  buildOrganizationSchema,
  buildDonorsPageSchema,
  buildBecomeDonorSchema,
  injectJsonLd,
} from "../src/utils/structuredData.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

test("buildOrganizationSchema includes knowsAbout and a DonateAction to /become-donor", () => {
  const schema = buildOrganizationSchema();
  assert.deepEqual(schema.knowsAbout, [
    "Blood Donation",
    "ABO Blood Group Compatibility",
    "Emergency Donor Coordination",
  ]);
  assert.equal(schema.potentialAction["@type"], "DonateAction");
  const target =
    typeof schema.potentialAction.target === "string"
      ? schema.potentialAction.target
      : schema.potentialAction.target.urlTemplate || schema.potentialAction.target.url;
  assert.equal(target, "https://hema-blood.vercel.app/become-donor");
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(schema)));
});

test("buildOrganizationSchema includes a ContactPoint for community support", () => {
  const schema = buildOrganizationSchema();
  assert.deepEqual(schema.contactPoint, {
    "@type": "ContactPoint",
    contactType: "customer support",
    url: "https://github.com/TheVicky1/Hema/issues",
    availableLanguage: ["English", "Hindi", "Spanish"],
  });
  const serialized = JSON.parse(JSON.stringify(schema));
  assert.deepEqual(serialized.contactPoint, schema.contactPoint);
});

test("buildDonorsPageSchema is a SearchResultsPage for /donors", () => {
  const schema = buildDonorsPageSchema();
  assert.equal(schema["@context"], "https://schema.org");
  assert.equal(schema["@type"], "SearchResultsPage");
  assert.equal(schema.url, "https://hema-blood.vercel.app/donors");
  assert.ok(schema.name.length > 0);
  assert.ok(schema.description.length > 0);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(schema)));
});

test("buildBecomeDonorSchema is a WebPage for /become-donor describing registration", () => {
  const schema = buildBecomeDonorSchema();
  assert.equal(schema["@context"], "https://schema.org");
  assert.equal(schema["@type"], "WebPage");
  assert.equal(schema.url, "https://hema-blood.vercel.app/become-donor");
  assert.ok(schema.name.length > 0);
  assert.match(schema.description, /register/i);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(schema)));
});

test("DonorsPage and BecomeDonorPage mount their schemas and clean up on unmount", () => {
  const donorsSrc = readFileSync(path.join(root, "src/pages/DonorsPage.jsx"), "utf8");
  const becomeDonorSrc = readFileSync(path.join(root, "src/pages/BecomeDonorPage.jsx"), "utf8");
  assert.match(donorsSrc, /injectJsonLd\(buildDonorsPageSchema\(\),\s*"hema-donors-page"\)/);
  assert.match(becomeDonorSrc, /injectJsonLd\(buildBecomeDonorSchema\(\),\s*"hema-become-donor"\)/);
  // Returning injectJsonLd's cleanup from the effect removes the script on unmount.
  assert.match(donorsSrc, /useEffect\(\(\) => injectJsonLd\(buildDonorsPageSchema\(\), "hema-donors-page"\), \[\]\)/);
  assert.match(becomeDonorSrc, /useEffect\(\(\) => injectJsonLd\(buildBecomeDonorSchema\(\), "hema-become-donor"\), \[\]\)/);

  const doc = makeFakeDocument();
  const cleanupDonors = injectJsonLd(buildDonorsPageSchema(), "hema-donors-page", doc);
  const cleanupBecomeDonor = injectJsonLd(buildBecomeDonorSchema(), "hema-become-donor", doc);
  assert.equal(doc.head.children.length, 2);
  assert.deepEqual(JSON.parse(doc.head.children[0].textContent), buildDonorsPageSchema());
  assert.deepEqual(JSON.parse(doc.head.children[1].textContent), buildBecomeDonorSchema());

  cleanupDonors();
  assert.equal(doc.head.children.length, 1);
  assert.equal(doc.head.children[0].getAttribute("data-schema"), "hema-become-donor");

  cleanupBecomeDonor();
  assert.equal(doc.head.children.length, 0);
});

test("injectJsonLd is a no-op when the document has no head", () => {
  const cleanup = injectJsonLd(buildDonorsPageSchema(), "hema-donors-page", { createElement: () => ({}) });
  assert.doesNotThrow(cleanup);
  const noDocCleanup = injectJsonLd(buildBecomeDonorSchema(), "hema-become-donor", null);
  assert.doesNotThrow(noDocCleanup);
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
