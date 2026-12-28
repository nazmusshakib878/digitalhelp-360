"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarClock,
  Check,
  Copy,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wallet,
  XCircle,
} from "lucide-react";
import { SERVICES } from "@/data/services";
import {
  dueAmount,
  isManualOrder,
  manualAccounting,
  matchesSourceFilter,
  PAYMENT_METHOD_LABELS_BN,
  PAYMENT_STATUS_LABELS_BN,
  SOURCE_LABELS_BN,
  type OrderSource,
  type PaymentMethod,
  type PaymentStatus,
  type SourceFilter,
} from "@/lib/manual-order";
import { useApp } from "@/context/AppContext";
import {
  confirmMessageBn,
  customerWhatsAppLink,
  customerWhatsAppNumber,
  FIELD_LABELS_BN,
} from "@/lib/order";
import {
  normalizeRequestStatus,
  REQUEST_STATUS_LABELS_BN,
  type RequestStatus,
} from "@/lib/status";

/**
 * Admin panel — intentionally minimal (owner's instruction):
 * only orders/applications, in three lists: Pending, In Processing
 * (accepted), Completed. Accepting an order shows a ready Bengali
 * confirm message with a one-tap WhatsApp send button (automatic
 * SMS/WhatsApp sending needs a WhatsApp Business / SMS provider).
 */

type AdminOrder = {
  id: string;
  reference?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  serviceId?: string;
  service: string;
  note: string;
  deadline?: string;
  extraFields?: Record<string, string>;
  documents?: {
    name: string;
    size?: number;
    uploaded?: boolean;
    signedUrl?: string;
  }[];
  source?: string;
  totalAmount?: number;
  advancePaid?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  deliveryAt?: string;
  status: RequestStatus;
  createdAt: string;
};

type ManualForm = {
  source: string;
  name: string;
  phone: string;
  whatsapp: string;
  serviceId: string;
  service: string;
  totalAmount: string;
  advancePaid: string;
  paymentMethod: string;
  deliveryAt: string;
  status: string;
  note: string;
};

const EMPTY_MANUAL_FORM: ManualForm = {
  source: "facebook",
  name: "",
  phone: "",
  whatsapp: "",
  serviceId: "cv-resume",
  service: "",
  totalAmount: "",
  advancePaid: "",
  paymentMethod: "bkash",
  deliveryAt: "",
  status: "in_processing",
  note: "",
};

const taka = (n: number) =>
  `৳${n.toLocaleString("bn-BD", { maximumFractionDigits: 2 })}`;

type Tab = "pending" | "in_processing" | "completed";

const TABS: { id: Tab; labelBn: string; emptyBn: string }[] = [
  { id: "pending", labelBn: "পেন্ডিং", emptyBn: "কোনো পেন্ডিং অর্ডার নাই। নতুন অর্ডার এলে এখানে দেখাবে।" },
  { id: "in_processing", labelBn: "প্রসেসিংয়ে আছে", emptyBn: "প্রসেসিংয়ে কোনো অর্ডার নাই। পেন্ডিং থেকে Accept করলে এখানে আসবে।" },
  { id: "completed", labelBn: "সম্পন্ন", emptyBn: "এখনো কোনো অর্ডার সম্পন্ন হয়নি।" },
];


