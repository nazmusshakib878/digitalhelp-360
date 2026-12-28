"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Download,
  FileUp,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

type CustomerApp = {
  id: string;
  service: string;
  status: "new" | "documents_needed" | "processing" | "submitted" | "completed";
  paymentStatus: "unpaid" | "pending" | "verified";
  amountBdt: number;
  trxId?: string;
  documents: string[];
};

const STATUS_LABELS: Record<CustomerApp["status"], { bn: string; color: string }> = {
  new: { bn: "নতুন অনুরোধ", color: "bg-[#EFF6FF] text-[#2563EB]" },
  documents_needed: { bn: "ডকুমেন্ট প্রয়োজন", color: "bg-[#FFFBEB] text-[#D97706]" },
  processing: { bn: "প্রক্রিয়াধীন", color: "bg-[#F5F3FF] text-[#7C3AED]" },
  submitted: { bn: "সাবমিট সম্পন্ন", color: "bg-[#E6F5F2] text-[#008A78]" },
  completed: { bn: "সম্পন্ন", color: "bg-[#F0FDF4] text-[#16A34A]" },
};

export default function AccountPage() {
  const { openBooking, showToast } = useApp();
  const [loggedInUser, setLoggedInUser] = useState<{ email: string } | null>({
    email: "customer@digitalhelp360.demo",
  });
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [apps, setApps] = useState<CustomerApp[]>([
    {
      id: "APP-2026-01",
      service: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি সহায়তা",
      status: "documents_needed",
      paymentStatus: "unpaid",
      amountBdt: 350,
      documents: ["SSC_Marksheet.pdf"],
    },
  ]);
  const [trxInput, setTrxInput] = useState<Record<string, string>>({});

  const handleUploadDoc = (appId: string, fileName: string) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, documents: [...a.documents, fileName], status: "processing" }
          : a
      )
    );
    showToast(`${fileName} নিরাপদ প্রাইভেট স্টোরেজে আপলোড হয়েছে!`);
  };

  const handlePaymentSubmit = (appId: string) => {
    const trx = (trxInput[appId] || "").trim();
    if (!trx) return;
    setApps((prev) =>
      prev.map((a) =>
        a.id === appId ? { ...a, paymentStatus: "pending", trxId: trx } : a
      )
    );
    showToast("bKash/Nagad TrxID যাচাইয়ের জন্য পাঠানো হয়েছে!");
  };

  if (!loggedInUser) {
    return (
      <div className="max-w-[440px] mx-auto px-4 py-14">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLoggedInUser({ email: authForm.email });
            showToast("লগইন সফল হয়েছে!");
          }}
          className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 text-[#008A78]">
            <ShieldCheck className="w-6 h-6" />
            <h1 className="font-bold text-[#09283C] text-[22px]">
              কাস্টমার অ্যাকাউন্ট লগইন
            </h1>
          </div>
          <input
            required
            type="email"
            placeholder="ইমেইল"
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <input
            required
            type="password"
            placeholder="পাসওয়ার্ড"
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <button
            type="submit"
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer"
          >
            লগইন করুন
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#E6F5F2] text-[#008A78] p-3 rounded-[12px]">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-[#09283C] text-[24px]">আমার অ্যাকাউন্ট</h1>
            <p className="text-[#64748B] text-[14px]">{loggedInUser.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openBooking("নতুন আবেদন সহায়তা")}
            className="bg-[#008A78] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            + নতুন আবেদন
          </button>
          <button
            type="button"
            onClick={() => setLoggedInUser(null)}
            className="inline-flex items-center gap-1.5 bg-[#F5F8FA] border border-[#E2E8F0] text-[#DC2626] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      {/* Applications List */}
      <div className="flex flex-col gap-4">
        {apps.map((app) => {
          const st = STATUS_LABELS[app.status];
          return (
            <div
              key={app.id}
              className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[12px] font-bold text-[#64748B]">{app.id}</span>
                  <h2 className="font-bold text-[#09283C] text-[20px]">
                    {app.service}
                  </h2>
                </div>
                <span className={`px-3 py-1.5 rounded-[8px] font-bold text-[13px] ${st.color}`}>
                  {st.bn}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
                {/* Private Document Upload */}
                <div className="flex flex-col gap-2.5">
                  <p className="font-bold text-[#10283D] text-[14px]">
                    আপলোডকৃত ডকুমেন্ট ({app.documents.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {app.documents.map((doc) => (
                      <span
                        key={doc}
                        className="inline-flex items-center gap-1.5 bg-[#F5F8FA] border border-[#E2E8F0] text-[13px] px-3 py-1.5 rounded-[8px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#008A78]" />
                        {doc}
                      </span>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 bg-[#F5F8FA] border border-[#E2E8F0] hover:bg-[#E6F5F2] text-[#09283C] font-bold text-[13px] min-h-[40px] px-4 rounded-[10px] cursor-pointer self-start">
                    <FileUp className="w-4 h-4 text-[#008A78]" />
                    <span>ডকুমেন্ট আপলোড করুন</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadDoc(app.id, file.name);
                      }}
                    />
                  </label>
                </div>

                {/* Payment & Receipt */}
                <div className="flex flex-col gap-2.5">
                  <p className="font-bold text-[#10283D] text-[14px] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#008A78]" />
                    <span>সেবা ফি: ৳{app.amountBdt} (bKash / Nagad: 01926801880)</span>
                  </p>
                  {app.paymentStatus === "unpaid" ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="TrxID লিখুন"
                        value={trxInput[app.id] || ""}
                        onChange={(e) =>
                          setTrxInput({ ...trxInput, [app.id]: e.target.value })
                        }
                        className="flex-1 border border-[#E2E8F0] rounded-[10px] min-h-[40px] px-3 text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={() => handlePaymentSubmit(app.id)}
                        className="bg-[#008A78] text-white font-bold text-[13px] min-h-[40px] px-4 rounded-[10px] cursor-pointer"
                      >
                        সাবমিট
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2 rounded-[10px] text-[13px] text-[#16A34A] font-bold">
                      <span>TrxID: {app.trxId} ({app.paymentStatus})</span>
                      <button
                        type="button"
                        onClick={() => showToast("রিসিট ডাউনলোড হচ্ছে...")}
                        className="inline-flex items-center gap-1 underline cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        রিসিট
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
