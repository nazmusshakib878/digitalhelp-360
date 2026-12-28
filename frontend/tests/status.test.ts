import { test } from "node:test";
import assert from "node:assert/strict";
import {
  APPLICATION_STATUSES,
  APPLICATION_TO_REQUEST_STATUS,
  REQUEST_STATUSES,
  REQUEST_STATUS_OPTIONS,
  REQUEST_TO_APPLICATION_STATUS,
  isRequestStatus,
} from "../src/lib/status.ts";

test("request statuses match the service_requests CHECK constraint", () => {
  assert.deepEqual([...REQUEST_STATUSES], [
    "pending",
    "in_progress",
    "completed",
  ]);
  assert.equal(REQUEST_STATUS_OPTIONS.length, REQUEST_STATUSES.length);
  for (const option of REQUEST_STATUS_OPTIONS) {
    assert.ok(option.label.length > 0);
  }
});

test("isRequestStatus accepts only request statuses", () => {
  assert.equal(isRequestStatus("pending"), true);
  assert.equal(isRequestStatus("in_progress"), true);
  assert.equal(isRequestStatus("completed"), true);
  // Application-only statuses are not valid request statuses.
  assert.equal(isRequestStatus("new"), false);
  assert.equal(isRequestStatus("processing"), false);
  assert.equal(isRequestStatus("cancelled"), false);
  assert.equal(isRequestStatus(""), false);
  assert.equal(isRequestStatus(undefined), false);
  assert.equal(isRequestStatus(null), false);
  assert.equal(isRequestStatus(42), false);
});

test("status mapping covers every application status", () => {
  for (const status of APPLICATION_STATUSES) {
    assert.ok(status in APPLICATION_TO_REQUEST_STATUS);
    const mapped = APPLICATION_TO_REQUEST_STATUS[status];
    assert.ok(mapped === null || isRequestStatus(mapped));
  }
  assert.equal(APPLICATION_TO_REQUEST_STATUS.new, "pending");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.documents_needed, "in_progress");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.processing, "in_progress");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.submitted, "in_progress");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.completed, "completed");
  assert.equal(APPLICATION_TO_REQUEST_STATUS.cancelled, null);
});

test("request -> application -> request round-trips", () => {
  for (const status of REQUEST_STATUSES) {
    const application = REQUEST_TO_APPLICATION_STATUS[status];
    assert.equal(APPLICATION_TO_REQUEST_STATUS[application], status);
  }
});
