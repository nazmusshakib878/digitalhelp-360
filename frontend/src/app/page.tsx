"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  MessageCircle,
  Presentation,
  Server,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SERVICES, ServiceAccent } from "@/data/services";
import { HighlightCards } from "@/components/HighlightCards";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "career-job": Briefcase,
  "bank-job": Landmark,
  "xi-hsc": BookOpen,
  "public-private-uni": Building2,
  "scholarship-abroad": Award,
  "academic-research": Compass,
  "thesis-data": FileSpreadsheet,
  "assignment-ppt": Presentation,
  "web-portfolio": Globe,
  "domain-hosting": Server,
  "general-digital": Layers,
};

/** One short main-point line per card — headline + main point only. */
const SHORT_LINE: Record<string, { bn: string; en: string }> = {
  "career-job": { bn: "চাকরির আবেদন সহায়তা", en: "Job application help" },
  "bank-job": { bn: "ব্যাংক পোর্টাল ও আবেদন", en: "Bank portal and applications" },
  "xi-hsc": { bn: "কলেজ চয়েস ও নিশ্চায়ন", en: "College choice and confirmation" },
  "public-private-uni": {
    bn: "বিশ্ববিদ্যালয় ভর্তি আবেদন",
    en: "University admission applications",
  },
  "scholarship-abroad": { bn: "বৃত্তি ও SOP সহায়তা", en: "Scholarship and SOP help" },
  "academic-research": { bn: "রিসার্চ প্রপোজাল গাইডলাইন", en: "Research proposal guidance" },
  "thesis-data": { bn: "থিসিস ফরম্যাট ও ডেটা অ্যানালাইসিস", en: "Thesis formatting and data analysis" },
  "assignment-ppt": { bn: "অ্যাসাইনমেন্ট ও প্রেজেন্টেশন", en: "Assignments and presentations" },
  "web-portfolio": { bn: "ওয়েবসাইট ও পোর্টফোলিও তৈরি", en: "Websites and portfolios" },
  "domain-hosting": { bn: "ডোমেইন, হোস্টিং ও SSL", en: "Domain, hosting and SSL" },
  "general-digital": { bn: "ফর্ম, PDF ও ডকুমেন্ট সহায়তা", en: "Forms, PDF and document help" },
};

/** Highlighted above + combined card — not repeated in the grid below. */
const HIDDEN_FROM_GRID = new Set([
  "cv-resume",
  "bdjobs-account",
  "linkedin-profile",
  "nu-admission",
  "bdjobs-linkedin",
]);

const ACCENT_STYLES: Record<
  ServiceAccent,
  { badgeBg: string; iconColor: string; borderHover: string }
> = {
  teal: {
    badgeBg: "bg-[#E6F5F2] dark:bg-[#0D3B36]",
    iconColor: "text-[#008A78] dark:text-[#20C8AB]",
    borderHover: "hover:border-[#008A78] dark:hover:border-[#20C8AB]",
  },
  blue: {
    badgeBg: "bg-[#EFF6FF] dark:bg-[#172554]",
    iconColor: "text-[#2563EB] dark:text-[#60A5FA]",
    borderHover: "hover:border-[#2563EB] dark:hover:border-[#60A5FA]",
  },
  purple: {
    badgeBg: "bg-[#F5F3FF] dark:bg-[#2E1065]",
    iconColor: "text-[#7C3AED] dark:text-[#A78BFA]",
    borderHover: "hover:border-[#7C3AED] dark:hover:border-[#A78BFA]",
  },
  amber: {
    badgeBg: "bg-[#FFFBEB] dark:bg-[#451A03]",
    iconColor: "text-[#D97706] dark:text-[#FBBF24]",
    borderHover: "hover:border-[#D97706] dark:hover:border-[#FBBF24]",
  },
  navy: {
    badgeBg: "bg-[#F1F5F9] dark:bg-[#1E293B]",
    iconColor: "text-[#09283C] dark:text-[#E2E8F0]",
    borderHover: "hover:border-[#09283C] dark:hover:border-[#94A3B8]",
  },
};

