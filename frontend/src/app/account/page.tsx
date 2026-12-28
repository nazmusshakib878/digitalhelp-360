"use client";

import Link from "next/link";
import { BookmarkCheck, User } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function AccountPage() {
  const { savedJobIds, setLoginOpen } = useApp();

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#E6F5F2] text-[#008A78] p-3 rounded-[12px]">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-[#09283C] text-[24px]">আমার অ্যাকাউন্ট</h1>
            <p className="text-[#64748B] text-[14px]">
              প্রোফাইল ও সংরক্ষিত সুযোগ পরিচালনা করুন
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setLoginOpen(true)}
          className="bg-[#008A78] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer"
        >
          লগইন করুন
        </button>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <BookmarkCheck className="w-5 h-5 text-[#008A78]" />
          <h2 className="font-bold text-[#09283C] text-[18px]">
            সংরক্ষিত চাকরি ({savedJobIds.length})
          </h2>
        </div>
        {savedJobIds.length === 0 ? (
          <p className="text-[#64748B] text-[15px]">
            এখনো কোনো চাকরি সংরক্ষণ করা হয়নি।{" "}
            <Link href="/jobs" className="text-[#008A78] font-bold hover:underline">
              চাকরি খুঁজুন
            </Link>{" "}
            পাতা থেকে সংরক্ষণ করতে পারেন।
          </p>
        ) : (
          <p className="text-[#10283D] text-[15px]">
            আপনি {savedJobIds.length}টি সুযোগ সংরক্ষণ করেছেন।
          </p>
        )}
      </div>
    </div>
  );
}
