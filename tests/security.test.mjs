import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("repository does not publish a seeded login password", async () => {
  const [seedSource, readme] = await Promise.all([
    readFile(new URL("../prisma/seed.ts", import.meta.url), "utf8"),
    readFile(new URL("../README.md", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(seedSource, /Password123!/);
  assert.doesNotMatch(readme, /Password123!/);
});