export default function AdminPanelPage() {
  const { showToast } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [tab, setTab] = useState<Tab>("pending");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [documentStorage, setDocumentStorage] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmOrder, setConfirmOrder] = useState<AdminOrder | null>(null);
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [showManualForm, setShowManualForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<AdminOrder | null>(null);
  const [manualForm, setManualForm] = useState<ManualForm>(EMPTY_MANUAL_FORM);
  const [savingManual, setSavingManual] = useState(false);

  const loadOrders = useCallback(async () => {
    const res = await fetch("/api/requests", { credentials: "same-origin" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "Unauthorized");
    }
    const data = await res.json();
    setStorageUnavailable(data.storage === "unavailable");
    setDocumentStorage(data.documentStorage !== false);
    setOrders(
      (data.requests || []).map((r: AdminOrder & { status: string }) => ({
        ...r,
        status: normalizeRequestStatus(r.status) ?? "pending",
      }))
    );
  }, []);

  useEffect(() => {
    // Restore an existing login session cookie, if any.
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((res) => res.json())
      .then(async (data) => {
        if (data?.authenticated) {
          await loadOrders();
          setUnlocked(true);
        }
      })
      .catch(() => {});
  }, [loadOrders]);

  const changeStatus = async (order: AdminOrder, status: RequestStatus) => {
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/requests/${order.id}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "update failed");
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status } : o))
      );
      if (status === "in_processing") {
        // Accept -> confirm message step.
        setConfirmOrder({ ...order, status });
        setTab("in_processing");
      } else {
        showToast(
          status === "completed"
            ? "অর্ডার সম্পন্ন হিসেবে মার্ক করা হয়েছে"
            : status === "cancelled"
              ? "অর্ডার বাতিল করা হয়েছে"
              : "স্ট্যাটাস আপডেট হয়েছে"
        );
      }
    } catch {
      showToast("স্ট্যাটাস আপডেট করা যায়নি — আবার চেষ্টা করুন");
    } finally {
      setBusyId(null);
    }
  };

  const openManualForm = (order?: AdminOrder) => {
    if (order) {
      setEditingOrder(order);
      setManualForm({
        source: order.source || "facebook",
        name: order.name,
        phone: order.phone || "",
        whatsapp: order.whatsapp || "",
        serviceId: order.serviceId || "custom",
        service: order.service,
        totalAmount: String(order.totalAmount ?? ""),
        advancePaid: String(order.advancePaid ?? ""),
        paymentMethod: order.paymentMethod || "bkash",
        deliveryAt: order.deliveryAt
          ? new Date(order.deliveryAt).toISOString().slice(0, 16)
          : "",
        status: order.status === "cancelled" ? "pending" : order.status,
        note: order.note || "",
      });
    } else {
      setEditingOrder(null);
      setManualForm(EMPTY_MANUAL_FORM);
    }
    setShowManualForm(true);
  };

  const submitManualForm = async () => {
    const serviceTitle =
      manualForm.serviceId === "custom"
        ? manualForm.service.trim()
        : SERVICES.find((s) => s.id === manualForm.serviceId)?.titleBn ||
          manualForm.service.trim();
    setSavingManual(true);
    try {
      const payload = {
        ...manualForm,
        service: serviceTitle,
        totalAmount: Number(manualForm.totalAmount || 0),
        advancePaid: Number(manualForm.advancePaid || 0),
      };
      const res = editingOrder
        ? await fetch(`/api/requests/${editingOrder.id}`, {
            method: "PATCH",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ manualOrder: payload }),
          })
        : await fetch("/api/admin/manual-orders", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "save failed");
      await loadOrders();
      setShowManualForm(false);
      setEditingOrder(null);
      setSourceFilter("manual");
      showToast(
        editingOrder
          ? "Facebook/Manual অর্ডার আপডেট হয়েছে"
          : "Facebook/Manual অর্ডার হিসাবের খাতায় যোগ হয়েছে"
      );
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : "অর্ডার সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন"
      );
    } finally {
      setSavingManual(false);
    }
  };

  const deleteManualOrder = async (order: AdminOrder) => {
    if (
      !window.confirm(
        `“${order.service}” (${order.name}) অর্ডারটি মুছে ফেলবেন? হিসাব থেকেও বাদ যাবে।`
      )
    ) {
      return;
    }
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/requests/${order.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) throw new Error("delete failed");
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      showToast("অর্ডার মুছে ফেলা হয়েছে");
    } catch {
      showToast("অর্ডার মুছে ফেলা যায়নি — আবার চেষ্টা করুন");
    } finally {
      setBusyId(null);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-[420px] mx-auto px-4 py-16">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setVerifying(true);
            try {
              const res = await fetch("/api/admin/login", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
              });
              if (!res.ok) {
                const data = await res.json().catch(() => null);
                throw new Error(data?.error || "login failed");
              }
              setPassword("");
              await loadOrders();
              setUnlocked(true);
            } catch (err) {
              showToast(
                err instanceof Error && err.message
                  ? err.message
                  : "ইউজারনেম বা পাসওয়ার্ড ভুল!"
              );
            } finally {
              setVerifying(false);
            }
          }}
          className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 text-[#008A78] dark:text-[#20C8AB]">
            <Lock className="w-6 h-6" />
            <h1 className="font-bold text-[#09283C] dark:text-white text-[22px]">
              Admin Login
            </h1>
          </div>
          <p className="text-[#64748B] dark:text-[#CBD5E1] text-[14px]">
            প্রবেশ করতে অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড দিন।
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="font-bold text-[13px] text-[#09283C] dark:text-white">
              ইউজারনেম
            </span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ইউজারনেম"
              autoComplete="username"
              className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-bold text-[13px] text-[#09283C] dark:text-white">
              পাসওয়ার্ড
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="পাসওয়ার্ড"
              autoComplete="current-password"
              className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[44px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
            />
          </label>
          <button
            type="submit"
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer"
          >
            {verifying ? "যাচাই হচ্ছে..." : "প্রবেশ করুন"}
          </button>
        </form>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) =>
    matchesSourceFilter(o, sourceFilter)
  );
  const counts: Record<Tab, number> = {
    pending: filteredOrders.filter((o) => o.status === "pending").length,
    in_processing: filteredOrders.filter((o) => o.status === "in_processing")
      .length,
    completed: filteredOrders.filter((o) => o.status === "completed").length,
  };
  const cancelled = filteredOrders.filter((o) => o.status === "cancelled");
  const visible = filteredOrders.filter((o) => o.status === tab);
  const accounting = manualAccounting(orders);
  const confirmMessage = confirmOrder
    ? confirmMessageBn({
        name: confirmOrder.name,
        service: confirmOrder.service,
        reference: confirmOrder.reference || confirmOrder.id,
      })
    : "";

  const renderOrder = (order: AdminOrder) => {
    const reference = order.reference || order.id;
    const busy = busyId === order.id;
    return (
      <article
        key={order.id}
        className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-5 flex flex-col gap-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-bold text-[#09283C] dark:text-white text-[17px]">
              {order.service}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              রেফারেন্স: <span className="font-bold">{reference}</span> ·{" "}
              {new Date(order.createdAt).toLocaleString("bn-BD")}
            </p>
          </div>
          <span className="flex flex-wrap gap-2">
            {isManualOrder(order) ? (
              <span className="bg-[#1877F2] text-white font-bold text-[12px] px-2.5 py-1 rounded-full">
                {SOURCE_LABELS_BN[(order.source as OrderSource) || "facebook"]}
              </span>
            ) : (
              <span className="bg-[#F1F5F9] dark:bg-[#1E3A50] text-[#475569] dark:text-[#CBD5E1] font-bold text-[12px] px-2.5 py-1 rounded-full">
                ওয়েবসাইট থেকে
              </span>
            )}
            <span className="bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB] font-bold text-[12px] px-2.5 py-1 rounded-full">
              {REQUEST_STATUS_LABELS_BN[order.status]}
            </span>
          </span>
        </div>

        {isManualOrder(order) && (
          <div className="bg-[#EFF6FF] dark:bg-[#0A2540] border border-[#BFDBFE] dark:border-[#1D4ED8] rounded-[10px] p-3.5 flex flex-col gap-2 text-[14px]">
            <p className="font-bold text-[#1D4ED8] dark:text-[#93C5FD] inline-flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              আলাদা হিসাব (Facebook/Manual)
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[#09283C] dark:text-white">
              <span>
                মোট: <strong>{taka(order.totalAmount ?? 0)}</strong>
              </span>
              <span>
                অগ্রিম পাওয়া: <strong>{taka(order.advancePaid ?? 0)}</strong>
              </span>
              <span className={dueAmount(order) > 0 ? "text-[#DC2626] dark:text-[#FCA5A5]" : "text-[#16A34A] dark:text-[#86EFAC]"}>
                বাকি: <strong>{taka(dueAmount(order))}</strong>
              </span>
              {order.paymentStatus && (
                <span>
                  {PAYMENT_STATUS_LABELS_BN[order.paymentStatus as PaymentStatus] ??
                    order.paymentStatus}
                  {order.paymentMethod
                    ? ` · ${PAYMENT_METHOD_LABELS_BN[order.paymentMethod as PaymentMethod] ?? order.paymentMethod}`
                    : ""}
                </span>
              )}
            </div>
            {order.deliveryAt &&
              (() => {
                const delivery = new Date(order.deliveryAt);
                const overdue =
                  delivery.getTime() < Date.now() &&
                  order.status !== "completed" &&
                  order.status !== "cancelled";
                return (
                  <p
                    className={`inline-flex items-center gap-2 font-bold ${
                      overdue
                        ? "text-[#DC2626] dark:text-[#FCA5A5]"
                        : "text-[#92400E] dark:text-[#FBBF24]"
                    }`}
                  >
                    <CalendarClock className="w-4 h-4" />
                    ডেলিভারি: {delivery.toLocaleString("bn-BD")}
                    {overdue ? " — সময় পার হয়ে গেছে!" : ""}
                  </p>
                );
              })()}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 text-[14px]">
          <span className="font-bold text-[#09283C] dark:text-white">{order.name}</span>
          {order.phone && (
            <a
              href={`tel:+88${order.phone}`}
              className="inline-flex items-center gap-1.5 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[38px] px-3 rounded-[8px]"
            >
              <Phone className="w-3.5 h-3.5" />
              মোবাইল: {order.phone}
            </a>
          )}
          {order.whatsapp && order.whatsapp !== order.phone && (
            <span className="inline-flex items-center gap-1.5 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[38px] px-3 rounded-[8px]">
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp: {order.whatsapp}
            </span>
          )}
          {(() => {
            const customerNumber = customerWhatsAppNumber(order);
            const link = customerWhatsAppLink(
              order,
              `আসসালামু আলাইকুম ${order.name}, Digital Help 360 থেকে বলছি। আপনার “${order.service}” অর্ডার (রেফারেন্স: ${reference}) সম্পর্কে বলছি।`
            );
            return link && customerNumber ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[13px] min-h-[38px] px-3 rounded-[8px]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                কাস্টমারকে WhatsApp করুন ({customerNumber})
              </a>
            ) : (
              <span className="text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[13px]">
                কাস্টমারের সঠিক WhatsApp নম্বর নাই — মেসেজ কপি করে পাঠান
              </span>
            );
          })()}
          {order.email && (
            <span className="text-[#64748B] dark:text-[#94A3B8]">{order.email}</span>
          )}
          {order.deadline && (
            <span className="text-[#92400E] dark:text-[#FBBF24] font-bold">
              সময়: {order.deadline}
            </span>
          )}
        </div>

        {order.extraFields && Object.entries(order.extraFields).length > 0 && (
          <dl className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
            {Object.entries(order.extraFields).map(([key, value]) => (
              <div key={key}>
                <dt className="font-bold text-[#64748B] dark:text-[#94A3B8] text-[12px]">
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
          <p className="text-[14px] text-[#475569] dark:text-[#CBD5E1]">
            <span className="font-bold">নোট: </span>
            {order.note}
          </p>
        )}

        <div>
          <p className="font-bold text-[#64748B] dark:text-[#94A3B8] text-[12.5px] mb-1.5">
            ডকুমেন্ট
          </p>
          {order.documents && order.documents.length > 0 ? (
            <ul className="flex flex-col gap-1.5">
              {order.documents.map((doc, i) => (
                <li
                  key={`${doc.name}-${i}`}
                  className="inline-flex flex-wrap items-center gap-2 text-[14px] text-[#09283C] dark:text-white"
                >
                  <FileText className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB] shrink-0" />
                  {doc.uploaded && doc.signedUrl ? (
                    <a
                      href={doc.signedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline"
                    >
                      {doc.name}
                    </a>
                  ) : (
                    <span className="font-bold">{doc.name}</span>
                  )}
                  <span className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                    {doc.uploaded
                      ? "(সার্ভারে আপলোড হয়েছে — নামে ক্লিক করে দেখুন)"
                      : "(সার্ভারে আসেনি — WhatsApp-এ চাইতে হবে)"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
              কোনো ডকুমেন্ট দেওয়া হয়নি
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {order.status === "pending" && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus(order, "in_processing")}
                className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                Accept করুন
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus(order, "cancelled")}
                className="inline-flex items-center gap-2 bg-white dark:bg-[#112434] border border-[#FECACA] dark:border-[#991B1B] text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                বাতিল করুন
              </button>
            </>
          )}
          {order.status === "in_processing" && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus(order, "completed")}
                className="inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <BadgeCheck className="w-4 h-4" />
                সম্পন্ন করুন
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmOrder(order)}
                className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                কনফার্ম মেসেজ
              </button>
            </>
          )}
          {order.status === "completed" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => changeStatus(order, "in_processing")}
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              আবার প্রসেসিংয়ে নিন
            </button>
          )}
          {order.status === "cancelled" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => changeStatus(order, "pending")}
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              পেন্ডিংয়ে ফেরান
            </button>
          )}
          {isManualOrder(order) && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => openManualForm(order)}
                className="inline-flex items-center gap-2 bg-[#EFF6FF] dark:bg-[#0A2540] border border-[#BFDBFE] dark:border-[#1D4ED8] text-[#1D4ED8] dark:text-[#93C5FD] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <Pencil className="w-4 h-4" />
                এডিট করুন
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => deleteManualOrder(order)}
                className="inline-flex items-center gap-2 bg-white dark:bg-[#112434] border border-[#FECACA] dark:border-[#991B1B] text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                মুছে ফেলুন
              </button>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB] p-2.5 rounded-[10px]">
            <ShieldCheck className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-bold text-[#09283C] dark:text-white text-[24px]">
              Admin — অর্ডারসমূহ
            </h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] text-[13px]">
              কেউ অর্ডার/আবেদন করলেই এখানে দেখাবে
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() =>
              loadOrders()
                .then(() => showToast("তালিকা আপডেট হয়েছে"))
                .catch(() => showToast("তালিকা আপডেট করা যায়নি"))
            }
            className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            রিফ্রেশ
          </button>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", {
                method: "POST",
                credentials: "same-origin",
              }).catch(() => {});
              setPassword("");
              setUnlocked(false);
              setOrders([]);
            }}
            className="inline-flex items-center gap-2 bg-[#09283C] dark:bg-[#1E3A50] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            লগআউট
          </button>
        </div>
      </div>

      {/* Source filter + Facebook/manual order entry */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="অর্ডারের উৎস">
          {(
            [
              { id: "all", label: "সব অর্ডার" },
              { id: "website", label: "ওয়েবসাইট" },
              { id: "manual", label: "Facebook / Manual" },
            ] as { id: SourceFilter; label: string }[]
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSourceFilter(chip.id)}
              aria-pressed={sourceFilter === chip.id}
              className={`font-bold text-[14px] min-h-[44px] px-4 rounded-full cursor-pointer border-2 transition-colors ${
                sourceFilter === chip.id
                  ? chip.id === "manual"
                    ? "bg-[#1877F2] border-[#1877F2] text-white"
                    : "bg-[#008A78] border-[#008A78] text-white"
                  : "bg-white dark:bg-[#112434] border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white hover:border-[#008A78]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => openManualForm()}
          className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1466D6] text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px] cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Facebook অর্ডার যোগ করুন
        </button>
      </div>

      {/* Separate Facebook/manual accounting summary */}
      <section
        aria-label="Facebook/Manual হিসাব"
        className="bg-[#EFF6FF] dark:bg-[#0A2540] border border-[#BFDBFE] dark:border-[#1D4ED8] rounded-[14px] p-5 flex flex-col gap-3"
      >
        <h2 className="font-bold text-[#1D4ED8] dark:text-[#93C5FD] text-[17px] inline-flex items-center gap-2">
          <Wallet className="w-5 h-5" />
          Facebook / Manual আলাদা হিসাব ({accounting.count}টি কাজ)
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "মোট কাজের টাকা", value: accounting.totalAmount },
            { label: "অগ্রিম পাওয়া", value: accounting.advancePaid },
            { label: "বাকি (Due)", value: accounting.due },
            { label: "সম্পন্ন কাজের আয়", value: accounting.completedIncome },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white dark:bg-[#112434] border border-[#BFDBFE] dark:border-[#1E3A50] rounded-[10px] p-3.5"
            >
              <p className="text-[12.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                {item.label}
              </p>
              <p className="font-bold text-[20px] text-[#09283C] dark:text-white">
                {taka(item.value)}
              </p>
            </div>
          ))}
        </div>
        <p className="text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
          এই হিসাব শুধু Facebook/Manual অর্ডারের — ওয়েবসাইট অর্ডার এখানে মেশে না।
        </p>
      </section>

      {/* Facebook/manual order form */}
      {showManualForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitManualForm();
          }}
          className="bg-white dark:bg-[#112434] border-2 border-[#1877F2] rounded-[14px] p-5 flex flex-col gap-4 shadow-sm"
        >
          <h2 className="font-bold text-[#09283C] dark:text-white text-[19px]">
            {editingOrder
              ? "Facebook/Manual অর্ডার এডিট করুন"
              : "Facebook/Manual অর্ডার যোগ করুন"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">উৎস</span>
              <select
                value={manualForm.source}
                onChange={(e) => setManualForm({ ...manualForm, source: e.target.value })}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              >
                <option value="facebook">Facebook</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="offline">অফলাইন</option>
                <option value="other">অন্যান্য</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">কাস্টমারের নাম *</span>
              <input
                required
                value={manualForm.name}
                onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                placeholder="কাস্টমারের নাম"
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">মোবাইল নম্বর</span>
              <input
                value={manualForm.phone}
                onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">WhatsApp নম্বর</span>
              <input
                value={manualForm.whatsapp}
                onChange={(e) => setManualForm({ ...manualForm, whatsapp: e.target.value })}
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">কাজ / সেবা *</span>
              <select
                value={manualForm.serviceId}
                onChange={(e) => setManualForm({ ...manualForm, serviceId: e.target.value })}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              >
                {SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.titleBn}
                  </option>
                ))}
                <option value="custom">অন্য কাজ (নিজে লিখুন)</option>
              </select>
            </label>
            {manualForm.serviceId === "custom" && (
              <label className="flex flex-col gap-1.5">
                <span className="font-bold text-[13px] text-[#09283C] dark:text-white">কাজের নাম *</span>
                <input
                  required
                  value={manualForm.service}
                  onChange={(e) => setManualForm({ ...manualForm, service: e.target.value })}
                  placeholder="যেমন: Facebook পেজ সেটআপ"
                  className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">মোট টাকা (৳) *</span>
              <input
                required
                type="number"
                min="0"
                value={manualForm.totalAmount}
                onChange={(e) => setManualForm({ ...manualForm, totalAmount: e.target.value })}
                placeholder="যেমন: 500"
                inputMode="numeric"
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">অগ্রিম পাওয়া (৳)</span>
              <input
                type="number"
                min="0"
                value={manualForm.advancePaid}
                onChange={(e) => setManualForm({ ...manualForm, advancePaid: e.target.value })}
                placeholder="যেমন: 200"
                inputMode="numeric"
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">পেমেন্ট মাধ্যম</span>
              <select
                value={manualForm.paymentMethod}
                onChange={(e) => setManualForm({ ...manualForm, paymentMethod: e.target.value })}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              >
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="cash">ক্যাশ</option>
                <option value="bank">ব্যাংক</option>
                <option value="other">অন্যান্য</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">ডেলিভারির তারিখ ও সময় *</span>
              <input
                required
                type="datetime-local"
                value={manualForm.deliveryAt}
                onChange={(e) => setManualForm({ ...manualForm, deliveryAt: e.target.value })}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">স্ট্যাটাস</span>
              <select
                value={manualForm.status}
                onChange={(e) => setManualForm({ ...manualForm, status: e.target.value })}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] min-h-[46px] px-3 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              >
                <option value="pending">পেন্ডিং</option>
                <option value="in_processing">প্রসেসিংয়ে আছে</option>
                <option value="completed">সম্পন্ন</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-bold text-[13px] text-[#09283C] dark:text-white">বিস্তারিত / নোট</span>
              <textarea
                value={manualForm.note}
                onChange={(e) => setManualForm({ ...manualForm, note: e.target.value })}
                placeholder="কাজের বিস্তারিত লিখুন"
                rows={3}
                className="border border-[#E2E8F0] dark:border-[#23415C] rounded-[10px] px-3 py-2.5 text-[15px] bg-white dark:bg-[#0B1924] text-[#09283C] dark:text-white"
              />
            </label>
          </div>
          <p className="text-[14px] font-bold text-[#09283C] dark:text-white">
            বাকি থাকবে:{" "}
            <span className="text-[#DC2626] dark:text-[#FCA5A5]">
              {taka(
                dueAmount({
                  totalAmount: Number(manualForm.totalAmount || 0),
                  advancePaid: Number(manualForm.advancePaid || 0),
                })
              )}
            </span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={savingManual}
              className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1466D6] text-white font-bold text-[15px] min-h-[48px] px-6 rounded-[10px] cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              {savingManual
                ? "সংরক্ষণ হচ্ছে..."
                : editingOrder
                  ? "আপডেট সংরক্ষণ করুন"
                  : "হিসাবের খাতায় যোগ করুন"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowManualForm(false);
                setEditingOrder(null);
              }}
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[48px] px-5 rounded-[10px] cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        </form>
      )}

      {storageUnavailable && (
        <div className="bg-[#FEF2F2] dark:bg-[#450A0A] border border-[#FECACA] dark:border-[#991B1B] text-[#991B1B] dark:text-[#FCA5A5] rounded-[12px] p-4 text-[14px] font-bold">
          সতর্কতা: সার্ভারে স্থায়ী স্টোরেজ সেট করা নেই — নতুন অর্ডার
          সংরক্ষণ হচ্ছে না এবং এই তালিকা খালি দেখাবে। Vercel-এ private Blob
          store connect করুন (BLOB_READ_WRITE_TOKEN) অথবা SUPABASE_URL ও
          SUPABASE_SERVICE_ROLE_KEY সেট করে redeploy করুন।
        </div>
      )}
      {!storageUnavailable && !documentStorage && (
        <div className="bg-[#FFFBEB] dark:bg-[#451A03] border border-[#FDE68A] dark:border-[#92400E] text-[#92400E] dark:text-[#FBBF24] rounded-[12px] p-4 text-[14px] font-bold">
          ডকুমেন্ট স্টোরেজ সেট করা নেই — কাস্টমারের ফাইল সার্ভারে আসবে
          না, WhatsApp-এ চাইতে হবে। private Blob store বা Supabase সেট
          করলে ফাইল সরাসরি এখানে দেখা যাবে।
        </div>
      )}

      {/* Summary counts */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`rounded-[14px] p-4 text-left cursor-pointer border-2 transition-colors ${
              tab === t.id
                ? "bg-[#008A78] border-[#008A78] text-white"
                : "bg-white dark:bg-[#112434] border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white hover:border-[#008A78]"
            }`}
          >
            <p
              className={`text-[13px] font-bold ${
                tab === t.id ? "text-white/85" : "text-[#64748B] dark:text-[#94A3B8]"
              }`}
            >
              {t.labelBn}
            </p>
            <p className="font-bold text-[28px] leading-[1.2]">{counts[t.id]}</p>
          </button>
        ))}
      </div>

      {/* Confirm message after Accept */}
      {confirmOrder && (
        <section
          role="status"
          className="bg-[#F0FDF4] dark:bg-[#052E16] border-2 border-[#BBF7D0] dark:border-[#166534] rounded-[14px] p-5 flex flex-col gap-3"
        >
          <h2 className="font-bold text-[#166534] dark:text-[#86EFAC] text-[17px] inline-flex items-center gap-2">
            <BadgeCheck className="w-5 h-5" />
            অর্ডার Accept হয়েছে — এখন কাস্টমারকে কনফার্ম মেসেজ পাঠান
          </h2>
          <p className="bg-white dark:bg-[#0B1924] border border-[#BBF7D0] dark:border-[#166534] rounded-[10px] p-3.5 text-[14px] text-[#09283C] dark:text-white whitespace-pre-wrap">
            {confirmMessage}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {(() => {
              const customerNumber = customerWhatsAppNumber(confirmOrder);
              const link = customerWhatsAppLink(confirmOrder, confirmMessage);
              return link && customerNumber ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-5 rounded-[10px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  কাস্টমারকে WhatsApp কনফার্ম পাঠান ({customerNumber})
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 bg-[#FEF2F2] dark:bg-[#450A0A] text-[#DC2626] dark:text-[#FCA5A5] font-bold text-[14px] min-h-[46px] px-4 rounded-[10px]">
                  কাস্টমারের সঠিক WhatsApp নম্বর নাই — মেসেজ কপি করে পাঠান
                </span>
              );
            })()}
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(confirmMessage);
                  showToast("কনফার্ম মেসেজ কপি হয়েছে");
                } catch {
                  showToast("কপি করা যায়নি — মেসেজটি সিলেক্ট করে কপি করুন");
                }
              }}
              className="inline-flex items-center gap-2 bg-white dark:bg-[#112434] border border-[#BBF7D0] dark:border-[#166534] text-[#166534] dark:text-[#86EFAC] font-bold text-[14px] min-h-[46px] px-4 rounded-[10px] cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              মেসেজ কপি করুন
            </button>
            <button
              type="button"
              onClick={() => setConfirmOrder(null)}
              className="inline-flex items-center gap-2 bg-transparent text-[#166534] dark:text-[#86EFAC] font-bold text-[14px] min-h-[46px] px-3 rounded-[10px] cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
          <p className="text-[12.5px] text-[#166534] dark:text-[#86EFAC]">
            অটোমেটিক SMS/WhatsApp পাঠাতে WhatsApp Business বা SMS প্রোভাইডারের
            অ্যাকাউন্ট লাগবে — আপাতত এই এক-ট্যাপ বাটনেই কনফার্ম যাবে।
          </p>
        </section>
      )}

      {/* Order list for the selected tab */}
      <section className="flex flex-col gap-4" aria-label={TABS.find((t) => t.id === tab)?.labelBn}>
        {visible.length === 0 ? (
          <p className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-8 text-center text-[#64748B] dark:text-[#94A3B8] text-[15px]">
            {TABS.find((t) => t.id === tab)?.emptyBn}
          </p>
        ) : (
          visible.map(renderOrder)
        )}
      </section>

      {tab === "completed" && cancelled.length > 0 && (
        <section className="flex flex-col gap-4" aria-label="বাতিল অর্ডার">
          <h2 className="font-bold text-[#09283C] dark:text-white text-[18px]">
            বাতিল অর্ডার ({cancelled.length})
          </h2>
          {cancelled.map(renderOrder)}
        </section>
      )}
    </div>
  );
}
