"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  CreditCard,
  Download,
  FileText,
  FileUp,
  Headphones,
  History,
  Info,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { HighlightCards } from "@/components/HighlightCards";
import { JOB_CIRCULARS } from "@/data/jobs";
import { isExpired, parseDeadline } from "@/lib/job-search";
import { isValidBdPhone, normalizeBdPhone } from "@/lib/phone";
import {
  FIELD_LABELS_BN,
  orderWhatsAppMessageBn,
  whatsappLink,
} from "@/lib/order";
import {
  normalizeRequestStatus,
  REQUEST_STATUS_LABELS_BN,
  type RequestStatus,
} from "@/lib/status";

type MyOrder = {
  id: string;
  reference?: string;
  serviceId?: string;
  service: string;
  name?: string;
  phone?: string;
  createdAt?: string;
  status?: string;
  documents?: { name: string; size?: number; uploaded?: boolean }[];
  extraFields?: Record<string, string>;
  note?: string;
  whatsapp?: string;
  email?: string;
  deadline?: string;
  saved?: boolean;
  whatsappHandoff?: boolean;
  whatsappSent?: boolean;
};

type LocalDoc = {
  key: string;
  name: string;
  sizeKb: number;
  addedAt: string;
};

type Profile = { name: string; phone: string; email: string };

const REQUESTS_KEY = "dh360-my-requests";
const DOCS_KEY = "dh360-local-documents";
const PROFILE_KEY = "dh360-profile";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const TRX_RE = /^[A-Za-z0-9]{10}$/;
const PAYMENT_NUMBER = "01926801880";

