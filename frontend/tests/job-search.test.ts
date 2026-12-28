import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// src/lib/job-search.ts is added by a parallel change; skip (don't fail)
// until it exists. Expected exports: tokenize(query) -> string[] and
// matchesJob(job, query) -> boolean.
const jobSearchPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/lib/job-search.ts"
);
const present = existsSync(jobSearchPath);

test(
  "job-search tokenize/matchesJob",
  { skip: present ? false : "src/lib/job-search.ts not present yet" },
  async () => {
    const mod = await import("../src/lib/job-search.ts");
    assert.equal(typeof mod.tokenize, "function");
    assert.equal(typeof mod.matchesJob, "function");

    const tokens = mod.tokenize("Bank Job, Dhaka!");
    assert.ok(Array.isArray(tokens));
    const lowered = tokens.map((t: string) => String(t).toLowerCase());
    assert.ok(lowered.includes("bank"));
    assert.ok(lowered.includes("dhaka"));

    // Generous job shape so whichever fields matchesJob reads are present.
    const job = {
      id: "job-1",
      title: "Bank Job",
      titleBn: "ব্যাংক চাকরি",
      titleEn: "Bank Job",
      organization: "Example Bank",
      location: "Dhaka",
      qualification: "Bachelor degree",
      type: "bank_job",
      category: "bank",
      description: "Bank job in Dhaka",
    };
    assert.equal(mod.matchesJob(job, "bank dhaka"), true);
    assert.equal(mod.matchesJob(job, "nonexistentxyz"), false);
  }
);
