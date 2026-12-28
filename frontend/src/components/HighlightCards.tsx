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

/** One short main-point line per card — headline + main point only. */
const SHORT_LINE: Record<string, { bn: string; en: string }> = {
  "cv-resume": { bn: "প্রফেশনাল ATS-ফ্রেন্ডলি সিভি তৈরি", en: "Professional ATS-friendly CV" },
  "bdjobs-account": { bn: "প্রোফাইল সম্পূর্ণ ও হালনাগাদ", en: "Complete, updated profile" },
  "linkedin-profile": { bn: "পেশাদার LinkedIn প্রোফাইল সাজানো", en: "Polished professional profile" },
  "nu-admission": { bn: "আবেদন ও কলেজ চয়েস সহায়তা", en: "Application and college choice" },
};

/**
 * The four front-highlighted services: CV Make, Bdjobs Account Update,
 * LinkedIn Profile Update, National University Apply. Shown large on the
 * homepage and as quick actions at the top of the user panel.
 * Card face is headline + one main-point line + Order button only;
 * documents/details live on the order and detail pages.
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
        const line = SHORT_LINE[highlight.id];
        return (
          <article
            key={highlight.id}
            className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] hover:border-[#008A78] dark:hover:border-[#20C8AB] rounded-[18px] overflow-hidden flex flex-col shadow-sm hover:shadow-lg transition-all"
          >
            <div
              className={`bg-gradient-to-br ${GRADIENTS[highlight.id]} text-white p-5 flex items-center gap-3`}
            >
              <span className="bg-white/20 border border-white/30 size-11 rounded-[12px] flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6" />
              </span>
              <h3 className="font-bold text-[18px] leading-[1.3]">
                {bn ? service.titleBn : service.titleEn}
              </h3>
            </div>
            <div className="p-5 flex flex-col gap-4 flex-1">
              {line && (
                <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] flex-1">
                  {bn ? line.bn : line.en}
                </p>
              )}
              <Link
                href={`/order?service=${highlight.id}`}
                className="inline-flex items-center justify-center gap-1.5 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-3 rounded-[10px] transition-colors w-full"
              >
                {bn ? "অর্ডার করুন" : "Order now"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
