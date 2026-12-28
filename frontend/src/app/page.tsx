"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  MessageCircle,
  Phone,
  Presentation,
  Server,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SERVICES, ServiceAccent } from "@/data/services";
import { HighlightCards } from "@/components/HighlightCards";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "career-job": Briefcase,
  "bank-job": Landmark,
  "cv-resume": FileCheck2,
  "bdjobs-account": UserCheck,
  "linkedin-profile": UserCheck,
  "bdjobs-linkedin": UserCheck,
  "xi-hsc": BookOpen,
  "nu-admission": GraduationCap,
  "public-private-uni": Building2,
  "scholarship-abroad": Award,
  "academic-research": Compass,
  "thesis-data": FileSpreadsheet,
  "assignment-ppt": Presentation,
  "web-portfolio": Globe,
  "domain-hosting": Server,
  "general-digital": Layers,
};

const ACCENT_STYLES: Record<
  ServiceAccent,
  { badgeBg: string; iconColor: string; topBar: string; borderHover: string }
> = {
  teal: {
    badgeBg: "bg-[#E6F5F2] dark:bg-[#0D3B36]",
    iconColor: "text-[#008A78] dark:text-[#20C8AB]",
    topBar: "bg-[#008A78]",
    borderHover: "hover:border-[#008A78] dark:hover:border-[#20C8AB]",
  },
  blue: {
    badgeBg: "bg-[#EFF6FF] dark:bg-[#172554]",
    iconColor: "text-[#2563EB] dark:text-[#60A5FA]",
    topBar: "bg-[#2563EB]",
    borderHover: "hover:border-[#2563EB] dark:hover:border-[#60A5FA]",
  },
  purple: {
    badgeBg: "bg-[#F5F3FF] dark:bg-[#2E1065]",
    iconColor: "text-[#7C3AED] dark:text-[#A78BFA]",
    topBar: "bg-[#7C3AED]",
    borderHover: "hover:border-[#7C3AED] dark:hover:border-[#A78BFA]",
  },
  amber: {
    badgeBg: "bg-[#FFFBEB] dark:bg-[#451A03]",
    iconColor: "text-[#D97706] dark:text-[#FBBF24]",
    topBar: "bg-[#D97706]",
    borderHover: "hover:border-[#D97706] dark:hover:border-[#FBBF24]",
  },
  navy: {
    badgeBg: "bg-[#F1F5F9] dark:bg-[#1E293B]",
    iconColor: "text-[#09283C] dark:text-[#E2E8F0]",
    topBar: "bg-[#09283C] dark:bg-[#64748B]",
    borderHover: "hover:border-[#09283C] dark:hover:border-[#94A3B8]",
  },
};

