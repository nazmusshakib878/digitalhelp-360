"use client";

import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function SiteFooter() {
  const { lang } = useApp();

  return (
    <footer className="w-full bg-[#09283C] text-white mt-auto">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-8">
        <div className="max-w-md flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/logo-icon.svg"
              alt="Digital Help 360 logo"
              width={40}
              height={40}
              className="w-10 h-10 rounded-[9px] shrink-0"
            />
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
              {lang === "bn" ? "চাকরির সার্কুলার" : "Job Circular"}
            </Link>
            <Link href="/bank-jobs" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "ব্যাংক চাকরি" : "Bank Jobs"}
            </Link>
            <Link href="/support" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "কাস্টমার সাপোর্ট" : "Customer Support"}
            </Link>
            <Link href="/privacy" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "গোপনীয়তা নীতি" : "Privacy Policy"}
            </Link>
            <Link href="/terms" className="text-[#CBD5E1] hover:text-white text-[14px]">
              {lang === "bn" ? "সেবার শর্তাবলি" : "Terms of Service"}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="font-bold text-[14px] text-white">
              {lang === "bn" ? "সরাসরি যোগাযোগ" : "Direct Contact"}
            </h3>
            <p className="text-[#CBD5E1] text-[14px]">
              {lang === "bn" ? "কল / WhatsApp: " : "Call / WhatsApp: "}
              <a href="tel:+8801926801880" className="font-bold text-white hover:underline">
                01926801880
              </a>
            </p>
            <a
              href="https://wa.me/8801926801880?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Digital%20Help%20360%20%E2%80%94%20%E0%A6%8F%E0%A6%95%E0%A6%9F%E0%A6%BF%20%E0%A6%B8%E0%A7%87%E0%A6%AC%E0%A6%BE%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === "bn" ? "WhatsApp-এ যোগাযোগ" : "Chat on WhatsApp"}</span>
            </a>
            <a
              href="tel:+8801926801880"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>{lang === "bn" ? "সরাসরি কল করুন" : "Call Now"}</span>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#CBD5E1]">
          <span>
            © {new Date().getFullYear()} Digital Help 360.{" "}
            {lang === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </span>
          <span className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              {lang === "bn" ? "গোপনীয়তা নীতি" : "Privacy"}
            </Link>
            <Link href="/terms" className="hover:text-white">
              {lang === "bn" ? "শর্তাবলি" : "Terms"}
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
