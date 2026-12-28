"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { normalizeBdPhone } from "@/lib/phone";
import { orderWhatsAppMessageBn, whatsappLink } from "@/lib/order";

/** Keep focus inside an open dialog; Escape closes it. */
function useDialogA11y(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const firstField =
      dialog?.querySelector<HTMLElement>("input, textarea, select") ??
      dialog?.querySelector<HTMLElement>("button");
    (firstField ?? dialog)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnFocusRef.current?.focus?.();
    };
    // onClose identity changes each render; the dialog open state drives this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return dialogRef;
}

function storeMyRequest(entry: {
  id: string;
  reference?: string;
  service: string;
  name: string;
  phone: string;
  createdAt: string;
  status: string;
  note?: string;
  saved?: boolean;
  whatsappHandoff?: boolean;
  whatsappSent?: boolean;
}) {
  try {
    const existing = JSON.parse(localStorage.getItem("dh360-my-requests") || "[]");
    const list = Array.isArray(existing) ? existing : [];
    const next = [entry, ...list.filter((r) => r?.id !== entry.id)].slice(0, 50);
    localStorage.setItem("dh360-my-requests", JSON.stringify(next));
  } catch {
    // local history is best-effort; the request itself already succeeded
  }
}

export function GlobalModals() {
  const {
    lang,
    bookingTitle,
    closeBooking,
    loginOpen,
    setLoginOpen,
    toast,
    showToast,
  } = useApp();
  const bn = lang === "bn";

  const [bookForm, setBookForm] = useState({ name: "", phone: "", whatsapp: "", note: "", website: "" });
  const [formStartedAt, setFormStartedAt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [prevBookingTitle, setPrevBookingTitle] = useState(bookingTitle);
  if (bookingTitle !== prevBookingTitle) {
    setPrevBookingTitle(bookingTitle);
    setFormError(""); setSuccessRef(null); setFallbackUrl(""); setSubmitting(false);
  }
  const [loginPhone, setLoginPhone] = useState("");
  const bookingDialogRef = useDialogA11y(Boolean(bookingTitle), closeBooking);
  const loginDialogRef = useDialogA11y(loginOpen, () => setLoginOpen(false));

  const labelClass = "block font-bold text-[#10283D] dark:text-white text-[14px] mb-1.5";
  const fieldClass =
    "w-full border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[16px]";

  return (
    <>
      <div aria-live="polite" role="status" className="pointer-events-none">
        {toast && (
          <div className="fixed bottom-20 md:bottom-5 right-5 z-[70] bg-[#09283C] text-white text-[14px] font-bold px-4 py-3 rounded-[10px] shadow-lg max-w-[90vw]">
            {toast}
          </div>
        )}
      </div>

      {bookingTitle && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={closeBooking}
        >
          <div
            ref={bookingDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-dialog-title"
            className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] max-w-[460px] w-full p-5 sm:p-6 shadow-xl max-h-[92dvh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onChange={() => {
                if (!formStartedAt) setFormStartedAt(Date.now());
              }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (submitting) return;
                setFormError(""); setFallbackUrl("");
                const phone = normalizeBdPhone(bookForm.phone);
                if (bookForm.name.trim().length < 2) {
                  setFormError(bn ? "সঠিক নাম দিন" : "Please enter your name");
                  return;
                }
                if (!phone) {
                  setFormError(
                    bn
                      ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
                      : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
                  );
                  return;
                }
                const whatsapp = normalizeBdPhone(bookForm.whatsapp);
                if (!whatsapp) {
                  setFormError(
                    bn
                      ? "WhatsApp নম্বর অবশ্যই দিতে হবে (01XXXXXXXXX)"
                      : "WhatsApp number is required (01XXXXXXXXX)"
                  );
                  return;
                }
                setSubmitting(true);
                let reference: string | null = null;
                let saved = true;
                try {
                  const res = await fetch("/api/requests", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: bookForm.name.trim(),
                      phone,
                      whatsapp,
                      service: bookingTitle,
                      note: bookForm.note.trim(),
                      website: bookForm.website,
                      formStartedAt,
                    }),
                  });
                  const data = await res.json().catch(() => null);
                  if (!res.ok && res.status < 500) {
                    throw new Error(data?.error || "Request failed");
                  }
                  saved = res.ok && data?.saved !== false;
                  reference =
                    typeof data?.reference === "string" && data.reference
                      ? data.reference
                      : typeof data?.request?.id === "string"
                        ? data.request.id
                        : null;
                } catch (err) {
                  if (err instanceof Error && err.message !== "Request failed") {
                    setSubmitting(false);
                    setFormError(err.message);
                    return;
                  }
                  saved = false;
                }
                setSubmitting(false);
                const entryId = reference || `wa-${Date.now()}`;
                storeMyRequest({
                  id: entryId,
                  reference: reference || undefined,
                  service: bookingTitle,
                  name: bookForm.name.trim(),
                  phone,
                  createdAt: new Date().toISOString(),
                  status: "pending",
                  note: bookForm.note.trim(),
                  saved,
                  whatsappHandoff: !saved,
                  whatsappSent: !saved,
                });
                if (!saved) {
                  // Mobile browsers block window.open after await; show a
                  // tappable WhatsApp button inside the modal instead.
                  setFallbackUrl(whatsappLink(orderWhatsAppMessageBn({
                    reference: reference || undefined,
                    service: bookingTitle,
                    name: bookForm.name.trim(),
                    phone,
                    note: bookForm.note.trim(),
                  })));
                  setFormError(bn ? "অনুরোধ সংরক্ষণ করা যায়নি। নিচের WhatsApp বাটনে চাপ দিয়ে পাঠান।" : "Could not save. Tap the WhatsApp button below to send it.");
                  return;
                }
                setSuccessRef(reference || "");
                setBookForm({ name: "", phone: "", whatsapp: "", note: "", website: "" });
                showToast(bn ? "আপনার অনুরোধ জমা হয়েছে!" : "Your request has been submitted!");
              }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3
                  id="booking-dialog-title"
                  className="text-[18px] font-bold text-[#09283C] dark:text-white"
                >
                  {bookingTitle}
                </h3>
                <button
                  type="button"
                  onClick={closeBooking}
                  aria-label={bn ? "বন্ধ করুন" : "Close"}
                  className="text-[#64748B] hover:text-[#09283C] cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-[#64748B]">
                {bn
                  ? "আপনার তথ্য দিন। আমাদের প্রতিনিধি দ্রুত আপনার সাথে যোগাযোগ করবেন।"
                  : "Provide your details. Our team will contact you shortly."}
              </p>
              <div>
                <label htmlFor="booking-name" className={labelClass}>
                  {bn ? "আপনার নাম" : "Your Name"}
                </label>
                <input
                  id="booking-name"
                  required
                  type="text"
                  autoComplete="name"
                  placeholder={bn ? "আপনার নাম" : "Your Name"}
                  value={bookForm.name}
                  onChange={(e) => setBookForm({ ...bookForm, name: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="booking-phone" className={labelClass}>
                  {bn ? "মোবাইল নম্বর" : "Mobile Number"}
                </label>
                <input
                  id="booking-phone"
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  value={bookForm.phone}
                  onChange={(e) => setBookForm({ ...bookForm, phone: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="booking-whatsapp" className={labelClass}>
                  {bn ? "WhatsApp নম্বর *" : "WhatsApp Number *"}
                </label>
                <input
                  id="booking-whatsapp"
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  value={bookForm.whatsapp}
                  onChange={(e) => setBookForm({ ...bookForm, whatsapp: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <input
                type="text"
                name="website"
                value={bookForm.website}
                onChange={(e) => setBookForm({ ...bookForm, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div>
                <label htmlFor="booking-note" className={labelClass}>
                  {bn ? "বিস্তারিত (ঐচ্ছিক)" : "Additional note (optional)"}
                </label>
                <textarea
                  id="booking-note"
                  rows={3}
                  placeholder={
                    bn ? "বিস্তারিত লিখুন (ঐচ্ছিক)" : "Additional note (optional)"
                  }
                  value={bookForm.note}
                  onChange={(e) => setBookForm({ ...bookForm, note: e.target.value })}
                  className="w-full border border-[#E2E8F0] rounded-[10px] p-3 text-[15px]"
                />
              </div>
              {formError && (
                <p role="alert" className="text-[14px] font-bold text-red-600 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-[10px] px-3 py-2.5">{formError}</p>
              )}
              {fallbackUrl && (
                <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="text-center bg-[#25D366] text-white font-bold text-[15px] min-h-[48px] leading-[48px] rounded-[10px]">WhatsApp-এ পাঠান</a>
              )}
              {successRef !== null ? (
                <div role="status" className="text-center bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-[10px] px-3 py-3">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300">{bn ? "✅ আপনার অনুরোধ জমা হয়েছে!" : "✅ Your request has been submitted!"}</p>
                  {successRef && <p className="text-[14px] mt-1">{bn ? "রেফারেন্স:" : "Reference:"} <b>{successRef}</b></p>}
                  <button type="button" onClick={closeBooking} className="mt-3 w-full bg-[#008A78] text-white font-bold min-h-[48px] rounded-[10px] cursor-pointer">{bn ? "ঠিক আছে" : "OK"}</button>
                </div>
              ) : (
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#008A78] text-white font-bold text-[16px] min-h-[52px] rounded-[10px] cursor-pointer hover:bg-[#007364] disabled:opacity-60 disabled:cursor-wait"
              >
                {submitting ? (bn ? "পাঠানো হচ্ছে..." : "Sending...") : (bn ? "অনুরোধ পাঠান" : "Submit Request")}
              </button>
              )}
            </form>
          </div>
        </div>
      )}

      {loginOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setLoginOpen(false)}
        >
          <div
            ref={loginDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-dialog-title"
            className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-[420px] w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!normalizeBdPhone(loginPhone)) {
                  showToast(
                    bn
                      ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
                      : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
                  );
                  return;
                }
                setLoginOpen(false);
                setLoginPhone("");
                showToast(
                  bn
                    ? "OTP লগইন এখনো চালু হয়নি — শীঘ্রই আসছে।"
                    : "OTP login is not active yet — coming soon."
                );
              }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h3
                  id="login-dialog-title"
                  className="text-[18px] font-bold text-[#09283C]"
                >
                  {bn ? "অ্যাকাউন্টে লগইন" : "Account Login"}
                </h3>
                <button
                  type="button"
                  onClick={() => setLoginOpen(false)}
                  aria-label={bn ? "বন্ধ করুন" : "Close"}
                  className="text-[#64748B] hover:text-[#09283C] cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div>
                <label htmlFor="login-phone" className={labelClass}>
                  {bn ? "মোবাইল নম্বর" : "Mobile Number"}
                </label>
                <input
                  id="login-phone"
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <button
                type="submit"
                className="bg-[#008A78] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer hover:bg-[#007364]"
              >
                {bn ? "লগইন করুন" : "Login"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
