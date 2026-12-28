"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { normalizeBdPhone } from "@/lib/phone";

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

  const [bookForm, setBookForm] = useState({ name: "", phone: "", note: "" });
  const [loginPhone, setLoginPhone] = useState("");

  return (
    <>
      {toast && (
        <div className="fixed bottom-20 md:bottom-5 right-5 z-50 bg-[#09283C] text-white text-[14px] font-bold px-4 py-3 rounded-[10px] shadow-lg">
          {toast}
        </div>
      )}

      {bookingTitle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={closeBooking}
        >
          <div
            className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] max-w-[460px] w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const phone = normalizeBdPhone(bookForm.phone);
                if (bookForm.name.trim().length < 2) {
                  showToast(lang === "bn" ? "সঠিক নাম দিন" : "Please enter your name");
                  return;
                }
                if (!phone) {
                  showToast(
                    lang === "bn"
                      ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
                      : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
                  );
                  return;
                }
                try {
                  const res = await fetch("/api/requests", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: bookForm.name.trim(),
                      phone,
                      service: bookingTitle,
                      note: bookForm.note.trim(),
                    }),
                  });
                  if (!res.ok) {
                    const data = await res.json().catch(() => null);
                    throw new Error(data?.error || "Request failed");
                  }
                } catch (err) {
                  showToast(
                    err instanceof Error && err.message !== "Request failed"
                      ? err.message
                      : lang === "bn"
                        ? "অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন বা WhatsApp-এ যোগাযোগ করুন।"
                        : "Could not submit. Please try again or contact us on WhatsApp."
                  );
                  return;
                }
                closeBooking();
                setBookForm({ name: "", phone: "", note: "" });
                showToast(
                  lang === "bn"
                    ? "আপনার আবেদন সহায়তার অনুরোধ জমা হয়েছে!"
                    : "Your assistance request has been submitted!"
                );
              }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[18px] font-bold text-[#09283C] dark:text-white">
                  {bookingTitle}
                </h3>
                <button
                  type="button"
                  onClick={closeBooking}
                  className="text-[#64748B] hover:text-[#09283C] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[14px] text-[#64748B]">
                {lang === "bn"
                  ? "আপনার তথ্য দিন। আমাদের প্রতিনিধি দ্রুত আপনার সাথে যোগাযোগ করবেন।"
                  : "Provide your details. Our team will contact you shortly."}
              </p>
              <input
                required
                type="text"
                placeholder={lang === "bn" ? "আপনার নাম" : "Your Name"}
                value={bookForm.name}
                onChange={(e) => setBookForm({ ...bookForm, name: e.target.value })}
                className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
              />
              <input
                required
                type="tel"
                placeholder={lang === "bn" ? "মোবাইল নম্বর" : "Mobile Number"}
                value={bookForm.phone}
                onChange={(e) => setBookForm({ ...bookForm, phone: e.target.value })}
                className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
              />
              <textarea
                rows={3}
                placeholder={
                  lang === "bn" ? "বিস্তারিত লিখুন (ঐচ্ছিক)" : "Additional note (optional)"
                }
                value={bookForm.note}
                onChange={(e) => setBookForm({ ...bookForm, note: e.target.value })}
                className="border border-[#E2E8F0] rounded-[10px] p-3 text-[15px]"
              />
              <button
                type="submit"
                className="bg-[#008A78] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer hover:bg-[#007364]"
              >
                {lang === "bn" ? "অনুরোধ পাঠান" : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {loginOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setLoginOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-[420px] w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!normalizeBdPhone(loginPhone)) {
                  showToast(
                    lang === "bn"
                      ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
                      : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
                  );
                  return;
                }
                setLoginOpen(false);
                setLoginPhone("");
                showToast(
                  lang === "bn"
                    ? "OTP লগইন এখনো চালু হয়নি — শীঘ্রই আসছে।"
                    : "OTP login is not active yet — coming soon."
                );
              }}
              className="flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-[#09283C]">
                  {lang === "bn" ? "অ্যাকাউন্টে লগইন" : "Account Login"}
                </h3>
                <button
                  type="button"
                  onClick={() => setLoginOpen(false)}
                  className="text-[#64748B] hover:text-[#09283C] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                required
                type="tel"
                placeholder="01XXXXXXXXX"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
              />
              <button
                type="submit"
                className="bg-[#008A78] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer hover:bg-[#007364]"
              >
                {lang === "bn" ? "লগইন করুন" : "Login"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
