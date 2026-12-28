"use client";

import { CheckCircle2, GraduationCap } from "lucide-react";
import { useApp } from "@/context/AppContext";

type Props = {
  badge: string;
  title: string;
  subtitle: string;
  accentColor?: "teal" | "blue" | "purple" | "amber";
  features: { title: string; desc: string }[];
};

const ACCENTS = {
  teal: { bg: "bg-[#E6F5F2]", text: "text-[#008A78]", btn: "bg-[#008A78] hover:bg-[#007364]" },
  blue: { bg: "bg-[#EFF6FF]", text: "text-[#2563EB]", btn: "bg-[#2563EB] hover:bg-[#1D4ED8]" },
  purple: { bg: "bg-[#F5F3FF]", text: "text-[#7C3AED]", btn: "bg-[#7C3AED] hover:bg-[#6D28D9]" },
  amber: { bg: "bg-[#FFFBEB]", text: "text-[#D97706]", btn: "bg-[#D97706] hover:bg-[#B45309]" },
};

export function AdmissionPageTemplate({
  badge,
  title,
  subtitle,
  accentColor = "teal",
  features,
}: Props) {
  const { openBooking } = useApp();
  const style = ACCENTS[accentColor];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className={`${style.bg} ${style.text} p-2.5 rounded-[10px]`}>
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className={`font-[var(--font-inter)] font-bold ${style.text} text-[12px] uppercase tracking-wider`}>
              {badge}
            </span>
          </div>
          <h1 className="font-bold text-[#09283C] text-[32px] sm:text-[40px] leading-[1.25]">
            {title}
          </h1>
          <p className="text-[#64748B] text-[16px] max-w-xl leading-relaxed">
            {subtitle}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => openBooking(`${title} — আবেদন সহায়তা`)}
              className={`${style.btn} text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer transition-colors`}
            >
              আবেদন সহায়তা নিন
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <img
            src="/assets/admission-banner.jpg"
            alt={title}
            className="w-full h-[220px] sm:h-[250px] object-cover rounded-[14px] border border-[#E2E8F0]"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {features.map((f) => (
          <div
            key={f.title}
            className="bg-white border border-[#E2E8F0] rounded-[14px] p-5 flex items-center gap-3.5 shadow-xs"
          >
            <div className={`${style.bg} ${style.text} p-2.5 rounded-[10px] shrink-0`}>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-[#09283C] text-[18px] sm:text-[19px] leading-snug">
              {f.title}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
}