export default function HomePage() {
  const { lang } = useApp();

  return (
    <div className="w-full">
      {/* Clean Service-First Hero */}
      <section className="bg-white dark:bg-[#0F2131] border-b border-[#E2E8F0] dark:border-[#1E3A50] transition-colors">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB] font-bold text-[13px] px-3.5 py-1.5 rounded-[8px]">
              <Sparkles className="w-4 h-4" />
              {lang === "bn"
                ? "বাংলাদেশের বিশ্বস্ত ডিজিটাল সেবা কেন্দ্র"
                : "Trusted Digital Service Partner in Bangladesh"}
            </span>
            <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[40px] leading-[1.25]">
              {lang === "bn"
                ? "চাকরি, ভর্তি ও ডিজিটাল সেবা"
                : "Jobs, Admissions & Digital Services"}
            </h1>
            <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] leading-[1.5]">
              {lang === "bn"
                ? "সহজ, দ্রুত ও নির্ভুল অনলাইন আবেদন সহায়তা।"
                : "Simple, fast, and accurate online application assistance."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] shadow-xs transition-colors"
              >
                <span>{lang === "bn" ? "চাকরি খুঁজুন" : "Find Jobs"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center gap-2 bg-[#09283C] dark:bg-[#1E3A50] hover:bg-[#10283D] dark:hover:bg-[#284B66] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] shadow-xs transition-colors"
              >
                <span>{lang === "bn" ? "অর্ডার করুন" : "Order a Service"}</span>
              </Link>
              <a
                href="tel:+8801926801880"
                className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#162C40] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>
                  {lang === "bn" ? "কল করুন: " : "Call: "}01926801880
                </span>
              </a>
              <a
                href="https://wa.me/8801926801880"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#162C40] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                <span>{lang === "bn" ? "WhatsApp-এ মেসেজ" : "WhatsApp Us"}</span>
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-5 pt-3 text-[13px] font-medium text-[#475569] dark:text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                {lang === "bn" ? "নির্ভুল আবেদন প্রক্রিয়া" : "Accurate Applications"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                {lang === "bn" ? "তথ্যের সম্পূর্ণ নিরাপত্তা" : "Data Privacy"}
              </span>
            </div>
          </div>

          {/* Trending / Featured Advertisement Banner */}
          <div className="w-full lg:w-[440px] bg-gradient-to-br from-[#09283C] to-[#005B4F] text-white rounded-[18px] p-6 flex flex-col justify-between gap-4 shrink-0 shadow-md border border-[#1E3A50]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#20C8AB]/20 text-[#20C8AB] border border-[#20C8AB]/40 font-bold text-[12px] px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                {lang === "bn" ? "সেবা হাইলাইট" : "SERVICE HIGHLIGHT"}
              </span>
              <span className="text-[12px] font-bold text-[#FBBF24]">
                {lang === "bn" ? "অফিসিয়াল নোটিশ অনুযায়ী" : "Per official notice"}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="font-bold text-[22px] leading-[1.3]">
                {lang === "bn"
                  ? "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি"
                  : "NU Honours Admission"}
              </h2>
              <p className="text-[#CBD5E1] text-[14px]">
                {lang === "bn"
                  ? "কলেজ চয়েস, আবেদন ফর্ম ও রিলিজ স্লিপে সহায়তা। সময়সূচি ও যোগ্যতা অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।"
                  : "Help with college choice, application forms and release slips. Check schedule and eligibility against the official notice."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/order?service=nu-admission"
                className="flex-1 inline-flex items-center justify-center bg-[#20C8AB] hover:bg-[#19B297] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors"
              >
                {lang === "bn" ? "অর্ডার করুন" : "Order now"}
              </Link>
              <Link
                href="/admissions/national-university"
                className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors"
              >
                <span>{lang === "bn" ? "বিস্তারিত" : "Details"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlighted services: CV, Bdjobs, LinkedIn, National University */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 sm:pt-12">
        <div className="flex flex-col gap-1.5 mb-6">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#D97706] dark:text-[#FBBF24] text-[12px] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            {lang === "bn" ? "বিশেষ সেবা" : "FEATURED SERVICES"}
          </span>
          <h2 className="font-bold text-[#09283C] dark:text-white text-[26px] sm:text-[32px]">
            {lang === "bn"
              ? "সবচেয়ে বেশি চাওয়া ৪টি সেবা"
              : "Our 4 Most Wanted Services"}
          </h2>
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px]">
            {lang === "bn"
              ? "CV তৈরি, Bdjobs ও LinkedIn প্রোফাইল আপডেট এবং জাতীয় বিশ্ববিদ্যালয় ভর্তি — তথ্য ও ডকুমেন্টসহ সরাসরি অর্ডার করুন।"
              : "CV making, Bdjobs and LinkedIn profile updates, and National University admission — order directly with your information and documents."}
          </p>
        </div>
        <HighlightCards variant="home" />
      </section>

      {/* All Service Categories */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="font-[var(--font-inter)] font-bold text-[#008A78] dark:text-[#20C8AB] text-[12px] uppercase tracking-wider">
              OUR SERVICES
            </span>
            <h2 className="font-bold text-[#09283C] dark:text-white text-[26px] sm:text-[32px] mt-1">
              {lang === "bn" ? "আমাদের সকল সেবাসমূহ" : "All Digital Services"}
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-[#008A78] dark:text-[#20C8AB] font-bold text-[15px] hover:underline"
          >
            <span>{lang === "bn" ? "সব সেবা একসাথে দেখুন" : "View all services"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {SERVICES.map((service) => {
            const Icon = ICON_MAP[service.id] || Layers;
            const style = ACCENT_STYLES[service.accent];
            return (
              <article
                key={service.id}
                className={`bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] ${style.borderHover} rounded-[14px] overflow-hidden flex flex-col justify-between shadow-xs transition-all hover:shadow-md`}
              >
                <div className={`h-1 w-full ${style.topBar}`} />
                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div
                      className={`${style.badgeBg} ${style.iconColor} size-11 rounded-[10px] flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-[#09283C] dark:text-white text-[16px] leading-[1.35]">
                      {lang === "bn" ? service.titleBn : service.titleEn}
                    </h3>
                  </div>

                  <p className="text-[#475569] dark:text-[#CBD5E1] text-[14px] leading-relaxed">
                    {lang === "bn" ? service.descBn : service.descEn}
                  </p>

                  <div className="flex flex-col gap-2">
                    <Link
                      href={`/services/${service.id}`}
                      className="inline-flex items-center justify-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] transition-colors w-full"
                    >
                      <span>{lang === "bn" ? "বিস্তারিত" : "Details"}</span>
                      <ArrowRight className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                    </Link>
                    {service.actionType === "link" ? (
                      <Link
                        href={service.href}
                        className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] transition-colors w-full"
                      >
                        <span>{lang === "bn" ? "সেবাটি দেখুন" : "Open Service"}</span>
                      </Link>
                    ) : (
                      <Link
                        href={`/order?service=${service.id}`}
                        className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[13px] min-h-[44px] px-4 rounded-[10px] transition-colors w-full"
                      >
                        <span>{lang === "bn" ? "অর্ডার করুন" : "Order now"}</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
