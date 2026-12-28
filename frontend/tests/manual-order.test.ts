import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isManualOrder,
  manualAccounting,
  matchesSourceFilter,
  validateManualOrderPayload,
} from "../src/lib/manual-order.ts";
import { validateOrderPayload } from "../src/lib/order.ts";

const KNOWN = ["cv-resume", "bdjobs-account", "nu-admission"];

const validBody = {
  source: "facebook",
  name: "Test Customer",
  whatsapp: "01712345678",
  service: "CV বানানো",
  totalAmount: 500,
  paymentMethod: "bkash",
  deliveryAt: "2027-01-05T18:00",
  status: "in_processing",
  note: "Facebook theke order",
};

test("valid facebook manual order passes with free-text work", () => {
  const result = validateManualOrderPayload(validBody);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.source, "facebook");
    assert.equal(result.value.serviceTitle, "CV বানানো");
    assert.equal(result.value.whatsapp, "01712345678");
    assert.equal(result.value.totalAmount, 500);
  }
});

test("legacy mobile/advance/serviceId fields are ignored", () => {
  const result = validateManualOrderPayload({
    ...validBody,
    phone: "01812345678",
    advancePaid: 9999,
    serviceId: "cv-resume",
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal("phone" in result.value, false);
    assert.equal("advancePaid" in result.value, false);
    assert.equal("serviceId" in result.value, false);
    // Confirm WhatsApp uses the WhatsApp field only, not legacy mobile.
    assert.equal(result.value.whatsapp, "01712345678");
  }
});

test("delivery date, work text and total amount are required", () => {
  assert.equal(
    validateManualOrderPayload({ ...validBody, deliveryAt: "" }).ok,
    false
  );
  assert.equal(
    validateManualOrderPayload({ ...validBody, service: "" }).ok,
    false
  );
  assert.equal(
    validateManualOrderPayload({ ...validBody, service: "x".repeat(201) }).ok,
    false
  );
  assert.equal(
    validateManualOrderPayload({ ...validBody, totalAmount: -5 }).ok,
    false
  );
});

test("whatsapp required and must be valid BD", () => {
  assert.equal(
    validateManualOrderPayload({ ...validBody, whatsapp: "" }).ok,
    false
  );
  assert.equal(
    validateManualOrderPayload({ ...validBody, whatsapp: "abc" }).ok,
    false
  );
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
    { source: "facebook", status: "in_processing", totalAmount: 500 },
    { source: "whatsapp", status: "completed", totalAmount: 1000 },
    { source: "facebook", status: "pending", totalAmount: 300 },
    { source: "facebook", status: "cancelled", totalAmount: 9999 },
    { source: "website", status: "completed", totalAmount: 7777 },
    { status: "pending", totalAmount: 5555 },
  ]);
  assert.deepEqual(summary, {
    count: 3,
    totalAmount: 1800,
    completedIncome: 1000,
    pendingAmount: 800,
  });
});

test("public order payload cannot set source or accounting fields", () => {
  const result = validateOrderPayload(
    {
      name: "Public Customer",
      phone: "01712345987",
      whatsapp: "01712345987",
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
