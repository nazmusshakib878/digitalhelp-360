import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidBdPhone, normalizeBdPhone } from "../src/lib/phone.ts";

test("normalizeBdPhone accepts local 01XXXXXXXXX numbers", () => {
  assert.equal(normalizeBdPhone("01712345678"), "01712345678");
  assert.equal(normalizeBdPhone("01926801880"), "01926801880");
  assert.equal(normalizeBdPhone("01312345678"), "01312345678");
});

test("normalizeBdPhone strips country code and separators", () => {
  assert.equal(normalizeBdPhone("+8801712345678"), "01712345678");
  assert.equal(normalizeBdPhone("8801712345678"), "01712345678");
  assert.equal(normalizeBdPhone("+880 1712-345678"), "01712345678");
  assert.equal(normalizeBdPhone("01712 345 678"), "01712345678");
  assert.equal(normalizeBdPhone("(01712) 345678"), "01712345678");
});

test("normalizeBdPhone rejects invalid numbers", () => {
  assert.equal(normalizeBdPhone(""), null);
  assert.equal(normalizeBdPhone("0171234567"), null); // too short
  assert.equal(normalizeBdPhone("017123456789"), null); // too long
  assert.equal(normalizeBdPhone("01212345678"), null); // 012 is not a mobile prefix
  assert.equal(normalizeBdPhone("02712345678"), null); // landline-style prefix
  assert.equal(normalizeBdPhone("+8801212345678"), null);
  assert.equal(normalizeBdPhone("0171234567a"), null);
  assert.equal(normalizeBdPhone("abcdefghijk"), null);
});

test("isValidBdPhone mirrors normalizeBdPhone", () => {
  assert.equal(isValidBdPhone("01812345678"), true);
  assert.equal(isValidBdPhone("+8801812345678"), true);
  assert.equal(isValidBdPhone("0181234567"), false);
  assert.equal(isValidBdPhone(""), false);
});
