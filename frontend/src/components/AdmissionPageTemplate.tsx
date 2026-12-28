"use client";

import Image from "next/image";
import { CheckCircle2, ClipboardList, GraduationCap, HelpCircle, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

type Props = {
  badge: string;
  title: string;
  subtitle: string;
  accentColor?: "teal" | "blue" | "purple" | "amber";
  features: { title: string; desc: string }[];
  documents?: string[];
  steps?: string[];
  checklist?: string[];
  faqs?: { q: string; a: string }[];
};

const ACCENTS = {
  teal: { bg: "bg-[#E6F5F2] dark:bg-[#0D3B36]", text: "text-[#007364] dark:text-[#20C8AB]", btn: "bg-[#008A78] hover:bg-[#007364]" },
  blue: { bg: "bg-[#EFF6FF] dark:bg-[#172554]", text: "text-[#1D4ED8] dark:text-[#60A5FA]", btn: "bg-[#2563EB] hover:bg-[#1D4ED8]" },
  purple: { bg: "bg-[#F5F3FF] dark:bg-[#2E1065]", text: "text-[#6D28D9] dark:text-[#A78BFA]", btn: "bg-[#7C3AED] hover:bg-[#6D28D9]" },
  amber: { bg: "bg-[#FFFBEB] dark:bg-[#451A03]", text: "text-[#B45309] dark:text-[#FBBF24]", btn: "bg-[#D97706] hover:bg-[#B45309]" },
};

const DEFAULT_DOCUMENTS = [
  "SSC ও HSC (প্রযোজ্য ক্ষেত্রে) পরীক্ষার রোল, রেজিস্ট্রেশন ও ফলাফলের তথ্য",
  "সাম্প্রতিক ছবি ও স্বাক্ষরের স্ক্যান কপি",
  "পছন্দের প্রতিষ্ঠান/বিষয়ের তালিকা",
  "চলমান মোবাইল নম্বর ও ইমেইল ঠিকানা",
];

const DEFAULT_STEPS = [
  "অফিসিয়াল নোটিশ অনুযায়ী যোগ্যতা ও সময়সূচি যাচাই করা",
  "প্রয়োজনীয় তথ্য ও কাগজপত্র গুছিয়ে নেওয়া",
  "অনলাইন ফর্ম নির্ভুলভাবে পূরণ ও চয়েস সাজানো",
  "আবেদনের কপি সংরক্ষণ ও পরবর্তী ধাপ সম্পর্কে জানা",
];

const DEFAULT_CHECKLIST = [
  "নাম, জন্মতারিখ ও ফলাফলের তথ্য সনদ অনুযায়ী মিলিয়ে নিন",
  "যোগ্যতা ও শেষ তারিখ অফিসিয়াল নোটিশে যাচাই করুন",
  "ছবি ও স্বাক্ষর নির্দিষ্ট মাপে প্রস্তুত রাখুন",
  "চলমান মোবাইল নম্বর ব্যবহার করুন",
  "পাসওয়ার্ড কারো সঙ্গে শেয়ার করবেন না",
];

export function AdmissionPageTemplate({
  badge,
  title,
  subtitle,
  accentColor = "teal",
  features,
  documents = DEFAULT_DOCUMENTS,
  steps = DEFAULT_STEPS,
  checklist = DEFAULT_CHECKLIST,
  faqs = [],
}: Props) {
  const { openBooking } = useApp();
  const style = ACCENTS[accentColor];

  const allFaqs = [
    ...faqs,
    {
      q: "খরচ ও আবেদনের শেষ তারিখ কত?",
      a: "নির্দিষ্ট দাম এখানে দেওয়া নেই — WhatsApp-এ (01926801880) জেনে নিন। আবেদনের শেষ তারিখ ও শর্ত অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।",
    },
    {
      q: "ভর্তি কি নিশ্চিত?",
      a: "না। ভর্তি নির্ভর করে সংশ্লিষ্ট প্রতিষ্ঠানের মেধাতালিকা, আসন ও নিয়মের ওপর। Digital Help 360 একটি স্বাধীন সহায়তা সেবা; আমরা আবেদন প্রক্রিয়ায় সহায়তা করি মাত্র।",
    },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className={`${style.bg} ${style.text} p-2.5 rounded-[10px]`}>
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className={`font-[var(--font-inter)] font-bold ${style.text} text-[12px] uppercase tracking-wider`}>
              {badge}
            </span>
          </div>
          <h1 className="font-bold text-[#09283C] dark:text-white text-[32px] sm:text-[40px] leading-[1.25]">
            {title}
          </h1>
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] max-w-xl leading-relaxed">
            {subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => openBooking(`${title} — আবেদন সহায়তা`)}
              className={`${style.btn} text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer transition-colors`}
            >
              আবেদন সহায়তা নিন
            </button>
            <a
              href={`https://wa.me/8801926801880?text=${encodeURIComponent(`আসসালামু আলাইকুম, Digital Help 360 — “${title}” সম্পর্কে জানতে চাই।`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#007364] dark:text-[#20C8AB]" />
              WhatsApp: 01926801880
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative w-full h-[220px] sm:h-[250px]">
          <Image
            src="/assets/admission-banner.jpg"
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 440px"
            className="object-cover rounded-[14px] border border-[#E2E8F0] dark:border-[#1E3A50]"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {features.map((f) => (
          <article
            key={f.title}
            className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-5 flex flex-col gap-2.5 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className={`${style.bg} ${style.text} p-2.5 rounded-[10px] shrink-0`}>
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-[#09283C] dark:text-white text-[18px] sm:text-[19px] leading-snug">
                {f.title}
              </h2>
            </div>
            <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] leading-relaxed">
              {f.desc}
            </p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
          <h2 className="flex items-center gap-2 font-bold text-[#09283C] dark:text-white text-[20px]">
            <ClipboardList className={`w-5 h-5 ${style.text}`} />
            সাধারণত যেসব তথ্য/কাগজ লাগতে পারে
          </h2>
          <ul className="flex flex-col gap-2.5 mt-4">
            {documents.map((doc) => (
              <li key={doc} className="flex items-start gap-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                <CheckCircle2 className={`w-4 h-4 mt-1 shrink-0 ${style.text}`} />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-4">
            চূড়ান্ত তালিকা অফিসিয়াল বিজ্ঞপ্তি/প্রতিষ্ঠানের নিয়ম অনুযায়ী হবে।
          </p>
        </section>

        <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
          <h2 className="font-bold text-[#09283C] dark:text-white text-[20px]">
            আমরা যেভাবে সহায়তা করি
          </h2>
          <ol className="flex flex-col gap-2.5 mt-4 list-none">
            {steps.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                <span className={`${style.bg} ${style.text} font-bold text-[12px] size-6 rounded-full flex items-center justify-center shrink-0 mt-0.5`}>
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
        <h2 className="font-bold text-[#09283C] dark:text-white text-[20px]">
          আবেদনের আগে যাচাই করে নিন
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 mt-4">
          {checklist.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              <CheckCircle2 className={`w-4 h-4 mt-1 shrink-0 ${style.text}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="bg-[#FFFBEB] dark:bg-[#2A1E05] border border-[#FDE68A] dark:border-[#7C5A10] text-[#92400E] dark:text-[#FCD34D] text-[14px] leading-relaxed rounded-[10px] px-4 py-3 mt-5">
          খরচ ও সময়: নির্দিষ্ট দাম এখানে দেওয়া নেই — WhatsApp-এ জেনে নিন।
          আবেদনের শেষ তারিখ ও শর্ত অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।
        </p>
      </section>

      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
        <h2 className="flex items-center gap-2 font-bold text-[#09283C] dark:text-white text-[20px]">
          <HelpCircle className={`w-5 h-5 ${style.text}`} />
          সাধারণ প্রশ্ন
        </h2>
        <div className="flex flex-col gap-4 mt-4">
          {allFaqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="font-bold text-[#09283C] dark:text-white text-[16px]">{faq.q}</h3>
              <p className="text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed mt-1">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
