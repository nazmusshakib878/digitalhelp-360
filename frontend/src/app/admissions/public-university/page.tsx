"use client";

import Image from "next/image";

import { Building2, CheckCircle2, Compass, Landmark } from "lucide-react";
import { useApp } from "@/context/AppContext";

const PUBLIC_UNITS = [
  {
    icon: Landmark,
    title: "গুচ্ছ (GST) বিশ্ববিদ্যালয় ভর্তি",
    points: ["২৪টি সাধারণ ও বিজ্ঞান প্রযুক্তি", "ইউনিটভিত্তিক আবেদন", "সাবজেক্ট চয়েস ও মাইগ্রেশন"],
  },
  {
    icon: Building2,
    title: "ঢাকা, রাজশাহী ও চট্টগ্রাম",
    points: ["একক বিশ্ববিদ্যালয় আবেদন", "অ্যাডমিট কার্ড ডাউনলোড", "মেরিট ও সিট প্ল্যান তথ্য"],
  },
  {
    icon: Compass,
    title: "প্রকৌশল ও কৃষি গুচ্ছ",
    points: ["ইঞ্জিনিয়ারিং ও কৃষি আবেদন", "ছবি ও ডকুমেন্ট ভেরিফিকেশন", "রেজাল্ট ও ভর্তি গাইডলাইন"],
  },
];

export default function PublicUniversityPage() {
  const { openBooking } = useApp();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Hero */}
      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="inline-flex items-center gap-2 self-start bg-[#EFF6FF] text-[#2563EB] font-bold text-[12px] px-3 py-1.5 rounded-[8px] uppercase tracking-wider">
            <Building2 className="w-4 h-4" />
            PUBLIC UNIVERSITY ADMISSION
          </span>
          <h1 className="font-bold text-[#09283C] dark:text-white text-[32px] sm:text-[40px] leading-[1.25]">
            পাবলিক বিশ্ববিদ্যালয় ভর্তি সহায়তা
          </h1>
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px]">
            গুচ্ছ (GST) ও সকল পাবলিক বিশ্ববিদ্যালয়ের ইউনিটভিত্তিক নির্ভুল আবেদন সহায়তা।
          </p>
          <div>
            <button
              type="button"
              onClick={() => openBooking("পাবলিক বিশ্ববিদ্যালয় ভর্তি সহায়তা")}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer transition-colors"
            >
              আবেদন সহায়তা নিন
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 relative w-full h-[220px]">
          <Image src="/assets/admission-banner.jpg" alt="পাবলিক বিশ্ববিদ্যালয় ভর্তি" fill sizes="(max-width: 1024px) 100vw, 440px" className="object-cover rounded-[14px] border border-[#E2E8F0] dark:border-[#1E3A50]" />
        </div>
      </section>

      {/* 3 Separate University Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PUBLIC_UNITS.map((unit) => {
          const Icon = unit.icon;
          return (
            <section
              key={unit.title}
              className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="flex flex-col gap-3">
                <div className="bg-[#EFF6FF] text-[#2563EB] size-11 rounded-[10px] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-[#09283C] dark:text-white text-[20px]">
                  {unit.title}
                </h2>
                <ul className="flex flex-col gap-2 pt-1">
                  {unit.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-center gap-2 text-[15px] text-[#475569] dark:text-[#CBD5E1]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => openBooking(unit.title)}
                className="bg-[#F5F8FA] border border-[#E2E8F0] hover:bg-[#EFF6FF] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
              >
                আবেদন সহায়তা নিন
              </button>
            </section>
          );
        })}
      </div>
      <p className="bg-[#FFFBEB] dark:bg-[#2A1E05] border border-[#FDE68A] dark:border-[#7C5A10] text-[#92400E] dark:text-[#FCD34D] text-[14px] leading-relaxed rounded-[10px] px-4 py-3">
        খরচ ও সময়: নির্দিষ্ট দাম এখানে দেওয়া নেই — WhatsApp-এ (01926801880) জেনে নিন।
        আবেদনের শেষ তারিখ, যোগ্যতা ও শর্ত অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।
        সাধারণত SSC/HSC-এর রোল, রেজিস্ট্রেশন ও ফলাফলের তথ্য, ছবি ও স্বাক্ষর লাগতে পারে।
      </p>
    </div>
  );
}