const STATUS_CHIP: Record<RequestStatus, string> = {
  pending:
    "bg-[#FFFBEB] dark:bg-[#451A03] text-[#92400E] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#92400E]",
  in_processing:
    "bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#1E40AF]",
  completed:
    "bg-[#F0FDF4] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] border-[#BBF7D0] dark:border-[#166534]",
  cancelled:
    "bg-[#FEF2F2] dark:bg-[#450A0A] text-[#991B1B] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#991B1B]",
};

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
  const { lang, savedJobIds, toggleSaveJob, showToast } = useApp();
  const bn = lang === "bn";
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [docs, setDocs] = useState<LocalDoc[]>([]);
  const [profile, setProfile] = useState<Profile>({ name: "", phone: "", email: "" });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [claim, setClaim] = useState({
    name: "",
    phone: "",
    method: "bKash",
    trxId: "",
    related: "",
  });
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimDone, setClaimDone] = useState<MyOrder | null>(null);
  const [googleUser, setGoogleUser] = useState<{
    name: string;
    email: string;
    picture?: string;
  } | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((data) => {
        setGoogleConfigured(data?.googleConfigured === true);
        if (data?.user?.email) {
          setGoogleUser(data.user);
          setProfile((prev) => ({
            ...prev,
            name: prev.name || data.user.name || "",
            email: prev.email || data.user.email || "",
          }));
        }
      })
      .catch(() => setGoogleConfigured(false));
  }, []);

  // Device-local orders/profile; Google login is optional (guest order works).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setOrders(
      readJsonArray<MyOrder>(REQUESTS_KEY).filter(
        (r) => r && typeof r.id === "string" && typeof r.service === "string"
      )
    );
    setDocs(
      readJsonArray<LocalDoc>(DOCS_KEY).filter(
        (d) => d && typeof d.key === "string" && typeof d.name === "string"
      )
    );
    try {
      const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (saved && typeof saved === "object") {
        setProfile({
          name: typeof saved.name === "string" ? saved.name : "",
          phone: typeof saved.phone === "string" ? saved.phone : "",
          email: typeof saved.email === "string" ? saved.email : "",
        });
      }
    } catch {
      // ignore corrupted profile
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const savedJobs = JOB_CIRCULARS.filter((job) => savedJobIds.includes(job.id));
  const now = new Date();
  const orderDocs = orders.flatMap((order) =>
    (order.documents ?? []).map((doc) => ({ ...doc, order }))
  );

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.phone.trim() && !normalizeBdPhone(profile.phone)) {
      showToast(
        bn
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
          : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
      );
      return;
    }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    showToast(
      bn
        ? "প্রোফাইল এই ব্রাউজারে সংরক্ষিত হয়েছে — অর্ডারের সময় অটো-ফিল হবে"
        : "Profile saved in this browser — it will auto-fill orders"
    );
  };

  /** Refresh order statuses from the server (reference + phone match). */
  const refreshStatuses = async () => {
    const checkable = orders.filter((o) => (o.reference || o.id) && o.phone);
    if (checkable.length === 0) {
      showToast(
        bn
          ? "স্ট্যাটাস দেখার মতো অর্ডার নেই — আগে একটি অর্ডার করুন"
          : "No orders to check yet — place an order first"
      );
      return;
    }
    setRefreshing(true);
    let updated = 0;
    const next = [...orders];
    for (const order of checkable) {
      try {
        const res = await fetch("/api/orders/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reference: order.reference || order.id,
            phone: order.phone,
          }),
        });
        if (!res.ok) continue;
        const data = await res.json().catch(() => null);
        const status = normalizeRequestStatus(data?.status);
        if (status && status !== normalizeRequestStatus(order.status)) {
          const idx = next.findIndex((o) => o.id === order.id);
          if (idx >= 0) {
            next[idx] = { ...next[idx], status };
            updated += 1;
          }
        }
      } catch {
        // offline/server error: keep the last known status
      }
    }
    setOrders(next);
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(next.slice(0, 50)));
    setRefreshing(false);
    showToast(
      updated > 0
        ? bn
          ? `${updated}টি অর্ডারের স্ট্যাটাস আপডেট হয়েছে`
          : `${updated} order status(es) updated`
        : bn
          ? "স্ট্যাটাস আগের মতোই আছে"
          : "Statuses are unchanged"
    );
  };

  const handleDocListAdd = (file: File | undefined) => {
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
      showToast(bn ? "ফাইলটি ৫ MB-এর বেশি — ছোট ফাইল দিন" : "File is larger than 5 MB");
      return;
    }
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
        ? "ফাইলটি আপলোড হয়নি — শুধু নামটি এই ব্রাউজারে তালিকাভুক্ত হয়েছে। পাঠাতে অর্ডারের সাথে আপলোড করুন বা WhatsApp ব্যবহার করুন"
        : "The file was not uploaded — only its name is listed in this browser. Attach it to an order or send via WhatsApp"
    );
  };

  const removeDoc = (key: string) => {
    const next = docs.filter((d) => d.key !== key);
    setDocs(next);
    localStorage.setItem(DOCS_KEY, JSON.stringify(next));
  };

  /** Add more documents to an existing order via WhatsApp handoff. */
  const addMoreDocuments = (order: MyOrder, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const names = Array.from(fileList).map((f) => f.name);
    const reference = order.reference || order.id;
    const message = `আসসালামু আলাইকুম, আমার “${order.service}” অর্ডারের (রেফারেন্স: ${reference}) জন্য আরো ডকুমেন্ট পাঠাচ্ছি: ${names.join(", ")}`;
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    showToast(
      bn
        ? "WhatsApp খুলেছে — সেখানে ফাইলগুলো অ্যাটাচ করে পাঠিয়ে দিন"
        : "WhatsApp opened — attach the files there and send"
    );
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
      if (!res.ok && res.status < 500) {
        throw new Error(data?.error || "Request failed");
      }
      const savedClaim = res.ok && data?.saved !== false;
      const entry: MyOrder = {
        id: typeof data?.request?.id === "string" ? data.request.id : `claim-${Date.now()}`,
        reference: typeof data?.reference === "string" ? data.reference : undefined,
        service: "Payment claim (manual verification)",
        name: claim.name.trim(),
        phone,
        createdAt: new Date().toISOString(),
        status: "pending",
        note,
        saved: savedClaim,
        whatsappHandoff: !savedClaim,
        whatsappSent: !savedClaim,
      };
      const next = [entry, ...orders];
      setOrders(next);
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(next.slice(0, 50)));
      setClaimDone(entry);
      setClaim({ name: "", phone: "", method: "bKash", trxId: "", related: "" });
      if (!savedClaim) {
        window.open(
          whatsappLink(
            orderWhatsAppMessageBn({
              reference: entry.reference,
              service: entry.service,
              name: entry.name || "",
              phone,
              note,
            })
          ),
          "_blank",
          "noopener,noreferrer"
        );
      }
      showToast(
        savedClaim
          ? bn
            ? "পেমেন্ট দাবি জমা হয়েছে — ম্যানুয়াল যাচাই বাকি আছে"
            : "Payment claim submitted — manual verification is pending"
          : bn
            ? "WhatsApp খুলেছে — Send চাপলেই পেমেন্ট দাবি পৌঁছে যাবে"
            : "WhatsApp opened — press Send and the payment claim reaches us"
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

  const downloadReceipt = (order: MyOrder) => {
    const status = normalizeRequestStatus(order.status);
    const content = [
      "Digital Help 360 — Local receipt copy",
      "DEMO / MANUAL VERIFICATION PENDING — this is not a verified payment receipt.",
      "",
      `Reference: ${order.reference || order.id}`,
      `Service: ${order.service}`,
      order.name ? `Name: ${order.name}` : null,
      order.phone ? `Phone: ${order.phone}` : null,
      order.createdAt ? `Submitted: ${order.createdAt}` : null,
      `Status: ${status ? REQUEST_STATUS_LABELS_BN[status] : order.status || "submitted"}`,
      "",
      "Generated locally in your browser. Keep your original bKash/Nagad TrxID for verification.",
    ]
      .filter(Boolean)
      .join("\n");
    downloadText(
      `digitalhelp360-receipt-${order.reference || order.id}.txt`,
      content
    );
  };

  const fieldClass =
    "w-full border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white focus:outline-none focus:border-[#008A78]";
  const labelClass =
    "block font-bold text-[#10283D] dark:text-white text-[14px] mb-1.5";
  const cardClass =
    "bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-5 sm:p-6 shadow-xs flex flex-col gap-4";
  const headingClass =
    "font-bold text-[#09283C] dark:text-white text-[20px] inline-flex items-center gap-2";

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Greeting + profile */}
      <section className="bg-gradient-to-br from-[#09283C] to-[#005B4F] text-white rounded-[18px] p-6 sm:p-7 shadow-md flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="bg-white/15 border border-white/25 size-14 rounded-full flex items-center justify-center font-bold text-[20px]">
              {profile.name.trim() ? profile.name.trim().charAt(0).toUpperCase() : <User className="w-7 h-7" />}
            </span>
            <div>
              <h1 className="font-bold text-[24px] leading-[1.3]">
                {profile.name.trim()
                  ? bn
                    ? `আসসালামু আলাইকুম, ${profile.name.trim()}`
                    : `Hello, ${profile.name.trim()}`
                  : bn
                    ? "আমার অ্যাকাউন্ট"
                    : "My Account"}
              </h1>
              <p className="text-[#CBD5E1] text-[14px]">
                {bn
                  ? "Google দিয়ে লগইন করতে পারেন, লগইন ছাড়াও অর্ডার করা যাবে"
                  : "Log in with Google if you like — you can also order without logging in"}
              </p>
            </div>
          </div>
          <Link
            href="/order"
            className="inline-flex items-center gap-2 bg-[#20C8AB] hover:bg-[#19B297] text-[#09283C] font-bold text-[15px] min-h-[48px] px-5 rounded-[10px] transition-colors"
          >
            <Plus className="w-5 h-5" />
            {bn ? "নতুন অর্ডার" : "New order"}
          </Link>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-[14px] p-4 flex flex-wrap items-center gap-3">
          {googleUser ? (
            <>
              {googleUser.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={googleUser.picture}
                  alt=""
                  className="size-11 rounded-full border border-white/40"
                />
              ) : null}
              <div className="min-w-0">
                <p className="font-bold text-[15px]">{googleUser.name}</p>
                <p className="text-[#CBD5E1] text-[13px]">{googleUser.email}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
                  setGoogleUser(null);
                  showToast(bn ? "লগআউট হয়েছে" : "Logged out");
                }}
                className="ml-auto bg-white hover:bg-[#E6F5F2] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
              >
                {bn ? "লগআউট" : "Logout"}
              </button>
            </>
          ) : googleConfigured ? (
            <>
              <a
                href="/api/auth/google"
                className="inline-flex items-center gap-2 bg-white hover:bg-[#E6F5F2] text-[#09283C] font-bold text-[15px] min-h-[48px] px-5 rounded-[10px]"
              >
                <span aria-hidden="true" className="font-black text-[18px]">G</span>
                {bn ? "Google দিয়ে লগইন করুন" : "Log in with Google"}
              </a>
              <p className="text-[#CBD5E1] text-[13.5px]">
                {bn
                  ? "লগইন ছাড়াও অর্ডার করতে পারবেন — লগইন শুধু নাম/ইমেইল অটো-ফিলের জন্য।"
                  : "You can order without logging in — login only pre-fills your name/email."}
              </p>
            </>
          ) : (
            <p className="text-[#CBD5E1] text-[13.5px]">
              {bn
                ? "Google লগইন সেটআপ বাকি আছে — আপাতত লগইন ছাড়াই অর্ডার করতে পারবেন।"
                : "Google login setup is pending — you can order without logging in for now."}
            </p>
          )}
        </div>
        <form
          onSubmit={saveProfile}
          className="bg-white/10 border border-white/20 rounded-[14px] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <div>
            <label htmlFor="profile-name" className="block font-bold text-[13px] mb-1.5">
              {bn ? "আপনার নাম" : "Your name"}
            </label>
            <input
              id="profile-name"
              autoComplete="name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full border border-white/30 rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white text-[#09283C]"
            />
          </div>
          <div>
            <label htmlFor="profile-phone" className="block font-bold text-[13px] mb-1.5">
              {bn ? "মোবাইল নম্বর" : "Mobile number"}
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full border border-white/30 rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white text-[#09283C]"
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="block font-bold text-[13px] mb-1.5">
              {bn ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"}
            </label>
            <input
              id="profile-email"
              type="email"
              autoComplete="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full border border-white/30 rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white text-[#09283C]"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-3 justify-self-start bg-white hover:bg-[#E6F5F2] text-[#09283C] font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer transition-colors"
          >
            {bn ? "প্রোফাইল সংরক্ষণ করুন" : "Save profile"}
          </button>
        </form>
      </section>

      {/* Highlight quick actions */}
      <section aria-labelledby="quick-actions-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="quick-actions-heading" className={headingClass}>
            <Sparkles className="w-5 h-5 text-[#D97706]" />
            {bn ? "বিশেষ সেবা — সরাসরি অর্ডার করুন" : "Featured services — order directly"}
          </h2>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 text-[#008A78] dark:text-[#20C8AB] font-bold text-[14px] hover:underline shrink-0"
          >
            {bn ? "সব সেবা" : "All services"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <HighlightCards variant="account" />
      </section>

      {/* My orders */}
      <section className={cardClass} aria-labelledby="my-orders-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-orders-heading" className={headingClass}>
            <History className="w-5 h-5 text-[#008A78] dark:text-[#20C8AB]" />
            {bn ? "আমার অর্ডার" : "My Orders"}
          </h2>
          <button
            type="button"
            onClick={refreshStatuses}
            disabled={refreshing}
            className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[42px] px-4 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            {bn ? "স্ট্যাটাস রিফ্রেশ করুন" : "Refresh status"}
          </button>
        </div>
        {orders.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
              {bn
                ? "এই ব্রাউজার থেকে এখনো কোনো অর্ডার করা হয়নি। উপরের বিশেষ সেবা থেকে অর্ডার করলে তার রেফারেন্স ও স্ট্যাটাস এখানে দেখা যাবে।"
                : "No orders from this browser yet. Order a featured service above and its reference and status will appear here."}
            </p>
            <Link
              href="/order?service=cv-resume"
              className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px]"
            >
              {bn ? "প্রথম অর্ডার করুন" : "Place your first order"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {orders.map((order) => {
              const status = normalizeRequestStatus(order.status) ?? "pending";
              const expanded = expandedId === order.id;
              const reference = order.reference || order.id;
              return (
                <li
                  key={order.id}
                  className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[12px] overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="font-bold text-[#09283C] dark:text-white text-[15px]">
                        {order.service}
                      </p>
                      <p className="text-[#64748B] dark:text-[#94A3B8] text-[13px]">
                        {bn ? "রেফারেন্স" : "Reference"}: {reference}
                        {order.createdAt
                          ? ` · ${new Date(order.createdAt).toLocaleString(bn ? "bn-BD" : "en-GB")}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`border font-bold text-[12px] px-2.5 py-1 rounded-full ${STATUS_CHIP[status]}`}
                      >
                        {order.whatsappHandoff
                          ? order.whatsappSent
                            ? bn
                              ? "WhatsApp-এ পাঠানো হয়েছে"
                              : "Sent on WhatsApp"
                            : bn
                              ? "WhatsApp-এ পাঠানো বাকি"
                              : "WhatsApp send pending"
                          : bn
                            ? REQUEST_STATUS_LABELS_BN[status]
                            : status.replace("_", " ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : order.id)}
                        aria-expanded={expanded}
                        className="inline-flex items-center gap-1 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[40px] px-3 rounded-[10px] cursor-pointer"
                      >
                        {bn ? "বিস্তারিত" : "Details"}
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>
                  </div>
                  {expanded && (
                    <div className="border-t border-[#E2E8F0] dark:border-[#23415C] bg-[#F5F8FA] dark:bg-[#0B1924] px-4 py-4 flex flex-col gap-3 text-[14px]">
                      <p className="text-[#475569] dark:text-[#CBD5E1]">
                        {status === "pending" &&
                          (order.whatsappHandoff
                            ? bn
                              ? "অর্ডারটি সার্ভারে সংরক্ষণ হয়নি — WhatsApp-এ পাঠালেই আমাদের কাছে পৌঁছাবে। নিচের বাটনে আবার পাঠাতে পারবেন।"
                              : "This order was not saved on the server — it reaches us when sent on WhatsApp. Use the button below to send again."
                            : bn
                              ? "অর্ডার জমা হয়েছে — আমরা Accept করলে WhatsApp-এ কনফার্ম মেসেজ পাবেন এবং স্ট্যাটাস “প্রসেসিংয়ে আছে” হবে।"
                              : "Order submitted — once we accept, you get a WhatsApp confirm message and the status becomes In Processing.")}
                        {status === "in_processing" &&
                          (bn
                            ? "অর্ডার গৃহীত হয়েছে এবং কাজ চলছে।"
                            : "Order accepted and work is in progress.")}
                        {status === "completed" &&
                          (bn ? "কাজ সম্পন্ন হয়েছে।" : "Work completed.")}
                        {status === "cancelled" &&
                          (bn
                            ? "অর্ডারটি বাতিল হয়েছে। প্রয়োজনে WhatsApp-এ যোগাযোগ করুন।"
                            : "This order was cancelled. Contact us on WhatsApp if needed.")}
                      </p>
                      {order.extraFields &&
                        Object.entries(order.extraFields).length > 0 && (
                          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {Object.entries(order.extraFields).map(([key, value]) => (
                              <div key={key}>
                                <dt className="font-bold text-[#64748B] dark:text-[#94A3B8] text-[12.5px]">
                                  {FIELD_LABELS_BN[key] ?? key}
                                </dt>
                                <dd className="text-[#09283C] dark:text-white whitespace-pre-wrap">
                                  {value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      {order.note && (
                        <p className="text-[#475569] dark:text-[#CBD5E1]">
                          <span className="font-bold">{bn ? "নোট: " : "Note: "}</span>
                          {order.note}
                        </p>
                      )}
                      <div>
                        <p className="font-bold text-[#64748B] dark:text-[#94A3B8] text-[12.5px] mb-1.5">
                          {bn ? "ডকুমেন্ট" : "Documents"}
                        </p>
                        {order.documents && order.documents.length > 0 ? (
                          <ul className="flex flex-col gap-1.5">
                            {order.documents.map((doc, i) => (
                              <li
                                key={`${doc.name}-${i}`}
                                className="inline-flex items-center gap-2 text-[#09283C] dark:text-white"
                              >
                                <FileText className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB] shrink-0" />
                                <span className="truncate">{doc.name}</span>
                                <span className="text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8] shrink-0">
                                  {doc.uploaded
                                    ? bn
                                      ? "(সার্ভারে আপলোড হয়েছে)"
                                      : "(uploaded)"
                                    : bn
                                      ? "(WhatsApp-এ পাঠাতে হবে)"
                                      : "(send on WhatsApp)"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#64748B] dark:text-[#94A3B8]">
                            {bn ? "কোনো ডকুমেন্ট দেওয়া হয়নি" : "No documents attached"}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        <label className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[13px] min-h-[42px] px-4 rounded-[10px] cursor-pointer">
                          <FileUp className="w-4 h-4" />
                          {bn ? "আরো ডকুমেন্ট পাঠান" : "Send more documents"}
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                            className="hidden"
                            onChange={(e) => {
                              addMoreDocuments(order, e.target.files);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <a
                          href={whatsappLink(
                            order.whatsappHandoff
                              ? orderWhatsAppMessageBn({
                                  reference: order.reference,
                                  service: order.service,
                                  serviceId: order.serviceId,
                                  name: order.name || "",
                                  phone: order.phone || "",
                                  whatsapp: order.whatsapp,
                                  email: order.email,
                                  deadline: order.deadline,
                                  note: order.note,
                                  extraFields: order.extraFields,
                                  documentNames: (order.documents ?? []).map(
                                    (d) => d.name
                                  ),
                                })
                              : `আসসালামু আলাইকুম, আমার “${order.service}” অর্ডার (রেফারেন্স: ${reference}) সম্পর্কে জানতে চাই।`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[42px] px-4 rounded-[10px]"
                        >
                          <MessageCircle className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadReceipt(order)}
                          className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[42px] px-4 rounded-[10px] cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          {bn ? "রিসিট কপি (.txt)" : "Receipt copy (.txt)"}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
          {bn
            ? "স্ট্যাটাস সার্ভার থেকে রেফারেন্স ও আপনার মোবাইল নম্বর মিলিয়ে আনা হয়। রিসিট কপি ব্রাউজারেই তৈরি হয় এবং এতে “ম্যানুয়াল যাচাই বাকি” লেখা থাকে — এটি যাচাইকৃত পেমেন্ট রিসিট নয়।"
            : "Status is fetched from the server by matching your reference and mobile number. Receipt copies are generated in your browser and marked “manual verification pending”."}
        </p>
      </section>

      {/* My documents */}
      <section className={cardClass} aria-labelledby="docs-heading">
        <h2 id="docs-heading" className={headingClass}>
          <FileUp className="w-5 h-5 text-[#008A78] dark:text-[#20C8AB]" />
          {bn ? "আমার ডকুমেন্ট" : "My Documents"}
        </h2>
        {orderDocs.length === 0 && docs.length === 0 ? (
          <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
            {bn
              ? "এখনো কোনো ডকুমেন্ট নেই। অর্ডারের সাথে ডকুমেন্ট আপলোড করলে সেগুলোর নাম এখানে দেখা যাবে।"
              : "No documents yet. Files attached to orders will be listed here."}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {orderDocs.map((doc, i) => (
              <li
                key={`${doc.order.id}-${doc.name}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[13.5px] px-3.5 py-2.5 rounded-[10px]"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB] shrink-0" />
                  <span className="truncate font-bold text-[#09283C] dark:text-white">
                    {doc.name}
                  </span>
                </span>
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  {doc.order.service} · {doc.order.reference || doc.order.id} ·{" "}
                  {doc.uploaded
                    ? bn
                      ? "সার্ভারে আপলোড হয়েছে"
                      : "Uploaded to server"
                    : bn
                      ? "WhatsApp-এ পাঠাতে হবে"
                      : "Send on WhatsApp"}
                </span>
              </li>
            ))}
            {docs.map((doc) => (
              <li
                key={doc.key}
                className="flex items-center justify-between gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[13.5px] px-3.5 py-2.5 rounded-[10px]"
              >
                <span className="truncate text-[#09283C] dark:text-white">
                  {doc.name}{" "}
                  <span className="text-[#64748B] dark:text-[#94A3B8]">
                    ({doc.sizeKb} KB · {bn ? "শুধু নামের তালিকা, আপলোড হয়নি" : "name list only, not uploaded"})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeDoc(doc.key)}
                  aria-label={bn ? `${doc.name} সরান` : `Remove ${doc.name}`}
                  className="inline-flex items-center gap-1 text-[#DC2626] font-bold cursor-pointer shrink-0 min-h-[36px] px-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {bn ? "সরান" : "Remove"}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer">
            <FileUp className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
            <span>{bn ? "নামের তালিকায় যোগ করুন" : "Add to name list"}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                handleDocListAdd(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <p className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
            {bn
              ? "আসল ডকুমেন্ট পাঠাতে অর্ডারের সাথে আপলোড করুন — এখানে শুধু নামের তালিকা থাকে।"
              : "To really send documents, attach them to an order — this list only keeps names."}
          </p>
        </div>
      </section>

      {/* Saved jobs */}
      <section className={cardClass} aria-labelledby="saved-jobs-heading">
        <h2 id="saved-jobs-heading" className={headingClass}>
          <Bookmark className="w-5 h-5 text-[#008A78] dark:text-[#20C8AB]" />
          {bn ? "সংরক্ষিত সার্কুলার" : "Saved Circulars"}
        </h2>
        {savedJobs.length === 0 ? (
          <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
            {bn ? "এখনো কোনো সার্কুলার সংরক্ষণ করা হয়নি। " : "No circulars saved yet. "}
            <Link href="/jobs" className="font-bold text-[#008A78] dark:text-[#20C8AB] underline">
              {bn ? "চাকরির সার্কুলার দেখুন" : "Browse job circulars"}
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
                  className="flex flex-wrap items-center justify-between gap-3 border border-[#E2E8F0] dark:border-[#23415C] rounded-[12px] px-4 py-3"
                >
                  <div>
                    <p className="font-bold text-[#09283C] dark:text-white text-[15px]">
                      {bn ? job.title : job.titleEn}
                      {expired && (
                        <span className="ml-2 bg-[#FEF2F2] dark:bg-[#450A0A] text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[11px] px-2 py-0.5 rounded-[6px]">
                          {bn ? "মেয়াদ শেষ — বন্ধ" : "Closed"}
                        </span>
                      )}
                    </p>
                    <p className="text-[#64748B] dark:text-[#94A3B8] text-[13px]">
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
                    className="inline-flex items-center gap-1.5 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[13px] min-h-[40px] px-3 rounded-[10px] cursor-pointer hover:bg-[#FEF2F2] dark:hover:bg-[#450A0A]"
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Payment claim */}
        <section className={cardClass} aria-labelledby="payment-heading">
          <h2 id="payment-heading" className="font-bold text-[#09283C] dark:text-white text-[18px] inline-flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#008A78] dark:text-[#20C8AB]" />
            {bn ? "পেমেন্ট দাবি (ম্যানুয়াল যাচাই)" : "Payment Claim (manual verification)"}
          </h2>
          <p className="text-[#64748B] dark:text-[#CBD5E1] text-[13px]">
            {bn
              ? `bKash/Nagad নম্বর: ${PAYMENT_NUMBER}। পেমেন্ট করে থাকলে TrxID জমা দিন — আমরা ম্যানুয়ালি যাচাই করব। জমা দেওয়া মানেই পেমেন্ট যাচাই হয়ে গেছে, এমন নয়।`
              : `bKash/Nagad number: ${PAYMENT_NUMBER}. If you have paid, submit the TrxID — we verify it manually. Submitting does not mean the payment is verified.`}
          </p>
          {claimDone ? (
            <div className="flex flex-col gap-3">
              <p
                role="status"
                className="bg-[#F0FDF4] dark:bg-[#052E16] border border-[#BBF7D0] dark:border-[#166534] text-[#166534] dark:text-[#86EFAC] text-[14px] font-medium px-3 py-2.5 rounded-[10px]"
              >
                {bn
                  ? `দাবি জমা হয়েছে (রেফারেন্স: ${claimDone.reference || claimDone.id}) — ম্যানুয়াল যাচাই বাকি আছে।`
                  : `Claim submitted (reference: ${claimDone.reference || claimDone.id}) — manual verification is pending.`}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadReceipt(claimDone)}
                  className="inline-flex items-center gap-1.5 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50]"
                >
                  <Download className="w-4 h-4" />
                  {bn ? "রিসিট কপি ডাউনলোড (.txt)" : "Download receipt copy (.txt)"}
                </button>
                <button
                  type="button"
                  onClick={() => setClaimDone(null)}
                  className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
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
                  {bn ? "সংশ্লিষ্ট অর্ডারের রেফারেন্স (ঐচ্ছিক)" : "Related order reference (optional)"}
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
                  className="bg-[#FEF2F2] dark:bg-[#450A0A] border border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FCA5A5] text-[13px] font-medium px-3 py-2.5 rounded-[10px]"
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

        {/* Support */}
        <section className={cardClass} aria-labelledby="support-heading">
          <h2 id="support-heading" className="font-bold text-[#09283C] dark:text-white text-[18px] inline-flex items-center gap-2">
            <Headphones className="w-5 h-5 text-[#008A78] dark:text-[#20C8AB]" />
            {bn ? "সাহায্য লাগবে?" : "Need help?"}
          </h2>
          <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
            {bn
              ? "অর্ডার, ডকুমেন্ট বা পেমেন্ট নিয়ে যেকোনো প্রশ্নে সরাসরি যোগাযোগ করুন। অর্ডার রেফারেন্সটি জানালে দ্রুত সাহায্য করা যাবে।"
              : "Contact us directly about orders, documents or payments. Sharing your order reference helps us respond faster."}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappLink(
                bn
                  ? "আসসালামু আলাইকুম, Digital Help 360-এর সেবা সম্পর্কে জানতে চাই।"
                  : "Hello, I want to know about Digital Help 360 services."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px]"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: {PAYMENT_NUMBER}
            </a>
            <a
              href={`tel:+88${PAYMENT_NUMBER}`}
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px]"
            >
              <Phone className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
              {bn ? "কল করুন" : "Call"}: {PAYMENT_NUMBER}
            </a>
            <Link
              href="/support"
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px]"
            >
              {bn ? "সাপোর্ট পেজ" : "Support page"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <p className="inline-flex items-start gap-2 bg-[#EFF6FF] dark:bg-[#172554] border border-[#BFDBFE] dark:border-[#1E40AF] text-[#1E40AF] dark:text-[#93C5FD] text-[13px] font-medium px-3 py-2.5 rounded-[10px]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            {bn
              ? "কোনো পোর্টালের পাসওয়ার্ড বা OTP কখনো কাউকে দেবেন না — আমরাও কখনো চাইব না।"
              : "Never share any portal password or OTP with anyone — we will never ask for it."}
          </p>
        </section>
      </div>
    </div>
  );
}
