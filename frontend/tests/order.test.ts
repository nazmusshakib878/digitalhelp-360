import { test } from "node:test";
import assert from "node:assert/strict";
import {
  confirmMessageBn,
  customerWhatsAppLink,
  customerWhatsAppNumber,
  fieldsForService,
  HIGHLIGHT_SERVICE_IDS,
  makeOrderReference,
  isValidUploadPathname,
  validateDocumentRefs,
  validateFiles,
  validateOrderPayload,
} from "../src/lib/order.ts";

const KNOWN = [
  "cv-resume",
  "bdjobs-account",
  "linkedin-profile",
  "bdjobs-linkedin",
  "nu-admission",
  "general-digital",
];

test("highlight services are CV, Bdjobs, LinkedIn, NU in that order", () => {
  assert.deepEqual([...HIGHLIGHT_SERVICE_IDS], [
    "cv-resume",
    "bdjobs-account",
    "linkedin-profile",
    "nu-admission",
  ]);
});

test("each highlight service has its own information fields", () => {
  const keys = (id: string) => fieldsForService(id).map((f) => f.key);
  assert.ok(keys("cv-resume").includes("targetJob"));
  assert.ok(keys("cv-resume").includes("education"));
  assert.ok(keys("bdjobs-account").includes("accountContact"));
  assert.ok(keys("linkedin-profile").includes("profileUrl"));
  assert.ok(keys("nu-admission").includes("sscInfo"));
  assert.ok(keys("nu-admission").includes("hscInfo"));
  assert.ok(keys("nu-admission").includes("collegeChoices"));
  // No field ever asks for a password.
  for (const id of KNOWN) {
    for (const field of fieldsForService(id)) {
      assert.ok(!/password|otp/i.test(field.key), `${id}.${field.key}`);
    }
  }
});

test("validateOrderPayload accepts a structured highlight order", () => {
  const result = validateOrderPayload(
    {
      serviceId: "bdjobs-account",
      service: "Bdjobs অ্যাকাউন্ট আপডেট",
      name: "Test User",
      phone: "+8801712345987",
      whatsapp: "01712345987",
      email: "user@example.com",
      note: "please update",
      deadline: "3 days",
      extraFields: {
        accountContact: "user@example.com",
        targetCategory: "Bank",
        password: "should-be-dropped",
        hacker: "drop me",
      },
    },
    KNOWN
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.phone, "01712345987");
    assert.equal(result.value.extraFields.accountContact, "user@example.com");
    assert.equal(result.value.extraFields.password, undefined);
    assert.equal(result.value.extraFields.hacker, undefined);
  }
});

test("validateOrderPayload stays backward compatible with the lead form", () => {
  const result = validateOrderPayload(
    { name: "Lead User", phone: "01812345987", whatsapp: "01812345987", service: "Some Service", note: "hi" },
    KNOWN
  );
  assert.equal(result.ok, true);
});

test("validateOrderPayload rejects bad phone, email, service and oversize fields", () => {
  const base = { serviceId: "cv-resume", name: "Test User", phone: "01712345987", whatsapp: "01712345987" };
  assert.equal(validateOrderPayload({ ...base, phone: "123" }, KNOWN).ok, false);
  assert.equal(validateOrderPayload({ ...base, name: "x" }, KNOWN).ok, false);
  assert.equal(
    validateOrderPayload({ ...base, email: "not-an-email" }, KNOWN).ok,
    false
  );
  assert.equal(
    validateOrderPayload({ ...base, whatsapp: "999" }, KNOWN).ok,
    false
  );
  assert.equal(
    validateOrderPayload({ ...base, serviceId: "unknown-service" }, KNOWN).ok,
    false
  );
  assert.equal(
    validateOrderPayload(
      { ...base, extraFields: { targetJob: "x".repeat(201) } },
      KNOWN
    ).ok,
    false
  );
});

