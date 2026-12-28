"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Briefcase,
  CreditCard,
  Download,
  FileText,
  Headphones,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SERVICES } from "@/data/services";
import { REQUEST_STATUS_OPTIONS } from "@/lib/status";

/**
 * Escape one CSV cell (RFC 4180 quoting) and neutralise spreadsheet
 * formula injection: a cell starting with =, +, -, @ (optionally after
 * whitespace) is prefixed with a single quote so Excel/Sheets show it as
 * text instead of executing it. Customer name/service/note are
 * user-supplied, so this matters.
 */
function csvCell(value: string): string {
  let cell = value;
  if (/^[\s]*[=+\-@]/.test(cell) || /^[\t\r]/.test(cell)) {
    cell = `'${cell}`;
  }
  return `"${cell.replace(/"/g, '""')}"`;
}

type AdminTab =
  | "dashboard"
  | "applications"
  | "services"
  | "opportunities"
  | "payments"
  | "support"
  | "banner"
  | "logs";

export default function AdminPanelPage() {
  const { showToast } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [adminToken, setAdminToken] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [tab, setTab] = useState<AdminTab>("dashboard");

  const [applications, setApplications] = useState<
    { id: string; customer: string; phone: string; service: string; status: string; staff: string; fee: number }[]
  >([]);

  const [storageUnavailable, setStorageUnavailable] = useState(false);

  const [payments, setPayments] = useState<
    { id: string; customer: string; method: string; trxId: string; amount: number; status: string }[]
  >([]);

  const verifyToken = async (token: string) => {
    const res = await fetch("/api/requests", {
      headers: { "x-admin-token": token },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "Unauthorized");
    }
    const data = await res.json();
    // Server reports "unavailable" when production has no durable
    // storage (Supabase not configured): the list is empty and new
    // bookings are rejected with a 500 instead of being saved.
    setStorageUnavailable(data.storage === "unavailable");
    setApplications(
      (data.requests || []).map((r: { id: string; name: string; phone: string; service: string; status: string }) => ({
        id: r.id,
        customer: r.name,
        phone: r.phone,
        service: r.service,
        status: r.status,
        staff: "-",
        fee: 0,
      }))
    );
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("dh360-admin-token");
    if (saved) {
      // Async verification; state updates happen after the fetch resolves.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      verifyToken(saved)
        .then(() => {
          setAdminToken(saved);
          setUnlocked(true);
        })
        .catch(() => sessionStorage.removeItem("dh360-admin-token"));
    }
  }, []);

  const [banner, setBanner] = useState({
    titleBn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি",
    subtitleBn: "কলেজ চয়েস ও অনলাইন আবেদন চলছে",
    href: "/admissions/national-university",
  });

  const exportCsv = () => {
    const rows = [
      ["ID", "Customer", "Phone", "Service", "Status", "Fee"],
      ...applications.map((a) => [a.id, a.customer, a.phone, a.service, a.status, String(a.fee)]),
    ];
    // BOM so Excel renders Bangla text correctly; CRLF per RFC 4180.
    const csv =
      "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "digitalhelp360-applications.csv";
    link.click();
    showToast("CSV রিপোর্ট ডাউনলোড হয়েছে!");
  };

  if (!unlocked) {
    return (
      <div className="max-w-[420px] mx-auto px-4 py-16">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setVerifying(true);
            try {
              await verifyToken(adminToken);
              sessionStorage.setItem("dh360-admin-token", adminToken);
              setUnlocked(true);
            } catch (err) {
              showToast(
                err instanceof Error && err.message.includes("not configured")
                  ? "সার্ভারে ADMIN_API_TOKEN সেট করা নেই — অ্যাডমিন লক করা আছে।"
                  : "ভুল অ্যাডমিন টোকেন!"
              );
            } finally {
              setVerifying(false);
            }
          }}
          className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 text-[#008A78]">
            <Lock className="w-6 h-6" />
            <h1 className="font-bold text-[#09283C] text-[22px]">
              Admin Login
            </h1>
          </div>
          <p className="text-[#64748B] text-[14px]">
            প্রবেশ করতে সার্ভারে সেট করা অ্যাডমিন টোকেন দিন।
          </p>
          <input
            type="password"
            required
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            placeholder="অ্যাডমিন টোকেন"
            autoComplete="current-password"
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3 text-[15px]"
          />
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

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "applications", label: "Applications", icon: FileText },
    { id: "services", label: "Services (14)", icon: Sparkles },
    { id: "opportunities", label: "Jobs & Admissions", icon: Briefcase },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "support", label: "Support", icon: Headphones },
    { id: "banner", label: "Banner", icon: Users },
    { id: "logs", label: "Roles & Logs", icon: Activity },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#E6F5F2] text-[#008A78] p-2.5 rounded-[10px]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-[#09283C] text-[24px]">
              Digital Help 360 — Super Admin
            </h1>
            <p className="text-[#64748B] text-[13px]">
              Token-protected admin panel
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {storageUnavailable && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-[12px] p-4 text-[14px] font-bold">
          সতর্কতা: সার্ভারে স্থায়ী স্টোরেজ (Supabase) সেট করা নেই — নতুন
          বুকিং সংরক্ষণ হচ্ছে না (500 error) এবং এই তালিকা খালি দেখাবে।
          Vercel-এ SUPABASE_URL ও SUPABASE_SERVICE_ROLE_KEY সেট করুন।
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[10px] text-[13px] font-bold cursor-pointer ${
                tab === t.id
                  ? "bg-[#008A78] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#10283D] hover:bg-[#F5F8FA]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "dashboard" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Requests", value: String(applications.length), color: "text-[#2563EB]" },
            { label: "Pending", value: String(applications.filter((a) => a.status === "pending").length), color: "text-[#D97706]" },
            { label: "In Progress", value: String(applications.filter((a) => a.status === "in_progress").length), color: "text-[#7C3AED]" },
            { label: "Completed", value: String(applications.filter((a) => a.status === "completed").length), color: "text-[#16A34A]" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-[#E2E8F0] rounded-[14px] p-4 shadow-xs">
              <p className="text-[#64748B] text-[13px]">{s.label}</p>
              <p className={`font-bold text-[26px] mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "applications" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 overflow-x-auto">
          <table className="w-full text-left min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] text-[13px]">
                <th className="py-2.5 px-3">ID & Customer</th>
                <th className="py-2.5 px-3">Service</th>
                <th className="py-2.5 px-3">Assigned Staff</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[14px]">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="py-3 px-3">
                    <p className="font-bold text-[#09283C]">{app.customer}</p>
                    <p className="text-[12px] text-[#64748B]">{app.id} · {app.phone}</p>
                  </td>
                  <td className="py-3 px-3">{app.service}</td>
                  <td className="py-3 px-3">{app.staff}</td>
                  <td className="py-3 px-3">
                    <select
                      value={app.status}
                      onChange={async (e) => {
                        const nextStatus = e.target.value;
                        try {
                          const res = await fetch(`/api/requests/${app.id}`, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "x-admin-token": adminToken,
                            },
                            body: JSON.stringify({ status: nextStatus }),
                          });
                          if (!res.ok) throw new Error("update failed");
                          setApplications((prev) =>
                            prev.map((a) =>
                              a.id === app.id ? { ...a, status: nextStatus } : a
                            )
                          );
                          showToast("স্ট্যাটাস আপডেট হয়েছে");
                        } catch {
                          showToast("স্ট্যাটাস আপডেট করা যায়নি");
                        }
                      }}
                      className="border border-[#E2E8F0] rounded-[8px] px-2.5 py-1.5 text-[13px] font-bold bg-[#F5F8FA]"
                    >
                      {REQUEST_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "services" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {SERVICES.map((s) => (
            <div key={s.id} className="border border-[#E2E8F0] rounded-[12px] p-4 flex justify-between items-center">
              <div>
                <p className="font-bold text-[#09283C]">{s.titleBn}</p>
                <p className="text-[13px] text-[#64748B]">Fee: ৳300 – ৳500 · Docs: NID, Photo, Marksheet</p>
              </div>
              <span className="bg-[#E6F5F2] text-[#008A78] text-[12px] font-bold px-2.5 py-1 rounded-[6px]">
                Active
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 flex flex-col gap-3">
          {payments.map((p) => (
            <div key={p.id} className="border border-[#E2E8F0] rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#09283C]">{p.customer} — ৳{p.amount}</p>
                <p className="text-[13px] text-[#64748B]">{p.method} · TrxID: {p.trxId}</p>
              </div>
              {p.status === "pending" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPayments((prev) =>
                      prev.map((x) => (x.id === p.id ? { ...x, status: "verified" } : x))
                    );
                    showToast("ডেমো: পেমেন্ট যাচাই এখনো সংযুক্ত নয়।");
                  }}
                  className="bg-[#008A78] text-white font-bold text-[13px] min-h-[38px] px-4 rounded-[8px] cursor-pointer"
                >
                  Verify Payment
                </button>
              ) : (
                <span className="bg-[#F0FDF4] text-[#16A34A] font-bold text-[12px] px-3 py-1 rounded-[6px]">
                  Verified ✓
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "banner" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await fetch("/api/trending", {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  "x-admin-token": adminToken,
                },
                body: JSON.stringify(banner),
              });
              if (!res.ok) throw new Error("banner update failed");
              showToast("হোমপেজ ব্যানার আপডেট হয়েছে!");
            } catch {
              showToast("ব্যানার আপডেট করা যায়নি");
            }
          }}
          className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            value={banner.titleBn}
            onChange={(e) => setBanner({ ...banner, titleBn: e.target.value })}
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3"
          />
          <input
            type="text"
            value={banner.subtitleBn}
            onChange={(e) => setBanner({ ...banner, subtitleBn: e.target.value })}
            className="border border-[#E2E8F0] rounded-[10px] min-h-[44px] px-3"
          />
          <button
            type="submit"
            className="bg-[#008A78] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer md:col-span-2 justify-self-start"
          >
            Save Banner
          </button>
        </form>
      )}

      {(tab === "opportunities" || tab === "support" || tab === "logs") && (
        <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 text-[#64748B] text-[15px]">
          {tab === "opportunities" && "Jobs, Bank Jobs, Admissions & Scholarships manager এখনো সংযুক্ত নয়।"}
          {tab === "support" && "Support Tickets এখনো সংযুক্ত নয়। WhatsApp: 01926801880"}
          {tab === "logs" && "Roles, Activity Logs ও Backups এখনো সংযুক্ত নয়।"}
        </div>
      )}
    </div>
  );
}
