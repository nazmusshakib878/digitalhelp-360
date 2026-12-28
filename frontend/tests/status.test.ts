import { test } from "node:test";
import assert from "node:assert/strict";
import {
  APPLICATION_STATUSES,
  APPLICATION_TO_REQUEST_STATUS,
  REQUEST_STATUSES,
  REQUEST_STATUS_OPTIONS,
  REQUEST_TO_APPLICATION_STATUS,
  isRequestStatus,
  normalizeRequestStatus,
} from "../src/lib/status.ts";

test("request statuses are pending / in_processing / completed / cancelled", () => {
  assert.deepEqual([...REQUEST_STATUSES], [
    "pending",
    "in_processing",
    "completed",
    "cancelled",
  ]);
  assert.equal(REQUEST_STATUS_OPTIONS.length, REQUEST_STATUSES.length);
  for (const option of REQUEST_STATUS_OPTIONS) {
    assert.ok(option.label.length > 0);
  }
});

test("isRequestStatus accepts only canonical request statuses", () => {
  assert.equal(isRequestStatus("pending"), true);
  assert.equal(isRequestStatus("in_processing"), true);
  assert.equal(isRequestStatus("completed"), true);
  assert.equal(isRequestStatus("cancelled"), true);
  // Legacy value is not canonical; normalizeRequestStatus maps it.
  assert.equal(isRequestStatus("in_progress"), false);
  // Application-only statuses are not valid request statuses.
  assert.equal(isRequestStatus("new"), false);
  assert.equal(isRequestStatus("processing"), false);
  assert.equal(isRequestStatus(""), false);
  assert.equal(isRequestStatus(undefined), false);
  assert.equal(isRequestStatus(null), false);
  assert.equal(isRequestStatus(42), false);
});

test("normalizeRequestStatus maps legacy in_progress", () => {
  assert.equal(normalizeRequestStatus("in_progress"), "in_processing");
  assert.equal(normalizeRequestStatus("pending"), "pending");
  assert.equal(normalizeRequestStatus("cancelled"), "cancelled");
  assert.equal(normalizeRequestStatus("bogus"), null);
  assert.equal(normalizeRequestStatus(undefined), null);
});

test("status mapping covers every application status", () => {
  for (const status of APPLICATION_STATUSES) {
    assert.ok(status in APPLICATION_TO_REQUEST_STATUS);
    const mapped = APPLICATION_TO_REQUEST_STATUS[status];
    assert.ok(mapped === null || isRequestStatus(mapped));
  }
  assert.equal(APPLICATION_TO_REQUEST_STATUS.new, "pending");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.documents_needed, "in_processing");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.processing, "in_processing");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.submitted, "in_processing");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.completed, "completed");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.cancelled, "cancelled");
});

test("request -> application -> request round-trips", () => {
  for (const status of REQUEST_STATUSES) {
    const application = REQUEST_TO_APPLICATION_STATUS[status];
    assert.equal(APPLICATION_TO_REQUEST_STATUS[application], status);
  }
});
