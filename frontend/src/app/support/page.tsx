"use client";

import { Headphones, Mail, MessageCircle, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function SupportPage() {
  const { openBooking } = useApp();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#E6F5F2] text-[#008A78] p-2.5 rounded-[10px]">
            <Headphones className="w-6 h-6" />
          </div>
          <span className="font-[var(--font-inter)] font-bold text-[#008A78] text-[12px] uppercase tracking-wider">
            CUSTOMER SUPPORT
          </span>
        </div>
        <h1 className="font-bold text-[#09283C] text-[30px] sm:text-[36px]">
          কাস্টমার সাপোর্ট ও যোগাযোগ
        </h1>
        <p className="text-[#64748B] text-[16px] max-w-2xl">
          চাকরি, ভর্তি বা যেকোনো ডিজিটাল সেবা সম্পর্কে জানতে সরাসরি আমাদের অফিসিয়াল WhatsApp নম্বরে যোগাযোগ করুন।
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col gap-3">
            <MessageCircle className="w-6 h-6 text-[#008A78]" />
            <h2 className="font-bold text-[#09283C] text-[18px]">অফিসিয়াল WhatsApp</h2>
            <p className="text-[#10283D] font-bold text-[18px]">01926801880</p>
            <a
              href="https://wa.me/8801926801880?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Digital%20Help%20360%20%E2%80%94%20%E0%A6%B8%E0%A6%BE%E0%A6%AA%E0%A7%8B%E0%A6%B0%E0%A7%8D%E0%A6%9F%20%E0%A6%A6%E0%A6%B0%E0%A6%95%E0%A6%BE%E0%A6%B0%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp-এ মেসেজ দিন</span>
            </a>
          </div>

          <div className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col gap-3">
            <Phone className="w-6 h-6 text-[#2563EB]" />
            <h2 className="font-bold text-[#09283C] text-[18px]">সরাসরি কল</h2>
            <p className="text-[#64748B] text-[14px]">সকাল ১০টা – রাত ৮টা</p>
            <a
              href="tel:+8801926801880"
              className="inline-flex items-center justify-center gap-2 bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px]"
            >
              01926801880
            </a>
          </div>

          <div className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col gap-3">
            <Mail className="w-6 h-6 text-[#7C3AED]" />
            <h2 className="font-bold text-[#09283C] text-[18px]">অনলাইন অনুরোধ</h2>
            <p className="text-[#64748B] text-[14px]">ফর্ম পূরণ করে সহায়তা নিন</p>
            <button
              type="button"
              onClick={() => openBooking("কাস্টমার সাপোর্ট অনুরোধ")}
              className="bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
            >
              আবেদন সহায়তা নিন
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
