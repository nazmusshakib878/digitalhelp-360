"use client";

import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  FileCheck2,
  GraduationCap,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { HIGHLIGHT_SERVICES, SERVICES } from "@/data/services";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "cv-resume": FileCheck2,
  "bdjobs-account": BriefcaseBusiness,
  "linkedin-profile": UserRoundCheck,
  "nu-admission": GraduationCap,
};

const GRADIENTS: Record<string, string> = {
  "cv-resume": "from-[#7C3AED] to-[#4F46E5]",
  "bdjobs-account": "from-[#2563EB] to-[#0891B2]",
  "linkedin-profile": "from-[#0A66C2] to-[#2563EB]",
  "nu-admission": "from-[#D97706] to-[#EA580C]",
};

/**
 * The four front-highlighted services: CV Make, Bdjobs Account Update,
 * LinkedIn Profile Update, National University Apply. Shown large on the
 * homepage and as quick actions at the top of the user panel.
 */
export function HighlightCards({
  variant = "home",
}: {
  variant?: "home" | "account";
}) {
  const { lang } = useApp();
  const bn = lang === "bn";

  return (
    <div
      className={
        variant === "home"
          ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          : "grid grid-cols-1 sm:grid-cols-2 gap-4"
      }
    >
      {HIGHLIGHT_SERVICES.map((highlight) => {
        const service = SERVICES.find((s) => s.id === highlight.id);
        if (!service) return null;
        const Icon = ICONS[highlight.id] ?? Sparkles;
        return (
          <article
            key={highlight.id}
            className="relative bg-white dark:bg-[#112434] border-2 border-[#E2E8F0] dark:border-[#1E3A50] hover:border-[#008A78] dark:hover:border-[#20C8AB] rounded-[18px] overflow-hidden flex flex-col shadow-sm hover:shadow-lg transition-all"
          >
            <div
              className={`bg-gradient-to-br ${GRADIENTS[highlight.id]} text-white p-5 pb-4 flex flex-col gap-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="bg-white/20 border border-white/30 size-12 rounded-[12px] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </span>
                <span className="inline-flex items-center gap-1 bg-white text-[#09283C] font-bold text-[11px] px-2.5 py-1 rounded-full">
                  <Sparkles className="w-3 h-3 text-[#D97706]" />
                  {bn ? highlight.badgeBn : highlight.badgeEn}
                </span>
              </div>
              <h3 className="font-bold text-[19px] leading-[1.3]">
                {bn ? service.titleBn : service.titleEn}
              </h3>
            </div>
            <div className="p-5 flex flex-col gap-3 flex-1">
              <p className="text-[#475569] dark:text-[#CBD5E1] text-[14px] leading-relaxed flex-1">
                {bn ? highlight.benefitBn : highlight.benefitEn}
              </p>
              <p className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#475569] dark:text-[#CBD5E1] text-[12.5px] font-medium px-3 py-2 rounded-[8px]">
                {bn ? highlight.documentsHintBn : highlight.documentsHintEn}
              </p>
              <div className="flex gap-2">
                <Link
                  href={`/order?service=${highlight.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-3 rounded-[10px] transition-colors"
                >
                  {bn ? "অর্ডার করুন" : "Order now"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={highlight.detailsHref}
                  className="inline-flex items-center justify-center bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] hover:bg-[#E6F5F2] dark:hover:bg-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[46px] px-4 rounded-[10px] transition-colors"
                >
                  {bn ? "বিস্তারিত" : "Details"}
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