export default function HomePage() {
  const { lang } = useApp();
  const bn = lang === "bn";
  const otherServices = SERVICES.filter((s) => !HIDDEN_FROM_GRID.has(s.id));

  return (
    <div className="w-full">
      {/* Hero: headline + one line + two actions */}
      <section className="bg-white dark:bg-[#0F2131] border-b border-[#E2E8F0] dark:border-[#1E3A50] transition-colors">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="max-w-2xl flex flex-col gap-4">
            <h1 className="font-bold text-[#09283C] dark:text-white text-[32px] sm:text-[44px] leading-[1.25]">
              {bn ? "চাকরি, ভর্তি ও ডিজিটাল সেবা" : "Jobs, Admissions & Digital Services"}
            </h1>
            <p className="text-[#475569] dark:text-[#CBD5E1] text-[17px]">
              {bn
                ? "সহজ ও নির্ভুল অনলাইন আবেদন সহায়তা।"
                : "Simple, accurate online application help."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/order"
                className="inline-flex items-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[48px] px-7 rounded-[10px] transition-colors"
              >
                {bn ? "অর্ডার করুন" : "Order a Service"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://wa.me/8801926801880?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Digital%20Help%20360%20%E2%80%94%20%E0%A6%8F%E0%A6%95%E0%A6%9F%E0%A6%BF%20%E0%A6%B8%E0%A7%87%E0%A6%AC%E0%A6%BE%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#162C40] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[48px] px-6 rounded-[10px] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
                WhatsApp: 01926801880
              </a>
            </div>
          </div>

          {/* National University: headline + one line + order */}
          <div className="w-full lg:w-[400px] bg-gradient-to-br from-[#09283C] to-[#005B4F] text-white rounded-[18px] p-6 flex flex-col gap-3 shrink-0 shadow-md">
            <div className="flex items-center gap-3">
              <span className="bg-white/15 size-11 rounded-[10px] flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6" />
              </span>
              <h2 className="font-bold text-[21px] leading-[1.3]">
                {bn ? "জাতীয় বিশ্ববিদ্যালয় ভর্তি" : "National University Admission"}
              </h2>
            </div>
            <p className="text-[#CBD5E1] text-[15px]">
              {bn ? "আবেদন ও কলেজ চয়েস সহায়তা।" : "Application and college choice help."}
            </p>
            <Link
              href="/order?service=nu-admission"
              className="inline-flex items-center justify-center bg-[#20C8AB] hover:bg-[#19B297] text-[#09283C] font-bold text-[15px] min-h-[46px] px-4 rounded-[10px] transition-colors"
            >
              {bn ? "অর্ডার করুন" : "Order now"}
            </Link>
          </div>
        </div>
      </section>

      {/* Highlighted 4 services */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-12">
        <h2 className="font-bold text-[#09283C] dark:text-white text-[22px] leading-snug sm:text-[32px] mb-4 sm:mb-6 break-words">
          {bn ? "সবচেয়ে বেশি চাওয়া ৪টি সেবা" : "Our 4 Most Wanted Services"}
        </h2>
        <HighlightCards variant="home" />
      </section>

      {/* Other services: headline + one line + one button */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <h2 className="font-bold text-[#09283C] dark:text-white text-[26px] sm:text-[32px]">
            {bn ? "আরও সেবা" : "More Services"}
          </h2>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-[#008A78] dark:text-[#20C8AB] font-bold text-[15px] hover:underline"
          >
            {bn ? "সব সেবা দেখুন" : "View all services"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {otherServices.map((service) => {
            const Icon = ICON_MAP[service.id] || Layers;
            const style = ACCENT_STYLES[service.accent];
            const line = SHORT_LINE[service.id];
            return (
              <article
                key={service.id}
                className={`bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] ${style.borderHover} rounded-[14px] p-5 flex flex-col gap-3 shadow-xs transition-all hover:shadow-md`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`${style.badgeBg} ${style.iconColor} size-11 rounded-[10px] flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[#09283C] dark:text-white text-[16px] leading-[1.35]">
                    {bn ? service.titleBn : service.titleEn}
                  </h3>
                </div>
                {line && (
                  <p className="text-[#475569] dark:text-[#CBD5E1] text-[14px] flex-1">
                    {bn ? line.bn : line.en}
                  </p>
                )}
                <Link
                  href={
                    service.actionType === "link"
                      ? service.href
                      : `/order?service=${service.id}`
                  }
                  className="inline-flex items-center justify-center bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] transition-colors w-full"
                >
                  {service.actionType === "link"
                    ? bn
                      ? "সেবাটি দেখুন"
                      : "Open Service"
                    : bn
                      ? "অর্ডার করুন"
                      : "Order now"}
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
