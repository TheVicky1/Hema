import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shareBloodRequest } from "../src/utils/shareBloodRequest.js";

const donor = { bloodGroup: "O+", city: "São Paulo" };
const pageUrl = "https://hema-blood.vercel.app/donors?group=O%2B";
const expectedData = {
  title: "Urgent Blood Need - Hema Network",
  text: "Looking for O+ blood donor in São Paulo. Connect via Hema Community Blood Network:",
  url: pageUrl,
};

test("shares the blood request through the native share dialog when supported", async () => {
  let receivedData;
  const browserNavigator = {
    canShare(data) {
      assert.deepEqual(data, expectedData);
      return true;
    },
    async share(data) {
      receivedData = data;
    },
  };

  const result = await shareBloodRequest(donor, { browserNavigator, pageUrl });

  assert.equal(result.type, "native");
  assert.deepEqual(receivedData, expectedData);
});

test("returns prefilled WhatsApp and X links when native sharing is unavailable", async () => {
  const result = await shareBloodRequest(donor, { browserNavigator: {}, pageUrl });

  assert.equal(result.type, "fallback");
  const whatsapp = new URL(result.urls.whatsapp);
  assert.equal(whatsapp.origin, "https://wa.me");
  assert.equal(whatsapp.searchParams.get("text"), `${expectedData.text} ${pageUrl}`);

  const x = new URL(result.urls.x);
  assert.equal(x.origin, "https://x.com");
  assert.equal(x.pathname, "/intent/tweet");
  assert.equal(x.searchParams.get("text"), expectedData.text);
  assert.equal(x.searchParams.get("url"), pageUrl);
});

test("falls back when the browser cannot share this payload", async () => {
  let shareCalled = false;
  const result = await shareBloodRequest(donor, {
    browserNavigator: { canShare: () => false, share: async () => { shareCalled = true; } },
    pageUrl,
  });

  assert.equal(shareCalled, false);
  assert.equal(result.type, "fallback");
});

test("does not open fallback links when the user cancels native sharing", async () => {
  const error = new Error("Share cancelled");
  error.name = "AbortError";

  const result = await shareBloodRequest(donor, {
    browserNavigator: { canShare: () => true, share: async () => { throw error; } },
    pageUrl,
  });

  assert.equal(result.type, "cancelled");
});

test("the donor modal exposes the share action and fallback links accessibly", () => {
  const source = readFileSync(new URL("../src/components/DonorModal.jsx", import.meta.url), "utf8");
  const cardSource = readFileSync(new URL("../src/components/DonorCard.jsx", import.meta.url), "utf8");

  assert.match(source, /<Share2 size=\{14\}/);
  assert.match(source, /aria-label="Share blood request"/);
  assert.match(source, /role="group" aria-label="Share options"/);
  assert.match(source, /Share on WhatsApp/);
  assert.match(source, /Share on X/);

  assert.match(cardSource, /<Share2 size=\{14\}/);
  assert.match(cardSource, /aria-label=\{`Share request for \$\{donor\.name\}`\}/);
  assert.match(cardSource, /Share on WhatsApp/);
  assert.match(cardSource, /Share on X/);
});
