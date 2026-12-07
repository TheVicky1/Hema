// Unit tests for the FAQPage JSON-LD built from the How It Works FAQ list.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFaqJsonLd } from "../src/utils/faqJsonLd.js";

const faqs = [
  { q: "Is Hema free to use?", a: "Yes, completely free." },
  { q: "How often can I donate blood?", a: "Whole blood can be donated every 56 days (8 weeks)." },
];

test("buildFaqJsonLd returns a valid FAQPage object", () => {
  const jsonLd = buildFaqJsonLd(faqs);
  assert.equal(jsonLd["@context"], "https://schema.org");
  assert.equal(jsonLd["@type"], "FAQPage");
  assert.equal(jsonLd.mainEntity.length, 2);
});

test("each FAQ becomes a Question with an accepted Answer", () => {
  const jsonLd = buildFaqJsonLd(faqs);
  const [first, second] = jsonLd.mainEntity;
  assert.equal(first["@type"], "Question");
  assert.equal(first.name, "Is Hema free to use?");
  assert.equal(first.acceptedAnswer["@type"], "Answer");
  assert.equal(first.acceptedAnswer.text, "Yes, completely free.");
  assert.equal(second.name, "How often can I donate blood?");
  assert.equal(second.acceptedAnswer.text, "Whole blood can be donated every 56 days (8 weeks).");
});

test("an empty FAQ list yields an empty mainEntity", () => {
  assert.deepEqual(buildFaqJsonLd([]).mainEntity, []);
});
