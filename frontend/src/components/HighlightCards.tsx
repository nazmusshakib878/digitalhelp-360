"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { HIGHLIGHT_SERVICES, SERVICES } from "@/data/services";

/** Large decorative emoji visual per card (aria-hidden; title carries meaning). */
const EMOJI: Record<string, string> = {
  "cv-resume": "📄",
  "bdjobs-account": "💼",
  "linkedin-profile": "👔",
  "nu-admission": "🎓",
};

const GRADIENTS: Record<string, string> = {
  "cv-resume": "from-[#8B5CF6] via-[#7C3AED] to-[#4F46E5]",
  "bdjobs-account": "from-[#3B82F6] via-[#2563EB] to-[#0891B2]",
  "linkedin-profile": "from-[#0A66C2] via-[#0A66C2] to-[#2563EB]",
  "nu-admission": "from-[#F59E0B] via-[#D97706] to-[#EA580C]",
};

const GLOWS: Record<string, string> = {
  "cv-resume": "hover:shadow-[#7C3AED]/30 dark:hover:shadow-[#7C3AED]/40",
  "bdjobs-account": "hover:shadow-[#2563EB]/30 dark:hover:shadow-[#2563EB]/40",
  "linkedin-profile": "hover:shadow-[#0A66C2]/30 dark:hover:shadow-[#0A66C2]/40",
  "nu-admission": "hover:shadow-[#D97706]/30 dark:hover:shadow-[#D97706]/40",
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
 * Card face is emoji visual + headline + one main-point line + Order
 * button only; documents/details live on the order and detail pages.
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
        const emoji = EMOJI[highlight.id] ?? "✨";
        const line = SHORT_LINE[highlight.id];
        return (
          <article
            key={highlight.id}
            className={`group bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] hover:border-transparent rounded-[18px] overflow-hidden flex flex-col shadow-sm hover:shadow-2xl ${GLOWS[highlight.id] ?? ""} hover:-translate-y-1.5 transition-all duration-300`}
          >
            <div
              className={`relative bg-gradient-to-br ${GRADIENTS[highlight.id]} text-white px-5 pt-6 pb-5 overflow-hidden`}
            >
              {/* Decorative pattern: soft circles + sparkle dots */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-white/15"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 right-10 size-28 rounded-full bg-black/10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-4 text-white/50 text-[15px] select-none"
              >
                ✨
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-16 size-2 rounded-full bg-white/40"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-8 right-24 size-1.5 rounded-full bg-white/30"
              />
              <div className="relative flex flex-col items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="size-[68px] rounded-full bg-white/25 border-2 border-white/40 shadow-lg shadow-black/20 backdrop-blur-sm flex items-center justify-center text-[38px] leading-none select-none transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
                >
                  {emoji}
                </span>
                <h3 className="font-bold text-[19px] leading-[1.3] drop-shadow-sm">
                  {bn ? service.titleBn : service.titleEn}
                </h3>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-4 flex-1">
              {line && (
                <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] flex-1">
                  {bn ? line.bn : line.en}
                </p>
              )}
              <Link
                href={`/order?service=${highlight.id}`}
                aria-label={`${bn ? service.titleBn : service.titleEn} — ${bn ? "অর্ডার করুন" : "Order now"}`}
                className="inline-flex items-center justify-center gap-1.5 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-3 rounded-[10px] transition-colors w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
              >
                {bn ? "অর্ডার করুন" : "Order now"}
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
