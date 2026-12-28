"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CloudUpload,
  Copy,
  FileText,
  MessageCircle,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SERVICES } from "@/data/services";
import { normalizeBdPhone } from "@/lib/phone";
import { upload } from "@vercel/blob/client";
import {
  ACCEPT_FILE_TYPES,
  fieldsForService,
  fileContentType,
  HIGHLIGHT_SERVICE_IDS,
  isHighlightService,
  MAX_FILES,
  orderWhatsAppMessageBn,
  validateFiles,
  whatsappLink,
} from "@/lib/order";

const DRAFT_KEY = "dh360-order-draft";
const PROFILE_KEY = "dh360-profile";
const REQUESTS_KEY = "dh360-my-requests";

type Draft = {
  serviceId: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  note: string;
  deadline: string;
  extra: Record<string, string>;
};

const EMPTY_DRAFT: Draft = {
  serviceId: "cv-resume",
  name: "",
  phone: "",
  whatsapp: "",
  email: "",
  note: "",
  deadline: "",
  extra: {},
};

type Confirmation = {
  reference: string;
  serviceTitle: string;
  name: string;
  phone: string;
  fileNames: string[];
  documentsUploaded: boolean;
  documentsPendingWhatsApp: boolean;
  /** True only when the order really saved on the server. */
  saved: boolean;
  /** Order must be sent to the owner's WhatsApp to reach us. */
  whatsappHandoff: boolean;
  whatsappMessage: string;
  whatsappSent: boolean;
};

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function OrderForm() {
  const { lang } = useApp();
  const bn = lang === "bn";
  const searchParams = useSearchParams();
  const requestedService = searchParams.get("service") || "";

  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<number, number>>({});
  const [dragOver, setDragOver] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const formStartedAtRef = useRef(0);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const orderedServices = useMemo(() => {
    const highlights = HIGHLIGHT_SERVICE_IDS.map((id) =>
      SERVICES.find((s) => s.id === id)
    ).filter(Boolean);
    const rest = SERVICES.filter((s) => !isHighlightService(s.id));
    return { highlights, rest };
  }, []);

  const service = SERVICES.find((s) => s.id === draft.serviceId);
  const extraDefs = fieldsForService(draft.serviceId);
  const needsPasswordWarning =
    draft.serviceId === "bdjobs-account" ||
    draft.serviceId === "linkedin-profile" ||
    draft.serviceId === "bdjobs-linkedin";

  // Prefill: ?service= wins, then saved draft text, then saved profile.
  // Draft text only — files are never persisted in the browser.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    formStartedAtRef.current = Date.now();
    let next: Draft = { ...EMPTY_DRAFT };
    try {
      const savedDraft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (savedDraft && typeof savedDraft === "object") {
        next = { ...next, ...savedDraft, extra: savedDraft.extra ?? {} };
      }
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (profile && typeof profile === "object") {
        if (!next.name && typeof profile.name === "string") next.name = profile.name;
        if (!next.phone && typeof profile.phone === "string") next.phone = profile.phone;
        if (!next.email && typeof profile.email === "string") next.email = profile.email;
      }
    } catch {
      // corrupted local draft/profile: start fresh
    }
    if (SERVICES.some((s) => s.id === requestedService)) {
      next.serviceId = requestedService;
    }
    setDraft(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Optional Google login prefill; guest ordering never requires login.
  useEffect(() => {
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.email) {
          setDraft((prev) => ({
            ...prev,
            name: prev.name || data.user.name || "",
            email: prev.email || data.user.email || "",
          }));
        }
      })
      .catch(() => null);
  }, []);

  const update = (patch: Partial<Draft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // draft saving is best-effort
      }
      return next;
    });
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const merged = [...files, ...Array.from(incoming)];
    const validationError = validateFiles(merged);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setFiles(merged);
    setPreviews((prev) => {
      const next = { ...prev };
      for (const file of Array.from(incoming)) {
        if (file.type.startsWith("image/")) {
          next[`${file.name}-${file.size}-${file.lastModified}`] =
            URL.createObjectURL(file);
        }
      }
      return next;
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (draft.name.trim().length < 2) {
      setError(bn ? "সঠিক নাম দিন" : "Please enter your name");
      return;
    }
    const phone = normalizeBdPhone(draft.phone);
    if (!phone) {
      setError(
        bn
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)"
          : "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"
      );
      return;
    }
    if (!normalizeBdPhone(draft.whatsapp)) {
      setError(
        bn
          ? "WhatsApp নম্বর অবশ্যই দিতে হবে — সঠিক নম্বর দিন (01XXXXXXXXX)"
          : "WhatsApp number is required — enter a valid number (01XXXXXXXXX)"
      );
      return;
    }
    const fileError = validateFiles(files);
    if (fileError) {
      setError(fileError);
      return;
    }

    setBusy(true);
    try {
      const payload = {
        serviceId: draft.serviceId,
        service: service ? service.titleBn : draft.serviceId,
        name: draft.name.trim(),
        phone,
        whatsapp: draft.whatsapp.trim(),
        email: draft.email.trim(),
        note: draft.note.trim(),
        deadline: draft.deadline.trim(),
        extraFields: draft.extra,
        website: honeypot,
        formStartedAt: formStartedAtRef.current,
      };
      // Files upload browser -> private Blob directly (25 MB/file,
      // 100 MB total), bypassing the serverless body limit. Order then
      // submits JSON referencing the uploaded pathnames.
      const documentRefs: { name: string; size: number; type: string; pathname: string }[] = [];
      if (files.length > 0) {
        const uploadId = crypto.randomUUID();
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80) || "document";
          const type = fileContentType(file.name) || file.type || "application/octet-stream";
          try {
            const blob = await upload(
              `documents/tmp-${uploadId}/${crypto.randomUUID()}-${safeName}`,
              file,
              {
                access: "private",
                handleUploadUrl: "/api/orders/upload-token",
                contentType: type,
                multipart: file.size > 8 * 1024 * 1024,
                clientPayload: JSON.stringify({ name: file.name, size: file.size }),
                onUploadProgress: ({ percentage }) =>
                  setUploadProgress((prev) => ({ ...prev, [i]: Math.round(percentage) })),
              }
            );
            documentRefs.push({ name: file.name, size: file.size, type, pathname: blob.pathname });
          } catch {
            throw new Error(
              bn
                ? `“${file.name}” আপলোড করা যায়নি — ইন্টারনেট চেক করে আবার চেষ্টা করুন, অথবা WhatsApp-এ পাঠান`
                : `Could not upload “${file.name}” — check connection and retry, or send via WhatsApp`
            );
          }
        }
      }
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, documentRefs }),
      });
      const data = await res.json().catch(() => null);
      // 4xx = validation problem the customer must fix. 5xx / network =
      // fall through to the WhatsApp handoff below so the order is
      // never lost.
      if (!res.ok && res.status < 500) {
        throw new Error(data?.error || "Request failed");
      }
      const saved = res.ok && data?.saved !== false;
      const reference =
        typeof data?.reference === "string" && data.reference
          ? data.reference
          : "";
      const fileNames = files.map((f) => f.name);
      const result: Confirmation = {
        reference,
        serviceTitle: payload.service,
        name: payload.name,
        phone,
        fileNames,
        documentsUploaded: saved && Boolean(data?.documentsUploaded),
        documentsPendingWhatsApp:
          fileNames.length > 0 && !(saved && data?.documentsUploaded),
        saved,
        whatsappHandoff: !saved,
        whatsappMessage: orderWhatsAppMessageBn({
          reference: reference || undefined,
          service: payload.service,
          serviceId: draft.serviceId,
          name: payload.name,
          phone,
          whatsapp: payload.whatsapp,
          email: payload.email,
          deadline: payload.deadline,
          note: payload.note,
          extraFields: draft.extra,
          documentNames: fileNames,
        }),
        whatsappSent: false,
      };
      // Local order history for the user panel (this browser only).
      try {
        const existing = JSON.parse(
          localStorage.getItem(REQUESTS_KEY) || "[]"
        );
        const list = Array.isArray(existing) ? existing : [];
        const entry = {
          id: String(data?.request?.id ?? (reference || `wa-${Date.now()}`)),
          reference,
          serviceId: draft.serviceId,
          service: payload.service,
          name: payload.name,
          phone,
          createdAt: new Date().toISOString(),
          status: "pending",
          documents: files.map((f) => ({
            name: f.name,
            size: f.size,
            uploaded: result.documentsUploaded,
          })),
          extraFields: draft.extra,
          note: payload.note,
          whatsapp: payload.whatsapp,
          email: payload.email,
          deadline: payload.deadline,
          saved: result.saved,
          whatsappHandoff: result.whatsappHandoff,
          whatsappSent: false,
        };
        localStorage.setItem(
          REQUESTS_KEY,
          JSON.stringify(
            [entry, ...list.filter((r) => r?.id !== entry.id)].slice(0, 50)
          )
        );
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // history is best-effort; the order itself succeeded
      }
      setConfirmation(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof Error && err.message !== "Request failed") {
        setError(err.message);
      } else {
        // Network/server failure: do not lose the order — WhatsApp handoff.
        const fileNames = files.map((f) => f.name);
        const serviceTitle = service ? service.titleBn : draft.serviceId;
        setConfirmation({
          reference: "",
          serviceTitle,
          name: draft.name.trim(),
          phone,
          fileNames,
          documentsUploaded: false,
          documentsPendingWhatsApp: fileNames.length > 0,
          saved: false,
          whatsappHandoff: true,
          whatsappMessage: orderWhatsAppMessageBn({
            service: serviceTitle,
            serviceId: draft.serviceId,
            name: draft.name.trim(),
            phone,
            whatsapp: draft.whatsapp.trim(),
            email: draft.email.trim(),
            deadline: draft.deadline.trim(),
            note: draft.note.trim(),
            extraFields: draft.extra,
            documentNames: fileNames,
          }),
          whatsappSent: false,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setBusy(false);
    }
  };

  const fieldClass =
    "w-full border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white focus:outline-none focus:border-[#008A78]";
  const labelClass =
    "block font-bold text-[#10283D] dark:text-white text-[14px] mb-1.5";
  const cardClass =
    "bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-5 sm:p-6 shadow-xs flex flex-col gap-4";

  if (confirmation) {
    const waMessage = confirmation.whatsappHandoff
      ? confirmation.whatsappMessage
      : confirmation.documentsPendingWhatsApp
        ? `আসসালামু আলাইকুম, আমি ${confirmation.name}। “${confirmation.serviceTitle}” অর্ডার করেছি (রেফারেন্স: ${confirmation.reference})। ডকুমেন্টগুলো WhatsApp-এ পাঠাচ্ছি: ${confirmation.fileNames.join(", ")}`
        : `আসসালামু আলাইকুম, আমি ${confirmation.name}। “${confirmation.serviceTitle}” অর্ডার করেছি (রেফারেন্স: ${confirmation.reference})।`;
    const markWhatsAppSent = () => {
      setConfirmation((prev) => (prev ? { ...prev, whatsappSent: true } : prev));
      try {
        const list = JSON.parse(localStorage.getItem(REQUESTS_KEY) || "[]");
        if (Array.isArray(list)) {
          localStorage.setItem(
            REQUESTS_KEY,
            JSON.stringify(
              list.map((r) =>
                r && (r.reference === confirmation.reference || !confirmation.reference)
                  ? { ...r, whatsappSent: true }
                  : r
              )
            )
          );
        }
      } catch {
        // best effort
      }
    };
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <section className={cardClass}>
          <div className="flex items-center gap-3">
            <span className="bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB] p-3 rounded-full">
              <BadgeCheck className="w-7 h-7" />
            </span>
            <div>
              <h1 className="font-bold text-[#09283C] dark:text-white text-[24px]">
                {confirmation.whatsappHandoff
                  ? bn
                    ? "অর্ডারটি WhatsApp-এ পাঠান"
                    : "Send the order on WhatsApp"
                  : bn
                    ? "অর্ডার জমা হয়েছে!"
                    : "Order submitted!"}
              </h1>
              <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
                {confirmation.whatsappHandoff
                  ? bn
                    ? "সার্ভারে সংরক্ষণ করা যায়নি, তাই অর্ডারটি হারিয়ে যায়নি — নিচের বড় বাটনে চাপ দিলে সব তথ্যসহ অর্ডারটি আমাদের WhatsApp নম্বরে (01926801880) পাঠানোর জন্য তৈরি হয়ে যাবে। পাঠানোর পরই অর্ডারটি আমাদের কাছে পৌঁছাবে।"
                    : "The order could not be saved on the server, so it is not lost — tap the big button below to send it with all details to our WhatsApp (01926801880). It reaches us only after you send it."
                  : bn
                    ? "আমরা অর্ডারটি গ্রহণ (Accept) করলে WhatsApp-এ কনফার্ম মেসেজ পাবেন।"
                    : "You will get a WhatsApp confirm message once we accept the order."}
              </p>
            </div>
          </div>
          <dl className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] rounded-[12px] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
            <div>
              <dt className="text-[#64748B] dark:text-[#94A3B8] font-bold">
                {bn ? "অর্ডার রেফারেন্স" : "Order reference"}
              </dt>
              <dd className="font-bold text-[#09283C] dark:text-white text-[16px]">
                {confirmation.reference || (bn ? "WhatsApp-এ পাঠানোর পর কনফার্ম হবে" : "Confirmed after WhatsApp send")}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B] dark:text-[#94A3B8] font-bold">
                {bn ? "সেবা" : "Service"}
              </dt>
              <dd className="font-bold text-[#09283C] dark:text-white">
                {confirmation.serviceTitle}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B] dark:text-[#94A3B8] font-bold">
                {bn ? "নাম ও মোবাইল" : "Name & mobile"}
              </dt>
              <dd className="text-[#09283C] dark:text-white">
                {confirmation.name} · {confirmation.phone}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B] dark:text-[#94A3B8] font-bold">
                {bn ? "ডকুমেন্ট" : "Documents"}
              </dt>
              <dd className="text-[#09283C] dark:text-white">
                {confirmation.fileNames.length === 0
                  ? bn
                    ? "কোনো ফাইল দেওয়া হয়নি"
                    : "No files attached"
                  : confirmation.documentsUploaded
                    ? `${confirmation.fileNames.length}টি ফাইল সার্ভারে আপলোড হয়েছে`
                    : `${confirmation.fileNames.length}টি ফাইল — WhatsApp-এ পাঠাতে হবে`}
              </dd>
            </div>
          </dl>
          {confirmation.documentsPendingWhatsApp && (
            <p
              role="alert"
              className="bg-[#FFFBEB] dark:bg-[#451A03] border border-[#FDE68A] dark:border-[#92400E] text-[#92400E] dark:text-[#FBBF24] text-[14px] font-medium px-4 py-3 rounded-[10px]"
            >
              {bn
                ? confirmation.whatsappHandoff
                  ? "ডকুমেন্টগুলো WhatsApp চ্যাটে অ্যাটাচ করে পাঠাতে হবে: "
                  : "দুঃখিত, এখন ডকুমেন্ট সার্ভারে নেওয়া যাচ্ছে না। আপনার তথ্য জমা হয়েছে — অনুগ্রহ করে নিচের বাটনে ডকুমেন্টগুলো WhatsApp-এ পাঠিয়ে দিন: "
                : "Sorry, documents cannot be received on the server right now. Your information is saved — please send the documents on WhatsApp: "}
              {confirmation.fileNames.join(", ")}
            </p>
          )}
          <ol className="list-decimal list-inside text-[14px] text-[#475569] dark:text-[#CBD5E1] flex flex-col gap-1.5">
            <li>
              {bn
                ? "আমরা তথ্য যাচাই করে অর্ডার Accept করব এবং WhatsApp-এ কনফার্ম মেসেজ পাঠাব।"
                : "We check your information, accept the order and send a WhatsApp confirm message."}
            </li>
            <li>
              {bn
                ? "খরচ ও সময় WhatsApp-এ জানানো হবে; রাজি হলে কাজ শুরু হবে।"
                : "Cost and time are shared on WhatsApp; work starts after you agree."}
            </li>
            <li>
              {bn
                ? "অর্ডারের স্ট্যাটাস “আমার অ্যাকাউন্ট” পেজে দেখতে পারবেন।"
                : "Track the status on the My Account page."}
            </li>
          </ol>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={markWhatsAppSent}
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1DA851] text-white font-bold text-[16px] min-h-[54px] px-6 rounded-[12px] transition-colors shadow-md"
            >
              <MessageCircle className="w-6 h-6" />
              {confirmation.whatsappHandoff
                ? bn
                  ? "WhatsApp-এ অর্ডার পাঠান (01926801880)"
                  : "Send order on WhatsApp (01926801880)"
                : confirmation.documentsPendingWhatsApp
                  ? bn
                    ? "WhatsApp-এ ডকুমেন্ট পাঠান"
                    : "Send documents on WhatsApp"
                  : bn
                    ? "WhatsApp-এ মেসেজ করুন"
                    : "Message on WhatsApp"}
            </a>
            {confirmation.whatsappHandoff && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(confirmation.whatsappMessage);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
                className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[48px] px-5 rounded-[10px] cursor-pointer"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {copied
                  ? bn
                    ? "কপি হয়েছে"
                    : "Copied"
                  : bn
                    ? "অর্ডারের তথ্য কপি করুন"
                    : "Copy order details"}
              </button>
            )}
            {confirmation.whatsappHandoff && confirmation.whatsappSent && (
              <p role="status" className="w-full text-[14px] font-bold text-[#007364] dark:text-[#20C8AB]">
                {bn
                  ? "WhatsApp খুলেছে — সেখানে Send চাপলেই অর্ডারটি পৌঁছে যাবে। ডকুমেন্ট থাকলে চ্যাটে অ্যাটাচ করুন।"
                  : "WhatsApp opened — press Send there and the order reaches us. Attach documents in the chat if any."}
              </p>
            )}
            <Link
              href="/account"
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[48px] px-5 rounded-[10px]"
            >
              {bn ? "আমার অর্ডার দেখুন" : "View my orders"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setFiles([]);
                setDraft({ ...EMPTY_DRAFT, name: draft.name, phone: draft.phone });
              }}
              className="inline-flex items-center gap-2 bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[48px] px-5 rounded-[10px] cursor-pointer"
            >
              {bn ? "আরেকটি অর্ডার" : "Another order"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-bold text-[#09283C] dark:text-white text-[28px] sm:text-[34px] leading-[1.25]">
          {bn ? "অর্ডার করুন" : "Place an Order"}
        </h1>
        <p className="text-[#64748B] dark:text-[#94A3B8] text-[14px]">
          {bn
            ? "লগইন ছাড়াও অর্ডার করতে পারবেন। চাইলে অ্যাকাউন্ট পেজ থেকে Google দিয়ে লগইন করে নাম/ইমেইল অটো-ফিল নিতে পারেন।"
            : "You can order without logging in. Optionally log in with Google on the account page to pre-fill name/email."}
        </p>
        <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] leading-relaxed">
          {bn
            ? "সেবা বেছে নিয়ে আপনার সব তথ্য ও প্রয়োজনীয় ডকুমেন্ট একসাথে জমা দিন। আমরা যাচাই করে Accept করলে WhatsApp-এ কনফার্ম মেসেজ পাবেন।"
            : "Choose a service and submit all your information and documents together. Once we accept, you get a WhatsApp confirm message."}
        </p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <section className={cardClass} aria-labelledby="order-service-heading">
          <h2
            id="order-service-heading"
            className="font-bold text-[#09283C] dark:text-white text-[19px]"
          >
            {bn ? "১. সেবা নির্বাচন করুন" : "1. Choose a service"}
          </h2>
          <div>
            <label htmlFor="order-service" className={labelClass}>
              {bn ? "সেবা" : "Service"}
            </label>
            <select
              id="order-service"
              value={draft.serviceId}
              onChange={(e) => update({ serviceId: e.target.value, extra: {} })}
              className={fieldClass}
            >
              <optgroup label={bn ? "বিশেষ সেবা" : "Featured services"}>
                {orderedServices.highlights.map(
                  (s) =>
                    s && (
                      <option key={s.id} value={s.id}>
                        {bn ? s.titleBn : s.titleEn}
                      </option>
                    )
                )}
              </optgroup>
              <optgroup label={bn ? "সকল সেবা" : "All services"}>
                {orderedServices.rest.map((s) => (
                  <option key={s.id} value={s.id}>
                    {bn ? s.titleBn : s.titleEn}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          {service && (
            <p className="text-[14px] text-[#475569] dark:text-[#CBD5E1]">
              {bn ? service.descBn : service.descEn}{" "}
              <Link
                href={`/services/${service.id}`}
                className="font-bold text-[#008A78] dark:text-[#20C8AB] underline"
              >
                {bn ? "বিস্তারিত দেখুন" : "See details"}
              </Link>
            </p>
          )}
          {needsPasswordWarning && (
            <div className="bg-[#E6F5F2] dark:bg-[#0D3B36] border border-[#99E5D6] dark:border-[#14532D] rounded-[10px] px-4 py-3 flex flex-col gap-2">
              <p role="note" className="text-[#065F46] dark:text-[#6EE7B7] text-[14px] font-bold inline-flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {bn
                    ? "আপনার সব personal details গোপন থাকবে — শুধু এই কাজের জন্যই ব্যবহার হবে। Username/email/profile link দিলেই হবে, password form-e দিতে হবে না। বাকি তথ্য/login লাগলে আমরা নিজে contact করে ঠিক করে নিবো, কাজ শেষে password change করে নিবেন।"
                    : "All your personal details stay private — used only for this work. Username/email/profile link is enough; no password in this form. We will contact you for the rest/details and login, and you change your password after the work."}
                </span>
              </p>
              <a
                href={whatsappLink(
                  bn
                    ? `আসসালামু আলাইকুম, Digital Help 360 — “${service ? service.titleBn : ""}” অর্ডার করতে সাহায্য লাগবে।`
                    : `Hello Digital Help 360 — I need help ordering “${service ? service.titleEn : ""}”.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5B] text-white font-bold text-[14px] min-h-[46px] px-4 rounded-[10px] transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                {bn
                  ? "ভয় পেলে / সাহায্য লাগলে WhatsApp-এ message দিন"
                  : "Worried or need help? Message us on WhatsApp"}
              </a>
            </div>
          )}
        </section>

        <section className={cardClass} aria-labelledby="order-info-heading">
          <h2
            id="order-info-heading"
            className="font-bold text-[#09283C] dark:text-white text-[19px]"
          >
            {bn ? "২. আপনার তথ্য দিন" : "2. Your information"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="order-name" className={labelClass}>
                {bn ? "আপনার নাম *" : "Your name *"}
              </label>
              <input
                id="order-name"
                required
                autoComplete="name"
                value={draft.name}
                onChange={(e) => update({ name: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="order-phone" className={labelClass}>
                {bn ? "মোবাইল নম্বর *" : "Mobile number *"}
              </label>
              <input
                id="order-phone"
                required
                type="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                value={draft.phone}
                onChange={(e) => update({ phone: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="order-whatsapp" className={labelClass}>
                {bn ? "WhatsApp নম্বর *" : "WhatsApp number *"}
              </label>
              <input
                id="order-whatsapp"
                required
                type="tel"
                placeholder="01XXXXXXXXX"
                value={draft.whatsapp}
                onChange={(e) => update({ whatsapp: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="order-email" className={labelClass}>
                {bn ? "ইমেইল (ঐচ্ছিক)" : "Email (optional)"}
              </label>
              <input
                id="order-email"
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={(e) => update({ email: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>

          {extraDefs.map((def) => (
            <div key={def.key}>
              <label htmlFor={`order-${def.key}`} className={labelClass}>
                {bn ? `${def.labelBn} (ঐচ্ছিক)` : `${def.labelEn} (optional)`}
              </label>
              {def.multiline ? (
                <textarea
                  id={`order-${def.key}`}
                  rows={3}
                  maxLength={def.maxLength}
                  placeholder={bn ? def.placeholderBn : undefined}
                  value={draft.extra[def.key] ?? ""}
                  onChange={(e) =>
                    update({
                      extra: { ...draft.extra, [def.key]: e.target.value },
                    })
                  }
                  className={`${fieldClass} py-3`}
                />
              ) : (
                <input
                  id={`order-${def.key}`}
                  maxLength={def.maxLength}
                  placeholder={bn ? def.placeholderBn : undefined}
                  value={draft.extra[def.key] ?? ""}
                  onChange={(e) =>
                    update({
                      extra: { ...draft.extra, [def.key]: e.target.value },
                    })
                  }
                  className={fieldClass}
                />
              )}
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="order-deadline" className={labelClass}>
                {bn ? "কবে লাগবে? (ঐচ্ছিক)" : "When do you need it? (optional)"}
              </label>
              <input
                id="order-deadline"
                placeholder={bn ? "যেমন: আগামী ৩ দিনের মধ্যে" : "e.g. within 3 days"}
                value={draft.deadline}
                onChange={(e) => update({ deadline: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="order-note" className={labelClass}>
                {bn ? "আরো কিছু বলার থাকলে (ঐচ্ছিক)" : "Anything else (optional)"}
              </label>
              <input
                id="order-note"
                maxLength={1000}
                value={draft.note}
                onChange={(e) => update({ note: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>
        </section>

        <section className={cardClass} aria-labelledby="order-docs-heading">
          <h2
            id="order-docs-heading"
            className="font-bold text-[#09283C] dark:text-white text-[19px]"
          >
            {bn ? "৩. ডকুমেন্ট আপলোড করুন" : "3. Upload documents"}
          </h2>
          <p className="text-[14px] text-[#475569] dark:text-[#CBD5E1]">
            {bn
              ? `ছবি, সনদ, মার্কশিট, পুরোনো সিভি — যা যা লাগবে সব একসাথে দিন। PDF, JPG, PNG, WEBP, DOC, DOCX, XLS, XLSX, TXT — প্রতি ফাইল সর্বোচ্চ 25 MB, সর্বোচ্চ ${MAX_FILES}টি ফাইল (মোট 100 MB)। সংবেদনশীল ডকুমেন্ট শুধু প্রয়োজন হলেই দিন।`
              : `Attach everything needed together. PDF, JPG, PNG, WEBP, DOC, DOCX, XLS, XLSX, TXT — up to 25 MB per file, max ${MAX_FILES} files (100 MB total). Only share sensitive documents when required.`}
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`border-2 border-dashed ${dragOver ? "border-[#20C8AB] bg-[#E6F5F2] dark:bg-[#0D3B36]" : "border-[#008A78] dark:border-[#20C8AB] bg-[#E6F5F2]/50 dark:bg-[#0D3B36]/40"} hover:bg-[#E6F5F2] dark:hover:bg-[#0D3B36] rounded-[14px] px-4 py-7 flex flex-col items-center gap-2 cursor-pointer transition-colors`}
          >
            <CloudUpload className="w-9 h-9 text-[#008A78] dark:text-[#20C8AB]" />
            <span className="font-bold text-[#09283C] dark:text-white text-[15px]">
              {bn ? "ফাইল বাছাই করুন" : "Choose files"}
            </span>
            <span className="text-[13px] text-[#64748B] dark:text-[#CBD5E1]">
              {bn
                ? "একসাথে একাধিক ফাইল বাছাই করুন, অথবা এখানে টেনে ছাড়ুন (drag & drop)"
                : "Select multiple files at once, or drag & drop here"}
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPT_FILE_TYPES}
            className="hidden"
            aria-label={bn ? "ডকুমেন্ট ফাইল বাছাই করুন" : "Choose document files"}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          {files.length > 0 && (
            <ul className="flex flex-col gap-2">
              {files.map((file, index) => {
                const preview =
                  previews[`${file.name}-${file.size}-${file.lastModified}`];
                return (
                  <li
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center gap-3 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] px-3 py-2.5"
                  >
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt=""
                        className="size-11 rounded-[8px] object-cover shrink-0"
                      />
                    ) : (
                      <span className="size-11 rounded-[8px] bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </span>
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block truncate font-bold text-[14px] text-[#09283C] dark:text-white">
                        {file.name}
                      </span>
                      <span className="block text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                        {formatSize(file.size)}
                        {uploadProgress[index] !== undefined &&
                          ` — ${bn ? "আপলোড হচ্ছে" : "Uploading"} ${uploadProgress[index]}%`}
                      </span>
                      {uploadProgress[index] !== undefined && uploadProgress[index] < 100 && (
                        <span className="block h-1.5 mt-1 rounded bg-[#E2E8F0] dark:bg-[#23415C] overflow-hidden">
                          <span
                            className="block h-full bg-[#008A78] transition-all"
                            style={{ width: `${uploadProgress[index]}%` }}
                          />
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      aria-label={bn ? `${file.name} সরান` : `Remove ${file.name}`}
                      className="inline-flex items-center gap-1 text-[#DC2626] font-bold text-[13px] min-h-[40px] px-2 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                      {bn ? "সরান" : "Remove"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {files.length > 0 && (
            <p className="text-[13px] font-bold text-[#475569] dark:text-[#CBD5E1]">
              {bn
                ? `মোট ${files.length}টি ফাইল — ${formatSize(files.reduce((a, f) => a + f.size, 0))} / 100 MB`
                : `${files.length} files — ${formatSize(files.reduce((a, f) => a + f.size, 0))} / 100 MB total`}
            </p>
          )}
          {files.length > 0 && (
            <p role="note" className="bg-[#FFFBEB] dark:bg-[#451A03] border border-[#FDE68A] dark:border-[#92400E] text-[#92400E] dark:text-[#FBBF24] text-[13.5px] font-medium px-4 py-3 rounded-[10px]">
              {bn
                ? "ডকুমেন্ট সার্ভারে সংরক্ষণ না হলে WhatsApp চ্যাটে অ্যাটাচ করে পাঠাতে হবে — অর্ডারের পর বাটন আসবে।"
                : "If documents cannot be stored on the server, you will attach them in the WhatsApp chat — a button appears after ordering."}
            </p>
          )}
          <p className="inline-flex items-start gap-2 text-[13px] text-[#475569] dark:text-[#CBD5E1]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#008A78] dark:text-[#20C8AB]" />
            <span>
              {bn ? (
                <>
                  আপনার তথ্য ও ডকুমেন্ট শুধু এই সেবার কাজেই ব্যবহার হবে। বিস্তারিত{" "}
                  <Link href="/privacy" className="font-bold underline">
                    গোপনীয়তা নীতিতে
                  </Link>{" "}
                  দেখুন। কোনো পোর্টালের পাসওয়ার্ড বা OTP কখনো দেবেন না।
                </>
              ) : (
                <>
                  Your information and documents are used only for this
                  service. See the{" "}
                  <Link href="/privacy" className="font-bold underline">
                    privacy policy
                  </Link>
                  . Never share any portal password or OTP.
                </>
              )}
            </span>
          </p>
        </section>

        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        {error && (
          <p
            role="alert"
            className="bg-[#FEF2F2] dark:bg-[#450A0A] border border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FCA5A5] text-[14px] font-bold px-4 py-3 rounded-[10px] inline-flex items-center gap-2"
          >
            <X className="w-4 h-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[16px] min-h-[54px] rounded-[12px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {busy
            ? bn
              ? "অর্ডার পাঠানো হচ্ছে…"
              : "Sending order…"
            : bn
              ? "অর্ডার জমা দিন"
              : "Submit order"}
        </button>
      </form>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[860px] mx-auto px-4 py-16 text-center text-[#64748B]">
          লোড হচ্ছে…
        </div>
      }
    >
      <OrderForm />
    </Suspense>
  );
}
