"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function SiteFooter() {
  const { lang } = useApp();

  return (
    <footer className="w-full bg-[#09283C] text-white mt-auto">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-8">
        <div className="max-w-md flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#008A78] flex items-center justify-center p-1.5 rounded-[8px]">
              <img
                src="/assets/brand-icon.svg"
                alt="Digital Help 360"
                className="w-5 h-5"
              />
            </div>
            <span className="font-[var(--font-inter)] font-bold text-[18px]">
              Digital Help 360
            </span>
          </div>
          <p className="text-[#CBD5E1] text-[14px] leading-relaxed">
            {lang === "bn"
              ? "Digital Help 360 একটি স্বাধীন ডিজিটাল সহায়তা সংস্থা। এটি সরকারি নিয়োগ কর্তৃপক্ষ, শিক্ষাপ্রতিষ্ঠান বা নিয়োগকর্তা নয়।"
              : "Digital Help 360 is an independent digital assistance service. It is not a government hiring authority or educational institution."}
          </p>
        </div>

        <div className="flex flex-wrap gap-8">
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-[14px] text-white">
              {lang === "bn" ? "দ্রুত লিংক" : "Quick Links"}
            </h3>
            <Link href="/services" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "সকল সেবা" : "All Services"}
            </Link>
            <Link href="/jobs" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "চাকরি খুঁজুন" : "Find Jobs"}
            </Link>
            <Link href="/bank-jobs" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "ব্যাংক চাকরি" : "Bank Jobs"}
            </Link>
            <Link href="/support" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "কাস্টমার সাপোর্ট" : "Customer Support"}
            </Link>
            <Link href="/admin" className="text-[#20C8AB] hover:text-white font-bold text-[14px]">
              {lang === "bn" ? "অ্যাডমিন প্যানেল" : "Admin Panel"}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-bold text-[14px] text-white">
              {lang === "bn" ? "সরাসরি যোগাযোগ" : "Direct Contact"}
            </h3>
            <p className="text-[#CBD5E1] text-[14px]">
              WhatsApp: <span className="font-bold text-white">01926801880</span>
            </p>
            <a
              href="https://wa.me/8801926801880"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === "bn" ? "WhatsApp-এ যোগাযোগ" : "Chat on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
