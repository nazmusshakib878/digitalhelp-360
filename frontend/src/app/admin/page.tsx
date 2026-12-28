"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ServiceRequest, TrendingBanner } from "@/lib/store";

export default function AdminPanelPage() {
  const { showToast } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [trending, setTrending] = useState<TrendingBanner>({
    badgeBn: "চলমান ট্রেন্ডিং আবেদন",
    badgeEn: "TRENDING NOW",
    seasonBn: "ভর্তি ২০২৬–২৭",
    seasonEn: "Admission 2026–27",
    titleBn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি",
    titleEn: "NU Honours Admission",
    subtitleBn: "কলেজ চয়েস ও অনলাইন আবেদন চলছে",
    subtitleEn: "College choice & online form open",
    href: "/admissions/national-university",
  });
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reqRes, trRes] = await Promise.all([
        fetch("/api/requests"),
        fetch("/api/trending"),
      ]);
      if (reqRes.ok) {
        const data = await reqRes.json();
        setRequests(data.requests || []);
      }
      if (trRes.ok) {
        const data = await trRes.json();
        if (data.trending) setTrending(data.trending);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) {
      loadData();
    }
  }, [unlocked]);

  const updateStatus = async (
    id: string,
    status: "pending" | "in_progress" | "completed"
  ) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      showToast("স্ট্যাটাস আপডেট হয়েছে");
    }
  };

  const deleteRequest = async (id: string) => {
    const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRequests((prev) => prev.filter((r) => r.id !== id));
      showToast("অনুরোধ মুছে ফেলা হয়েছে");
    }
  };

  const saveTrending = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/trending", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trending),
    });
    if (res.ok) {
      showToast("ট্রেন্ডিং ব্যানার আপডেট হয়েছে!");
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-[420px] mx-auto px-4 py-16">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === "3600") {
              setUnlocked(true);
            } else {
              showToast("ভুল পিন! ডেমো পিন: 3600");
            }
          }}
          className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 text-[#008A78]">
            <Lock className="w-6 h-6" />
            <h1 className="font-bold text-[#09283C] text-[22px]">
              অ্যাডমিন প্যানেল লগইন
            </h1>
          </div>
          <p className="text-[#64748B] text-[14px]">
            প্রবেশ করতে অ্যাডমিন পিন দিন (ডেমো পিন: <strong className="text-[#09283C]">3600</strong>)
          </p>
          <input
            type="password"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="পিন লিখুন (3600)"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <button
            type="submit"
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer"
          >
            প্রবেশ করুন
          </button>
        </form>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const inProgressCount = requests.filter((r) => r.status === "in_progress").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#E6F5F2] text-[#008A78] p-2.5 rounded-[10px]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-[#09283C] text-[26px]">
              Digital Help 360 — অ্যাডমিন প্যানেল
            </h1>
            <p className="text-[#64748B] text-[14px]">
              আবেদন সহায়তার অনুরোধ ও হোমপেজ ট্রেন্ডিং ব্যানার পরিচালনা করুন
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-2 bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>রিফ্রেশ</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "মোট অনুরোধ", value: requests.length, color: "text-[#09283C]" },
          { label: "অপেক্ষমান (Pending)", value: pendingCount, color: "text-[#D97706]" },
          { label: "চলমান (In Progress)", value: inProgressCount, color: "text-[#2563EB]" },
          { label: "সম্পন্ন (Completed)", value: completedCount, color: "text-[#16A34A]" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-[#E2E8F0] rounded-[14px] p-4 shadow-xs"
          >
            <p className="text-[#64748B] text-[13px] font-medium">{stat.label}</p>
            <p className={`font-bold text-[28px] mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Requests Table */}
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#008A78]" />
          <h2 className="font-bold text-[#09283C] text-[20px]">
            গ্রাহকদের আবেদন সহায়তার অনুরোধ
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] text-[13px]">
                <th className="py-3 px-3">নাম ও ফোন</th>
                <th className="py-3 px-3">সেবা</th>
                <th className="py-3 px-3">নোট</th>
                <th className="py-3 px-3">স্ট্যাটাস</th>
                <th className="py-3 px-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[14px]">
              {requests.map((req) => (
                <tr key={req.id}>
                  <td className="py-3 px-3">
                    <p className="font-bold text-[#09283C]">{req.name}</p>
                    <p className="text-[#64748B] text-[13px]">{req.phone}</p>
                  </td>
                  <td className="py-3 px-3 font-medium text-[#10283D]">
                    {req.service}
                  </td>
                  <td className="py-3 px-3 text-[#64748B]">{req.note || "—"}</td>
                  <td className="py-3 px-3">
                    <select
                      value={req.status}
                      onChange={(e) =>
                        updateStatus(
                          req.id,
                          e.target.value as "pending" | "in_progress" | "completed"
                        )
                      }
                      className="border border-[#E2E8F0] rounded-[8px] px-2.5 py-1.5 text-[13px] font-bold bg-[#F5F8FA]"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteRequest(req.id)}
                      className="text-[#DC2626] hover:bg-[#FEF2F2] p-2 rounded-[8px] cursor-pointer"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trending Banner Manager */}
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#008A78]" />
          <h2 className="font-bold text-[#09283C] text-[20px]">
            হোমপেজ ট্রেন্ডিং ব্যানার পরিবর্তন করুন
          </h2>
        </div>
        <form onSubmit={saveTrending} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={trending.titleBn}
            onChange={(e) => setTrending({ ...trending, titleBn: e.target.value })}
            placeholder="শিরোনাম (বাংলা)"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <input
            type="text"
            value={trending.subtitleBn}
            onChange={(e) => setTrending({ ...trending, subtitleBn: e.target.value })}
            placeholder="সংক্ষিপ্ত বিবরণ (বাংলা)"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <input
            type="text"
            value={trending.seasonBn}
            onChange={(e) => setTrending({ ...trending, seasonBn: e.target.value })}
            placeholder="সেশন (যেমন: ভর্তি ২০২৬–২৭)"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <input
            type="text"
            value={trending.href}
            onChange={(e) => setTrending({ ...trending, href: e.target.value })}
            placeholder="লিংক (যেমন: /admissions/national-university)"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[44px] px-6 rounded-[10px] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ব্যানার সেভ করুন</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