test("validateFiles enforces type, per-file, count and total limits", () => {
  const pdf = { name: "cv.pdf", size: 1024, type: "application/pdf" };
  const jpg = { name: "photo.jpg", size: 2048, type: "image/jpeg" };
  assert.equal(validateFiles([]), null);
  assert.equal(validateFiles([pdf, jpg]), null);
  assert.ok(validateFiles([{ name: "evil.exe", size: 10, type: "application/octet-stream" }]));
  assert.ok(validateFiles([{ name: "script.js", size: 10, type: "text/javascript" }]));
  // New large limits: 25 MB/file, 20 files, 100 MB total, more types.
  assert.equal(validateFiles([{ name: "big.pdf", size: 24 * 1024 * 1024, type: "application/pdf" }]), null);
  assert.ok(validateFiles([{ name: "big.pdf", size: 26 * 1024 * 1024, type: "application/pdf" }]));
  assert.equal(validateFiles([
    { name: "cv.docx", size: 1024, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    { name: "photo.webp", size: 1024, type: "image/webp" },
    { name: "sheet.xlsx", size: 1024, type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    { name: "note.txt", size: 1024, type: "text/plain" },
    { name: "old.doc", size: 1024, type: "application/msword" },
  ]), null);
  assert.ok(validateFiles(Array.from({ length: 21 }, () => pdf)));
  const tenMb = { name: "a.pdf", size: 10 * 1024 * 1024, type: "application/pdf" };
  assert.equal(validateFiles(Array.from({ length: 10 }, () => tenMb)), null); // 100 MB
  assert.ok(validateFiles(Array.from({ length: 11 }, () => tenMb))); // 110 MB total
  assert.ok(validateFiles([{ name: "empty.pdf", size: 0, type: "application/pdf" }]));
});

test("upload pathname + document refs are restricted", () => {
  const good = "documents/tmp-123e4567-e89b-12d3-a456-426614174000/abc-cv.pdf";
  assert.equal(isValidUploadPathname(good), true);
  assert.equal(isValidUploadPathname("orders/req-1.json"), false);
  assert.equal(isValidUploadPathname("documents/tmp-123e4567-e89b-12d3-a456-426614174000/evil.exe"), false);
  assert.equal(isValidUploadPathname("../documents/tmp-123e4567-e89b-12d3-a456-426614174000/cv.pdf"), false);
  assert.equal(validateDocumentRefs(undefined).ok, true);
  assert.equal(validateDocumentRefs([{ name: "cv.pdf", size: 2048, pathname: good }]).ok, true);
  assert.equal(validateDocumentRefs([{ name: "cv.pdf", size: 2048, pathname: "orders/x.json" }]).ok, false);
  assert.equal(validateDocumentRefs("nope").ok, false);
});

test("order with only name, mobile and service succeeds (info optional)", () => {
  for (const serviceId of ["linkedin-profile", "bdjobs-account", "cv-resume", "nu-admission"]) {
    const result = validateOrderPayload(
      { name: "Test User", phone: "01926801880", whatsapp: "01926801880", serviceId, extraFields: {} },
      KNOWN
    );
    assert.equal(result.ok, true, serviceId);
  }
});

test("makeOrderReference and confirm message carry the reference", () => {
  const ref = makeOrderReference(new Date(2026, 11, 28), "k8qx2m-uuid");
  assert.match(ref, /^DH360-2612-[A-Z0-9]{6}$/);
  const message = confirmMessageBn({
    name: "Test User",
    service: "প্রফেশনাল সিভি",
    reference: ref,
  });
  assert.ok(message.includes(ref));
  assert.ok(message.includes("Test User"));
  assert.ok(message.includes("Accept"));
});

test("orderWhatsAppMessageBn carries the full order to the owner number", async () => {
  const { orderWhatsAppMessageBn, whatsappLink, SUPPORT_WHATSAPP } =
    await import("../src/lib/order.ts");
  const msg = orderWhatsAppMessageBn({
    reference: "DH360-2612-TEST01",
    service: "প্রফেশনাল সিভি ও রেজুমে",
    serviceId: "cv-resume",
    name: "Test User",
    phone: "01926801880",
    email: "user@example.com",
    deadline: "3 days",
    note: "urgent",
    extraFields: { targetJob: "Bank officer", education: "BBA" },
    documentNames: ["cv.pdf", "photo.jpg"],
  });
  assert.ok(msg.includes("DH360-2612-TEST01"));
  assert.ok(msg.includes("Test User"));
  assert.ok(msg.includes("01926801880"));
  assert.ok(msg.includes("Bank officer"));
  assert.ok(msg.includes("cv.pdf"));
  assert.ok(msg.includes("অ্যাটাচ"));
  const link = whatsappLink(msg);
  assert.ok(link.startsWith(`https://wa.me/${SUPPORT_WHATSAPP}?text=`));
  assert.equal(SUPPORT_WHATSAPP, "8801926801880");
  assert.ok(decodeURIComponent(link.split("text=")[1]).includes("DH360-2612-TEST01"));
});

test("customer WhatsApp confirm goes to the customer, never the owner", () => {
  const msg = "confirm";
  // WhatsApp field wins over mobile field.
  assert.equal(
    customerWhatsAppNumber({ phone: "01812345678", whatsapp: "01712345678" }),
    "01712345678"
  );
  assert.ok(
    customerWhatsAppLink(
      { phone: "01812345678", whatsapp: "01712345678" },
      msg
    )?.startsWith("https://wa.me/8801712345678?text=")
  );
  // Only mobile field.
  assert.ok(
    customerWhatsAppLink({ phone: "01812345678" }, msg)?.startsWith(
      "https://wa.me/8801812345678?text="
    )
  );
  // +880 / 880 / 01 formats all normalize to the same customer number.
  for (const raw of ["+8801712345678", "8801712345678", "01712345678"]) {
    assert.equal(customerWhatsAppNumber({ phone: raw }), "01712345678");
  }
  // Invalid or missing customer number: no link, and never the owner number.
  assert.equal(customerWhatsAppNumber({ phone: "999", whatsapp: "abc" }), null);
  assert.equal(customerWhatsAppLink({ phone: "999" }, msg), null);
  assert.equal(customerWhatsAppLink({}, msg), null);
  const link = customerWhatsAppLink({ phone: "01712345678" }, msg);
  assert.ok(link && !link.includes("8801926801880"));
});

test("password-like fields are never accepted or stored", () => {
  const result = validateOrderPayload(
    {
      name: "Test User",
      phone: "01926801880",
      whatsapp: "01926801880",
      serviceId: "linkedin-profile",
      password: "secret123",
      extraFields: { profileUrl: "linkedin.com/in/test", password: "secret123", linkedinPassword: "x" },
    },
    KNOWN
  );
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(Object.keys(result.value.extraFields), ["profileUrl"]);
    assert.ok(!JSON.stringify(result.value).includes("secret123"));
  }
});

test("LinkedIn/Bdjobs forms are minimal (username only, owner contacts)", () => {
  assert.deepEqual(fieldsForService("linkedin-profile").map((f) => f.key), ["profileUrl"]);
  assert.deepEqual(fieldsForService("bdjobs-account").map((f) => f.key), ["accountContact"]);
});

test("whatsapp required and fake name/number blocked", () => {
  const ok = { name: "Rahim Uddin", phone: "01712345987", whatsapp: "01712345987", serviceId: "cv-resume" };
  assert.equal(validateOrderPayload(ok, KNOWN).ok, true);
  assert.equal(validateOrderPayload({ ...ok, whatsapp: "" }, KNOWN).ok, false);
  assert.equal(validateOrderPayload({ ...ok, name: "test" }, KNOWN).ok, false);
  assert.equal(validateOrderPayload({ ...ok, name: "abc" }, KNOWN).ok, false);
  assert.equal(validateOrderPayload({ ...ok, whatsapp: "01711111111" }, KNOWN).ok, false);
  assert.equal(validateOrderPayload({ ...ok, phone: "01712345678" }, KNOWN).ok, false);
});
