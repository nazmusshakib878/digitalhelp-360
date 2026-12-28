import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatDateEnglish,
  formatDateTimeEnglish,
} from "../src/lib/format-date.ts";

test("date/time in English digits, Asia/Dhaka", () => {
  // 18:36 UTC = 00:36 next day in Dhaka (UTC+6)
  assert.equal(
    formatDateTimeEnglish("2026-12-28T18:36:26Z"),
    "29 Dec 2026, 12:36 AM"
  );
  assert.equal(formatDateEnglish("2026-12-31T00:00:00+06:00"), "31 Dec 2026");
  assert.equal(formatDateTimeEnglish("not-a-date"), "");
});
