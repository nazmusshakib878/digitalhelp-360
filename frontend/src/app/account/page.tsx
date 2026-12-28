"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CreditCard,
  Download,
  FileUp,
  History,
  Info,
  Trash2,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SAMPLE_JOBS } from "@/data/jobs";
import { isExpired, parseDeadline } from "@/lib/job-search";
import { isValidBdPhone, normalizeBdPhone } from "@/lib/phone";

type MyRequest = {
  id: string;
  service: string;
  name?: string;
  phone?: string;
  createdAt?: string;
  status?: string;
};

type LocalDoc = {
  key: string;
  name: string;
  sizeKb: number;
  addedAt: string;
};

const REQUESTS_KEY = "dh360-my-requests";
const DOCS_KEY = "dh360-local-documents";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const TRX_RE = /^[A-Za-z0-9]{10}$/;
const PAYMENT_NUMBER = "01926801880";

function readJsonArray<T>(key: string): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AccountPage() {
  const { lang, openBooking, savedJobIds, toggleSaveJob, showToast } = useApp();
  const bn = lang === "bn";
  const [requests, setRequests] = useState<MyRequest[]>([]);
  const [docs, setDocs] = useState<LocalDoc[]>([]);
  const [claim, setClaim] = useState({
    name: "",
    phone: "",
    method: "bKash",
    trxId: "",
    related: "",
  });
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimDone, setClaimDone] = useState<MyRequest | null>(null);

  // Device-local data only; account login is not active yet.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setRequests(
      readJsonArray<MyRequest>(REQUESTS_KEY).filter(
        (r) => r && typeof r.id === "string" && typeof r.service === "string"
      )
    );
    setDocs(
      readJsonArray<LocalDoc>(DOCS_KEY).filter(
        (d) => d && typeof d.key === "string" && typeof d.name === "string"
      )
    );
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const savedJobs = SAMPLE_JOBS.filter((job) => savedJobIds.includes(job.id));
  const now = new Date();

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const extOk = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    const typeOk = !file.type || ALLOWED_TYPES.includes(file.type);
    if (!extOk || !typeOk) {
      showToast(
        bn
          ? "শুধু PDF, JPG বা PNG ফাইল গ্রহণযোগ্য"
          : "Only PDF, JPG, or PNG files are accepted"
      );
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast(
        bn ? "ফাইলটি ৫ MB-এর বেশি — ছোট ফাইল দিন" : "File is larger than 5 MB"
      );
      return;
    }
    // Unique key even when the same file name is added more than once.
    const doc: LocalDoc = {
      key: `${file.name}-${file.size}-${file.lastModified}-${Date.now()}`,
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      addedAt: new Date().toISOString(),
    };
    const next = [doc, ...docs];
    setDocs(next);
    localStorage.setItem(DOCS_KEY, JSON.stringify(next));
    showToast(
      bn
        ? "ফাইলটি আপলোড হয়নি — শুধু নামটি এই ব্রাউজারে তালিকাভুক্ত হয়েছে। পাঠাতে WhatsApp ব্যবহার করুন"
        : "The file was not uploaded — only its name is listed in this browser. Use WhatsApp to send it"
    );
  };

  const removeDoc = (key: string) => {
    const next = docs.filter((d) => d.key !== key);
    setDocs(next);
    localStorage.setItem(DOCS_KEY, JSON.stringify(next));
  };

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    const phone = normalizeBdPhone(claim.phone);
    if (claim.name.trim().length < 2) {
      setClaimError(bn ? "সঠিক নাম দিন" : "Enter your name");
      return;
    }
    if (!phone || !isValidBdPhone(claim.phone)) {
      setClaimError(
        bn
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
          : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
      );
      return;
    }
    const trxId = claim.trxId.trim();
    if (!TRX_RE.test(trxId)) {
      setClaimError(
        bn
          ? "TrxID সাধারণত ১০ অক্ষরের (ইংরেজি অক্ষর ও সংখ্যা) হয় — যাচাই করে আবার লিখুন"
          : "A TrxID is usually 10 characters (letters and digits) — please check and re-enter"
      );
      return;
    }
    setClaimBusy(true);
    try {
      const note = [
        `Payment method: ${claim.method}`,
        `TrxID: ${trxId}`,
        claim.related.trim() ? `Related request: ${claim.related.trim()}` : null,
        "Submitted for manual verification — not yet verified",
      ]
        .filter(Boolean)
        .join("; ");
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: claim.name.trim(),
          phone,
          service: "Payment claim (manual verification)",
          note,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Request failed");
      const entry: MyRequest = {
        id: typeof data?.request?.id === "string" ? data.request.id : `claim-${Date.now()}`,
        service: "Payment claim (manual verification)",
        name: claim.name.trim(),
        phone,
        createdAt: new Date().toISOString(),
        status: "manual verification pending",
      };
      const next = [entry, ...requests];
      setRequests(next);
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(next.slice(0, 50)));
      setClaimDone(entry);
      setClaim({ name: "", phone: "", method: "bKash", trxId: "", related: "" });
      showToast(
        bn
          ? "পেমেন্ট দাবি জমা হয়েছে — ম্যানুয়াল যাচাই বাকি আছে"
          : "Payment claim submitted — manual verification is pending"
      );
    } catch (err) {
      setClaimError(
        err instanceof Error && err.message !== "Request failed"
          ? err.message
          : bn
            ? "দাবিটি পাঠানো যায়নি। আবার চেষ্টা করুন, অথবা WhatsApp-এ TrxID পাঠান: " +
              PAYMENT_NUMBER
            : "The claim could not be sent. Try again, or send the TrxID on WhatsApp: " +
              PAYMENT_NUMBER
      );
    } finally {
      setClaimBusy(false);
    }
  };

  const downloadReceipt = (req: MyRequest) => {
    const content = [
      "Digital Help 360 — Local receipt copy",
      "DEMO / MANUAL VERIFICATION PENDING — this is not a verified payment receipt.",
      "",
      `Reference: ${req.id}`,
      `Service: ${req.service}`,
      req.name ? `Name: ${req.name}` : null,
      req.phone ? `Phone: ${req.phone}` : null,
      req.createdAt ? `Submitted: ${req.createdAt}` : null,
      `Status: ${req.status || "submitted"}`,
      "",
      "Generated locally in your browser. Keep your original bKash/Nagad TrxID for verification.",
    ]
      .filter(Boolean)
      .join("\n");
    downloadText(`digitalhelp360-receipt-${req.id}.txt`, content);
  };

  const fieldClass =
    "w-full border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white focus:outline-none focus:border-[#008A78]";
  const labelClass = "block font-bold text-[#10283D] text-[14px] mb-1.5";
  const cardClass =
    "bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4";

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-[#E6F5F2] text-[#008A78] p-3 rounded-[12px]">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-[#09283C] text-[24px]">
                {bn ? "আমার অ্যাকাউন্ট" : "My Account"}
              </h1>
              <p className="text-[#64748B] text-[14px]">
                {bn
                  ? "লগইন এখনো চালু হয়নি — এই পেজের তথ্য শুধু এই ডিভাইস/ব্রাউজারেই থাকে"
                  : "Login is not active yet — everything on this page stays on this device/browser"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openBooking("নতুন আবেদন সহায়তা")}
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            {bn ? "+ নতুন আবেদন" : "+ New request"}
          </button>
        </div>
        <p className="inline-flex items-start gap-2 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] text-[13px] font-medium px-3 py-2.5 rounded-[10px]">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          {bn
            ? `সংরক্ষিত চাকরি ও আপনার পাঠানো অনুরোধের তালিকা নিচে দেখতে পাবেন। অন্য ডিভাইসে এগুলো দেখা যাবে না। সরাসরি যোগাযোগ: WhatsApp ${PAYMENT_NUMBER}`
            : `Your saved jobs and submitted requests are listed below. They will not appear on another device. Direct contact: WhatsApp ${PAYMENT_NUMBER}`}
        </p>
      </section>

      <section className={cardClass} aria-labelledby="saved-jobs-heading">
        <h2
          id="saved-jobs-heading"
          className="font-bold text-[#09283C] text-[20px] inline-flex items-center gap-2"
        >
          <Bookmark className="w-5 h-5 text-[#008A78]" />
          {bn ? "সংরক্ষিত চাকরি" : "Saved Jobs"}
        </h2>
        {savedJobs.length === 0 ? (
          <p className="text-[#64748B] text-[14px]">
            {bn ? "এখনো কোনো চাকরি সংরক্ষণ করা হয়নি। " : "No jobs saved yet. "}
            <Link href="/jobs" className="font-bold text-[#008A78] underline">
              {bn ? "চাকরির নমুনা তালিকা দেখুন" : "Browse sample job listings"}
            </Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {savedJobs.map((job) => {
              const expired = isExpired(job, now);
              const deadline = parseDeadline(job.deadlineDate);
              return (
                <li
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#E2E8F0] rounded-[12px] px-4 py-3"
                >
                  <div>
                    <p className="font-bold text-[#09283C] text-[15px]">
                      {bn ? job.title : job.titleEn}
                      <span className="ml-2 bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] font-bold text-[11px] px-2 py-0.5 rounded-[6px]">
                        {bn ? "নমুনা" : "Sample"}
                      </span>
                      {expired && (
                        <span className="ml-2 bg-[#FEF2F2] text-[#DC2626] font-bold text-[11px] px-2 py-0.5 rounded-[6px]">
                          {bn ? "মেয়াদ শেষ — বন্ধ" : "Closed"}
                        </span>
                      )}
                    </p>
                    <p className="text-[#64748B] text-[13px]">
                      {bn ? job.organization : job.organizationEn} ·{" "}
                      {bn ? job.location : job.locationEn}
                      {deadline
                        ? ` · ${bn ? "শেষ তারিখ" : "Deadline"}: ${deadline.toLocaleDateString(
                            bn ? "bn-BD" : "en-GB",
                            { day: "numeric", month: "short", year: "numeric" }
                          )}`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveJob(job.id)}
                    className="inline-flex items-center gap-1.5 bg-[#F5F8FA] border border-[#E2E8F0] text-[#DC2626] font-bold text-[13px] min-h-[40px] px-3 rounded-[10px] cursor-pointer hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                    {bn ? "সরান" : "Remove"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={cardClass} aria-labelledby="history-heading">
        <h2
          id="history-heading"
          className="font-bold text-[#09283C] text-[20px] inline-flex items-center gap-2"
        >
          <History className="w-5 h-5 text-[#008A78]" />
          {bn ? "আমার অনুরোধের ইতিহাস" : "My Request History"}
        </h2>
        {requests.length === 0 ? (
          <p className="text-[#64748B] text-[14px]">
            {bn
              ? "এই ব্রাউজার থেকে এখনো কোনো অনুরোধ পাঠানো হয়নি। কোনো সেবায় “আবেদন সহায়তা নিন” থেকে অনুরোধ পাঠালে তার রেফারেন্স এখানে দেখা যাবে।"
              : "No requests have been sent from this browser yet. Submit one via “Get application help” and its reference will appear here."}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((req) => (
              <li
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#E2E8F0] rounded-[12px] px-4 py-3"
              >
                <div>
                  <p className="font-bold text-[#09283C] text-[15px]">{req.service}</p>
                  <p className="text-[#64748B] text-[13px]">
                    {bn ? "রেফারেন্স" : "Reference"}: {req.id}
                    {req.createdAt
                      ? ` · ${new Date(req.createdAt).toLocaleString(bn ? "bn-BD" : "en-GB")}`
                      : ""}
                    {req.status ? ` · ${req.status}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadReceipt(req)}
                  className="inline-flex items-center gap-1.5 bg-[#F5F8FA] border border-[#E2E8F0] text-[#09283C] font-bold text-[13px] min-h-[40px] px-3 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2]"
                >
                  <Download className="w-4 h-4" />
                  {bn ? "রিসিট কপি (.txt)" : "Receipt copy (.txt)"}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[12px] text-[#64748B]">
          {bn
            ? "রিসিট কপি আপনার ব্রাউজারেই তৈরি হয় এবং এতে “ম্যানুয়াল যাচাই বাকি” লেখা থাকে — এটি যাচাইকৃত পেমেন্ট রিসিট নয়।"
            : "Receipt copies are generated in your browser and marked “manual verification pending” — they are not verified payment receipts."}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className={cardClass} aria-labelledby="docs-heading">
          <h2
            id="docs-heading"
            className="font-bold text-[#09283C] text-[18px] inline-flex items-center gap-2"
          >
            <FileUp className="w-5 h-5 text-[#008A78]" />
            {bn ? "ডকুমেন্ট তালিকা (শুধু এই ব্রাউজারে)" : "Document List (this browser only)"}
          </h2>
          <p className="text-[#64748B] text-[13px]">
            {bn
              ? "PDF/JPG/PNG, সর্বোচ্চ ৫ MB। ফাইল কোথাও আপলোড হয় না — শুধু নামের তালিকা এই ব্রাউজারে থাকে। আসল ফাইল পাঠাতে WhatsApp ব্যবহার করুন।"
              : "PDF/JPG/PNG, up to 5 MB. Files are not uploaded anywhere — only the name list stays in this browser. Send the actual file via WhatsApp."}
          </p>
          <label className="inline-flex items-center gap-2 bg-[#F5F8FA] border border-[#E2E8F0] hover:bg-[#E6F5F2] text-[#09283C] font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer self-start">
            <FileUp className="w-4 h-4 text-[#008A78]" />
            <span>{bn ? "ফাইল বাছাই করুন" : "Choose file"}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                handleUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {docs.length > 0 && (
            <ul className="flex flex-col gap-2">
              {docs.map((doc) => (
                <li
                  key={doc.key}
                  className="flex items-center justify-between gap-2 bg-[#F5F8FA] border border-[#E2E8F0] text-[13px] px-3 py-2 rounded-[8px]"
                >
                  <span className="truncate">
                    {doc.name} <span className="text-[#64748B]">({doc.sizeKb} KB)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDoc(doc.key)}
                    aria-label={bn ? `${doc.name} সরান` : `Remove ${doc.name}`}
                    className="text-[#DC2626] font-bold cursor-pointer shrink-0"
                  >
                    {bn ? "সরান" : "Remove"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cardClass} aria-labelledby="payment-heading">
          <h2
            id="payment-heading"
            className="font-bold text-[#09283C] text-[18px] inline-flex items-center gap-2"
          >
            <CreditCard className="w-5 h-5 text-[#008A78]" />
            {bn ? "পেমেন্ট দাবি (ম্যানুয়াল যাচাই)" : "Payment Claim (manual verification)"}
          </h2>
          <p className="text-[#64748B] text-[13px]">
            {bn
              ? `bKash/Nagad নম্বর: ${PAYMENT_NUMBER}। পেমেন্ট করে থাকলে TrxID জমা দিন — আমরা ম্যানুয়ালি যাচাই করব। জমা দেওয়া মানেই পেমেন্ট যাচাই হয়ে গেছে, এমন নয়।`
              : `bKash/Nagad number: ${PAYMENT_NUMBER}. If you have paid, submit the TrxID — we verify it manually. Submitting does not mean the payment is verified.`}
          </p>
          {claimDone ? (
            <div className="flex flex-col gap-3">
              <p
                role="status"
                className="bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-[14px] font-medium px-3 py-2.5 rounded-[10px]"
              >
                {bn
                  ? `দাবি জমা হয়েছে (রেফারেন্স: ${claimDone.id}) — ম্যানুয়াল যাচাই বাকি আছে।`
                  : `Claim submitted (reference: ${claimDone.id}) — manual verification is pending.`}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadReceipt(claimDone)}
                  className="inline-flex items-center gap-1.5 bg-[#F5F8FA] border border-[#E2E8F0] text-[#09283C] font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2]"
                >
                  <Download className="w-4 h-4" />
                  {bn ? "রিসিট কপি ডাউনলোড (.txt)" : "Download receipt copy (.txt)"}
                </button>
                <button
                  type="button"
                  onClick={() => setClaimDone(null)}
                  className="bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                >
                  {bn ? "আরেকটি দাবি" : "Another claim"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submitClaim} className="flex flex-col gap-3.5">
              <div>
                <label htmlFor="claim-name" className={labelClass}>
                  {bn ? "আপনার নাম" : "Your Name"}
                </label>
                <input
                  id="claim-name"
                  required
                  value={claim.name}
                  onChange={(e) => setClaim({ ...claim, name: e.target.value })}
                  autoComplete="name"
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="claim-phone" className={labelClass}>
                  {bn ? "মোবাইল নম্বর" : "Mobile Number"}
                </label>
                <input
                  id="claim-phone"
                  required
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={claim.phone}
                  onChange={(e) => setClaim({ ...claim, phone: e.target.value })}
                  autoComplete="tel"
                  className={fieldClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="claim-method" className={labelClass}>
                    {bn ? "পেমেন্ট মাধ্যম" : "Payment method"}
                  </label>
                  <select
                    id="claim-method"
                    value={claim.method}
                    onChange={(e) => setClaim({ ...claim, method: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="claim-trx" className={labelClass}>
                    TrxID
                  </label>
                  <input
                    id="claim-trx"
                    required
                    placeholder={bn ? "১০ অক্ষরের TrxID" : "10-character TrxID"}
                    value={claim.trxId}
                    onChange={(e) => setClaim({ ...claim, trxId: e.target.value })}
                    className={fieldClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="claim-related" className={labelClass}>
                  {bn ? "সংশ্লিষ্ট অনুরোধের রেফারেন্স (ঐচ্ছিক)" : "Related request reference (optional)"}
                </label>
                <input
                  id="claim-related"
                  value={claim.related}
                  onChange={(e) => setClaim({ ...claim, related: e.target.value })}
                  className={fieldClass}
                />
              </div>
              {claimError && (
                <p
                  role="alert"
                  className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13px] font-medium px-3 py-2.5 rounded-[10px]"
                >
                  {claimError}
                </p>
              )}
              <button
                type="submit"
                disabled={claimBusy}
                className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] rounded-[10px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {claimBusy
                  ? bn
                    ? "পাঠানো হচ্ছে…"
                    : "Sending…"
                  : bn
                    ? "যাচাইয়ের জন্য জমা দিন"
                    : "Submit for verification"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
