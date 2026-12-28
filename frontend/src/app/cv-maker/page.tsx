"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Printer, ShieldCheck, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isValidBdPhone, normalizeBdPhone } from "@/lib/phone";

type CvDraft = {
  name: string;
  phone: string;
  email: string;
  address: string;
  objective: string;
  education: string;
  experience: string;
  skills: string;
};

const EMPTY: CvDraft = {
  name: "",
  phone: "",
  email: "",
  address: "",
  objective: "",
  education: "",
  experience: "",
  skills: "",
};

const DRAFT_KEY = "dh360-cv-draft";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function lines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CvMakerPage() {
  const { lang, openBooking, showToast } = useApp();
  const bn = lang === "bn";
  const [draft, setDraft] = useState<CvDraft>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CvDraft, string>>>({});
  const [loaded, setLoaded] = useState(false);

  // Restore the browser-local draft after mount (hydration-safe).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (saved && typeof saved === "object") {
        setDraft({ ...EMPTY, ...saved });
      }
    } catch {
      // ignore corrupted draft
    }
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (loaded) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft, loaded]);

  const set = (field: keyof CvDraft) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setDraft((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof CvDraft, string>> = {};
    if (draft.name.trim().length < 2)
      next.name = bn ? "আপনার পুরো নাম লিখুন" : "Enter your full name";
    if (!isValidBdPhone(draft.phone))
      next.phone = bn
        ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
        : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)";
    if (draft.email.trim() && !EMAIL_RE.test(draft.email.trim()))
      next.email = bn ? "সঠিক ইমেইল ঠিকানা দিন" : "Enter a valid email address";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      showToast(
        bn ? "লাল চিহ্নিত ঘরগুলো ঠিক করুন" : "Please fix the highlighted fields"
      );
      return false;
    }
    return true;
  };

  const phoneDisplay = normalizeBdPhone(draft.phone) ?? draft.phone.trim();
  const fileBase =
    draft.name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "CV";

  const sectionText = (title: string, items: string[]) =>
    items.length ? `\n${title}\n${items.map((i) => `- ${i}`).join("\n")}\n` : "";

  const buildText = () =>
    [
      draft.name.trim(),
      [phoneDisplay, draft.email.trim(), draft.address.trim()].filter(Boolean).join(" | "),
      draft.objective.trim() ? `\nObjective\n${draft.objective.trim()}\n` : "",
      sectionText("Education", lines(draft.education)),
      sectionText("Experience", lines(draft.experience)),
      sectionText("Skills", lines(draft.skills)),
    ]
      .filter(Boolean)
      .join("\n");

  const buildHtml = () => {
    const section = (title: string, items: string[]) =>
      items.length
        ? `<h2>${title}</h2><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
        : "";
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${escapeHtml(draft.name.trim())} — CV</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 24px;color:#10283D;line-height:1.55}h1{margin:0 0 4px;font-size:28px}h2{font-size:16px;text-transform:uppercase;letter-spacing:.05em;border-bottom:2px solid #008A78;padding-bottom:4px;margin:24px 0 8px}.contact{color:#475569}ul{margin:0;padding-left:20px}</style>
</head><body>
<h1>${escapeHtml(draft.name.trim())}</h1>
<p class="contact">${[phoneDisplay, draft.email.trim(), draft.address.trim()]
      .filter(Boolean)
      .map(escapeHtml)
      .join(" | ")}</p>
${draft.objective.trim() ? `<h2>Objective</h2><p>${escapeHtml(draft.objective.trim())}</p>` : ""}
${section("Education", lines(draft.education))}
${section("Experience", lines(draft.experience))}
${section("Skills", lines(draft.skills))}
</body></html>`;
  };

  const fieldClass =
    "w-full border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white focus:outline-none focus:border-[#008A78]";
  const labelClass = "block font-bold text-[#10283D] text-[14px] mb-1.5";

  const renderField = (
    field: keyof CvDraft,
    labelBn: string,
    labelEn: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div>
      <label htmlFor={`cv-${field}`} className={labelClass}>
        {bn ? labelBn : labelEn}
      </label>
      <input
        id={`cv-${field}`}
        value={draft[field]}
        onChange={set(field)}
        aria-invalid={Boolean(errors[field])}
        className={`${fieldClass} ${errors[field] ? "border-[#DC2626]" : ""}`}
        {...props}
      />
      {errors[field] && (
        <p role="alert" className="text-[#DC2626] text-[13px] font-medium mt-1">
          {errors[field]}
        </p>
      )}
    </div>
  );

  const renderArea = (
    field: keyof CvDraft,
    labelBn: string,
    labelEn: string,
    hintBn: string,
    hintEn: string,
    rows = 4
  ) => (
    <div>
      <label htmlFor={`cv-${field}`} className={labelClass}>
        {bn ? labelBn : labelEn}
      </label>
      <textarea
        id={`cv-${field}`}
        value={draft[field]}
        onChange={set(field)}
        rows={rows}
        placeholder={bn ? hintBn : hintEn}
        className={`${fieldClass} py-2.5`}
      />
    </div>
  );

  const previewSection = (titleBn: string, titleEn: string, items: string[]) =>
    items.length > 0 ? (
      <div>
        <h3 className="font-bold text-[#008A78] text-[13px] uppercase tracking-wider border-b-2 border-[#008A78] pb-1 mb-2">
          {bn ? titleBn : titleEn}
        </h3>
        <ul className="list-disc pl-5 flex flex-col gap-1 text-[14px] text-[#10283D]">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Print rules: only the CV preview prints — form, header and footer hide. */}
      <style>{`
        @media print {
          header, footer, .cv-no-print { display: none !important; }
          body { background: #fff !important; }
          .cv-print-area {
            position: absolute; inset: 0; margin: 0 !important;
            border: none !important; box-shadow: none !important;
            max-width: none !important; width: 100% !important;
          }
        }
      `}</style>

      <section className="cv-no-print bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#F5F3FF] text-[#7C3AED] p-2.5 rounded-[10px]">
            <FileText className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-[#09283C] text-[28px] sm:text-[34px]">
            {bn ? "নিজে CV তৈরি করুন" : "Build Your CV"}
          </h1>
        </div>
        <p className="text-[#64748B] text-[15px]">
          {bn
            ? "নিচের ফর্মটি পূরণ করুন — পাশে সরাসরি প্রিভিউ দেখবেন। প্রিন্ট করে PDF সেভ করা, অথবা HTML/টেক্সট ফাইল ডাউনলোড করা যাবে।"
            : "Fill in the form and watch the live preview. Print to PDF, or download an HTML/text file."}
        </p>
        <p className="inline-flex items-start gap-2 bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-[13px] font-medium px-3 py-2.5 rounded-[10px]">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          {bn
            ? "আপনার তথ্য শুধু এই ব্রাউজারেই থাকে (খসড়া হিসেবে সেভ হয়) — কোথাও আপলোড হয় না।"
            : "Your data stays in this browser only (saved as a local draft) — it is not uploaded anywhere."}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form
          className="cv-no-print bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4"
          onSubmit={(e) => e.preventDefault()}
        >
          {renderField("name", "পুরো নাম *", "Full name *", {
            placeholder: bn ? "যেমন: মোঃ আব্দুল করিম" : "e.g. Md Abdul Karim",
            autoComplete: "name",
          })}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {renderField("phone", "মোবাইল নম্বর *", "Mobile number *", {
              type: "tel",
              placeholder: "01XXXXXXXXX",
              autoComplete: "tel",
            })}
            {renderField("email", "ইমেইল", "Email", {
              type: "email",
              placeholder: "you@example.com",
              autoComplete: "email",
            })}
          </div>
          {renderField("address", "ঠিকানা", "Address", {
            placeholder: bn ? "যেমন: খুলনা, বাংলাদেশ" : "e.g. Khulna, Bangladesh",
          })}
          {renderArea(
            "objective",
            "উদ্দেশ্য (Objective)",
            "Objective",
            "২–৩ লাইনে আপনার লক্ষ্য লিখুন",
            "Your goal in 2-3 lines",
            3
          )}
          {renderArea(
            "education",
            "শিক্ষাগত যোগ্যতা",
            "Education",
            "প্রতি লাইনে একটি করে — যেমন: BSc in CSE, XYZ University, 2026",
            "One per line — e.g. BSc in CSE, XYZ University, 2026"
          )}
          {renderArea(
            "experience",
            "অভিজ্ঞতা",
            "Experience",
            "প্রতি লাইনে একটি করে — পদ, প্রতিষ্ঠান, সময়কাল",
            "One per line — role, organization, period"
          )}
          {renderArea(
            "skills",
            "দক্ষতা (Skills)",
            "Skills",
            "প্রতি লাইনে একটি করে — যেমন: MS Word, বাংলা টাইপিং",
            "One per line — e.g. MS Word, Bangla typing",
            3
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                if (validate()) window.print();
              }}
              className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {bn ? "প্রিন্ট / PDF সেভ" : "Print / Save PDF"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (validate())
                  downloadFile(`${fileBase}_CV.html`, buildHtml(), "text/html");
              }}
              className="inline-flex items-center gap-2 bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              HTML
            </button>
            <button
              type="button"
              onClick={() => {
                if (validate())
                  downloadFile(`${fileBase}_CV.txt`, buildText(), "text/plain");
              }}
              className="inline-flex items-center gap-2 bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer hover:bg-[#F5F8FA]"
            >
              <Download className="w-4 h-4" />
              {bn ? "টেক্সট" : "Text"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(EMPTY);
                setErrors({});
                localStorage.removeItem(DRAFT_KEY);
                showToast(bn ? "খসড়া মুছে ফেলা হয়েছে" : "Draft cleared");
              }}
              className="inline-flex items-center gap-2 bg-white border border-[#FECACA] text-[#DC2626] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#FEF2F2]"
            >
              <Trash2 className="w-4 h-4" />
              {bn ? "খসড়া মুছুন" : "Clear draft"}
            </button>
          </div>
          <p className="text-[13px] text-[#64748B]">
            {bn
              ? "প্রফেশনালভাবে সাজানো CV বা কভার লেটারে সাহায্য চাইলে "
              : "Want help with a professionally formatted CV or cover letter? "}
            <button
              type="button"
              onClick={() => openBooking("প্রফেশনাল CV তৈরি সহায়তা")}
              className="font-bold text-[#008A78] underline cursor-pointer"
            >
              {bn ? "আবেদন সহায়তা নিন" : "Get application help"}
            </button>
          </p>
        </form>

        <section
          aria-label={bn ? "CV প্রিভিউ" : "CV preview"}
          className="cv-print-area bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-5 min-h-[480px]"
        >
          <div>
            <h2 className="font-bold text-[#09283C] text-[26px] leading-tight">
              {draft.name.trim() || (bn ? "আপনার নাম" : "Your Name")}
            </h2>
            <p className="text-[#64748B] text-[14px] mt-1">
              {[phoneDisplay, draft.email.trim(), draft.address.trim()]
                .filter(Boolean)
                .join("  |  ") || (bn ? "মোবাইল | ইমেইল | ঠিকানা" : "Mobile | Email | Address")}
            </p>
          </div>
          {draft.objective.trim() && (
            <div>
              <h3 className="font-bold text-[#008A78] text-[13px] uppercase tracking-wider border-b-2 border-[#008A78] pb-1 mb-2">
                {bn ? "উদ্দেশ্য" : "Objective"}
              </h3>
              <p className="text-[14px] text-[#10283D] whitespace-pre-wrap">
                {draft.objective.trim()}
              </p>
            </div>
          )}
          {previewSection("শিক্ষাগত যোগ্যতা", "Education", lines(draft.education))}
          {previewSection("অভিজ্ঞতা", "Experience", lines(draft.experience))}
          {previewSection("দক্ষতা", "Skills", lines(draft.skills))}
          {!draft.objective.trim() &&
            !draft.education.trim() &&
            !draft.experience.trim() &&
            !draft.skills.trim() && (
              <p className="cv-no-print text-[#94A3B8] text-[14px]">
                {bn
                  ? "ফর্ম পূরণ শুরু করলেই এখানে প্রিভিউ তৈরি হবে"
                  : "Start filling the form and the preview will appear here"}
              </p>
            )}
        </section>
      </div>
    </div>
  );
}
