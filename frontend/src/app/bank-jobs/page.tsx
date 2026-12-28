"use client";

import { CheckCircle2, FileCheck2, Landmark, ShieldCheck, UserPlus } from "lucide-react";
import { useApp } from "@/context/AppContext";

const BANK_ITEMS = [
  {
    icon: UserPlus,
    title: "ব্যাংক রিক্রুটমেন্ট পোর্টাল অ্যাকাউন্ট তৈরি",
    desc: "বাংলাদেশ ব্যাংক (erecruitment.bb.org.bd) ও সমন্বিত ব্যাংক পোর্টালে নির্ভুল CV ID ও অ্যাকাউন্ট তৈরি।",
  },
  {
    icon: ShieldCheck,
    title: "আবেদনকারীর প্রোফাইল সেটআপ",
    desc: "সঠিক মাপের ছবি, স্বাক্ষর, শিক্ষাগত তথ্য ও স্থায়ী ঠিকানা নির্ভুলভাবে সেটআপ।",
  },
  {
    icon: FileCheck2,
    title: "CV রিভিউ ও ফরম্যাটিং",
    desc: "সরকারি ও বেসরকারি ব্যাংকের উপযোগী করে আপনার CV যাচাই ও আধুনিক ফরম্যাটিং।",
  },
  {
    icon: CheckCircle2,
    title: "ম্যানেজড ব্যাংক আবেদন সহায়তা",
    desc: "পছন্দসই ব্যাংকে আবেদন, ফি প্রদান ও অ্যাডমিট কার্ড সংগ্রহ পর্যন্ত সম্পূর্ণ সহায়তা।",
  },
];

export default function BankJobsPage() {
  const { openBooking } = useApp();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#EFF6FF] text-[#2563EB] p-2.5 rounded-[10px]">
            <Landmark className="w-6 h-6" />
          </div>
          <span className="font-[var(--font-inter)] font-bold text-[#2563EB] text-[12px] uppercase tracking-wider">
            BANK JOB SERVICES
          </span>
        </div>
        <h1 className="font-bold text-[#09283C] text-[30px] sm:text-[36px]">
          ব্যাংক চাকরি ও নিয়োগ পোর্টাল সহায়তা
        </h1>
        <p className="text-[#64748B] text-[16px] max-w-2xl leading-relaxed">
          ব্যাংক চাকরির পোর্টালে অ্যাকাউন্ট খোলা থেকে শুরু করে নির্ভুল আবেদন এবং CV রিভিউ—সবকিছুতে আমাদের অভিজ্ঞ টিমের সহায়তা নিন।
        </p>
        <div>
          <button
            type="button"
            onClick={() => openBooking("ব্যাংক চাকরি আবেদন সহায়তা")}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer"
          >
            আবেদন সহায়তা নিন
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {BANK_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 flex flex-col gap-3 shadow-xs"
            >
              <div className="bg-[#EFF6FF] text-[#2563EB] size-11 rounded-[10px] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-[#09283C] text-[19px]">{item.title}</h2>
              <p className="text-[#64748B] text-[15px] leading-relaxed">{item.desc}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openBooking(item.title)}
                  className="bg-[#F5F8FA] border border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                >
                  আবেদন সহায়তা নিন
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
