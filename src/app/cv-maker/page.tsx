"use client";

import { CheckCircle2, FileCheck2, FileText, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";

const CV_TYPES = [
  {
    title: "কর্পোরেট ও প্রাইভেট জব CV",
    points: ["আধুনিক ATS-ফ্রেন্ডলি ডিজাইন", "স্কিল ও অভিজ্ঞতা হাইলাইট", "১–২ পৃষ্ঠার পরিচ্ছন্ন ফরম্যাট"],
  },
  {
    title: "ব্যাংক ও সরকারি জব CV",
    points: ["ব্যাংক পোর্টাল উপযোগী তথ্য", "শিক্ষাগত যোগ্যতা ও টেবিল ফরম্যাট", "ছবি ও স্বাক্ষর সাইজিং"],
  },
  {
    title: "একাডেমিক ও স্কলারশিপ CV",
    points: ["গবেষণা ও থিসিস হাইলাইট", "SOP ও কভার লেটার সহায়তা", "আন্তর্জাতিক মানের ফরম্যাট"],
  },
];

export default function CvMakerPage() {
  const { openBooking } = useApp();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="inline-flex items-center gap-2 self-start bg-[#F5F3FF] text-[#7C3AED] font-bold text-[12px] px-3 py-1.5 rounded-[8px] uppercase tracking-wider">
            <FileCheck2 className="w-4 h-4" />
            PROFESSIONAL CV & RESUME
          </span>
          <h1 className="font-bold text-[#09283C] text-[32px] sm:text-[40px] leading-[1.25]">
            প্রফেশনাল CV তৈরি করুন
          </h1>
          <p className="text-[#64748B] text-[16px]">
            চাকরি, ব্যাংক জব বা বিদেশে উচ্চশিক্ষার জন্য আধুনিক ও নির্ভুল CV ও কভার লেটার তৈরি করে নিন।
          </p>
          <div>
            <button
              type="button"
              onClick={() => openBooking("প্রফেশনাল CV তৈরি সহায়তা")}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer transition-colors"
            >
              আবেদন সহায়তা নিন
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 bg-[#F5F8FA] border border-[#E2E8F0] rounded-[14px] p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#7C3AED] font-bold text-[14px]">
            <Sparkles className="w-4 h-4" />
            <span>কেন আমাদের থেকে CV তৈরি করবেন?</span>
          </div>
          <div className="flex flex-col gap-2 text-[14px] text-[#10283D] font-medium">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#7C3AED]" />
              PDF ও Word (Editable) ফরম্যাটে ডেলিভারি
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#008A78]" />
              বানান ও গ্রামার যাচাই করা
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CV_TYPES.map((cv) => (
          <section
            key={cv.title}
            className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="flex flex-col gap-3">
              <h2 className="font-bold text-[#09283C] text-[20px]">{cv.title}</h2>
              <ul className="flex flex-col gap-2">
                {cv.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-[15px] text-[#64748B]">
                    <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => openBooking(cv.title)}
              className="bg-[#F5F8FA] border border-[#E2E8F0] hover:bg-[#F5F3FF] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
            >
              আবেদন সহায়তা নিন
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}
