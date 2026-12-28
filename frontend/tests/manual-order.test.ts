import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dueAmount,
  isManualOrder,
  manualAccounting,
  matchesSourceFilter,
  paymentStatusFor,
  validateManualOrderPayload,
} from "../src/lib/manual-order.ts";
import { validateOrderPayload } from "../src/lib/order.ts";

const KNOWN = ["cv-resume", "bdjobs-account", "nu-admission"];

const validBody = {
  source: "facebook",
  name: "Test Customer",
  phone: "01712345678",
  serviceId: "cv-resume",
  service: "প্রফেশনাল সিভি ও রেজুমে",
  totalAmount: 500,
  advancePaid: 200,
  paymentMethod: "bkash",
  deliveryAt: "2027-01-05T18:00",
  status: "in_processing",
  note: "Facebook theke order",
};

test("valid facebook manual order passes with due + payment status", () => {
  const result = validateManualOrderPayload(validBody, KNOWN);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.source, "facebook");
    assert.equal(result.value.paymentStatus, "partial");
    assert.equal(dueAmount(result.value), 300);
    assert.equal(result.value.whatsapp, "01712345678");
  }
});

test("advance greater than total is blocked", () => {
  const result = validateManualOrderPayload(
    { ...validBody, totalAmount: 300, advancePaid: 500 },
    KNOWN
  );
  assert.equal(result.ok, false);
});

test("delivery date is required and phone must be valid BD if given", () => {
  assert.equal(
    validateManualOrderPayload({ ...validBody, deliveryAt: "" }, KNOWN).ok,
    false
  );
  assert.equal(
    validateManualOrderPayload({ ...validBody, phone: "abc" }, KNOWN).ok,
    false
  );
  // Phone optional for Facebook customers.
  assert.equal(
    validateManualOrderPayload({ ...validBody, phone: "" }, KNOWN).ok,
    true
  );
});

test("custom service text is allowed", () => {
  const result = validateManualOrderPayload(
    { ...validBody, serviceId: "custom", service: "Custom kaj" },
    KNOWN
  );
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.serviceId, "");
});

test("payment status derives from amounts", () => {
  assert.equal(paymentStatusFor(500, 500), "paid");
  assert.equal(paymentStatusFor(500, 100), "partial");
  assert.equal(paymentStatusFor(500, 0), "unpaid");
  assert.equal(dueAmount({ totalAmount: 500, advancePaid: 700 }), 0);
});

test("source filter separates website vs manual orders", () => {
  assert.equal(isManualOrder({ source: "facebook" }), true);
  assert.equal(isManualOrder({ source: "website" }), false);
  assert.equal(isManualOrder({}), false);
  assert.equal(matchesSourceFilter({ source: "facebook" }, "manual"), true);
  assert.equal(matchesSourceFilter({ source: "facebook" }, "website"), false);
  assert.equal(matchesSourceFilter({ source: "website" }, "website"), true);
  assert.equal(matchesSourceFilter({}, "website"), true);
  assert.equal(matchesSourceFilter({ source: "facebook" }, "all"), true);
});

test("manual accounting counts only manual, non-cancelled orders", () => {
  const summary = manualAccounting([
    { source: "facebook", status: "in_processing", totalAmount: 500, advancePaid: 200 },
    { source: "whatsapp", status: "completed", totalAmount: 1000, advancePaid: 1000 },
    { source: "facebook", status: "cancelled", totalAmount: 9999, advancePaid: 9999 },
    { source: "website", status: "completed", totalAmount: 7777, advancePaid: 7777 },
    { status: "pending", totalAmount: 5555, advancePaid: 5555 },
  ]);
  assert.deepEqual(summary, {
    count: 2,
    totalAmount: 1500,
    advancePaid: 1200,
    due: 300,
    completedIncome: 1000,
  });
});

test("public order payload cannot set source or accounting fields", () => {
  const result = validateOrderPayload(
    {
      name: "Public Customer",
      phone: "01712345678",
      serviceId: "cv-resume",
      source: "facebook",
      totalAmount: 9999,
      advancePaid: 9999,
      deliveryAt: "2027-01-05T18:00",
    },
    KNOWN
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal("source" in result.value, false);
    assert.equal("totalAmount" in result.value, false);
    assert.equal("advancePaid" in result.value, false);
    assert.equal("deliveryAt" in result.value, false);
  }
});
