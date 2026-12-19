import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const donorCardSrc = readFileSync(path.join(root, "src/components/DonorCard.jsx"), "utf8");

test("DonorCard labels blood group and location and hides the decorative map icon", () => {
  assert.match(
    donorCardSrc,
    /className="badge badge-blood"[\s\S]*?title=\{`Blood group: \$\{donor\.bloodGroup\}`\}[\s\S]*?aria-label=\{`Blood group: \$\{donor\.bloodGroup\}`\}/,
  );
  assert.match(
    donorCardSrc,
    /className="donor-city"[\s\S]*?title=\{`Located in \$\{donor\.city\}`\}[\s\S]*?aria-label=\{`Located in \$\{donor\.city\}`\}[\s\S]*?<MapPin size=\{13\} aria-hidden="true" \/>/,
  );
});
