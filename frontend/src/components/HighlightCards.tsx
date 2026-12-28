"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { HIGHLIGHT_SERVICES, SERVICES } from "@/data/services";

/**
 * Brand-styled header visual per highlight service.
 * Recreated with CSS/text shapes only (no hotlinked logo files);
 * brand names used nominatively to identify the service.
 */
function BrandVisual({ id }: { id: string }) {
  if (id === "bdjobs-account") {
    return (
      <div className="relative flex items-center gap-3">
        <span className="inline-flex items-baseline rounded-xl bg-white px-3.5 py-2 shadow-lg shadow-black/20 select-none">
          <span className="text-[26px] font-black leading-none tracking-tight text-[#5C9E06]">bd</span>
          <span className="text-[26px] font-black leading-none tracking-tight text-[#0B5FA5]">jobs</span>
          <span className="ml-0.5 text-[13px] font-bold leading-none text-[#5C9E06]">.com</span>
        </span>
        <span aria-hidden="true" className="text-[34px] leading-none drop-shadow select-none">💼</span>
      </div>
    );
  }
  if (id === "linkedin-profile") {
    return (
      <div className="relative flex items-center gap-3">
        <span className="inline-flex items-center gap-2 select-none">
          <span className="flex size-[52px] items-center justify-center rounded-[10px] bg-white shadow-lg shadow-black/20">
            <span className="text-[30px] font-black leading-none tracking-tighter text-[#0A66C2]">in</span>
          </span>
          <span className="text-[26px] font-black leading-none tracking-tight text-white drop-shadow-sm">
            Linked<span className="rounded-[4px] bg-white px-1 text-[#0A66C2]">in</span>
          </span>
        </span>
        <span aria-hidden="true" className="text-[30px] leading-none drop-shadow select-none">👔</span>
      </div>
    );
  }
  if (id === "nu-admission") {
    return (
      <div className="relative flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-[62px] items-center justify-center rounded-full border-2 border-white/50 bg-white/25 text-[34px] leading-none shadow-lg shadow-black/20 backdrop-blur-sm select-none"
        >
          🎓
        </span>
        <span className="inline-flex flex-col leading-none select-none">
          <span className="text-[30px] font-black tracking-tight text-white drop-shadow-sm">NU</span>
          <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
            National University
          </span>
        </span>
      </div>
    );
  }
  // cv-resume (default)
  return (
    <div className="relative flex items-center gap-3">
      <span aria-hidden="true" className="relative block h-[62px] w-[50px] shrink-0 select-none">
        <span className="absolute inset-0 rotate-[-6deg] rounded-[6px] bg-white/40" />
        <span className="absolute inset-0 flex flex-col gap-[5px] rounded-[6px] bg-white p-[8px] shadow-lg shadow-black/20">
          <span className="h-[7px] w-3/5 rounded-full bg-[#7C3AED]" />
          <span className="h-[4px] w-full rounded-full bg-[#CBD5E1]" />
          <span className="h-[4px] w-full rounded-full bg-[#CBD5E1]" />
          <span className="h-[4px] w-4/5 rounded-full bg-[#CBD5E1]" />
          <span className="h-[4px] w-3/5 rounded-full bg-[#DDD6FE]" />
        </span>
        <span className="absolute -bottom-2 -right-3 rounded-full bg-[#F59E0B] px-2 py-[3px] text-[12px] font-black leading-none text-white shadow">
          CV
        </span>
      </span>
      <span aria-hidden="true" className="text-[30px] leading-none drop-shadow select-none">✨</span>
    </div>
  );
}

const GRADIENTS: Record<string, string> = {
  "cv-resume": "from-[#8B5CF6] via-[#7C3AED] to-[#4F46E5]",
  "bdjobs-account": "from-[#5C9E06] via-[#2E8B57] to-[#0B5FA5]",
  "linkedin-profile": "from-[#0A66C2] via-[#0A66C2] to-[#004182]",
  "nu-admission": "from-[#F59E0B] via-[#D97706] to-[#EA580C]",
};

const GLOWS: Record<string, string> = {
  "cv-resume": "hover:shadow-[#7C3AED]/30 dark:hover:shadow-[#7C3AED]/40",
  "bdjobs-account": "hover:shadow-[#2E8B57]/30 dark:hover:shadow-[#2E8B57]/40",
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

function HighlightCard({ id, bn, duplicate = false }: { id: string; bn: boolean; duplicate?: boolean }) {
  const service = SERVICES.find((s) => s.id === id);
  if (!service) return null;
  const line = SHORT_LINE[id];
  return (
    <article
      aria-hidden={duplicate || undefined}
      className={`group h-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] hover:border-transparent rounded-[18px] overflow-hidden flex flex-col shadow-sm hover:shadow-2xl ${GLOWS[id] ?? ""} hover:-translate-y-1.5 transition-all duration-300`}
    >
      <div
        className={`relative bg-gradient-to-br ${GRADIENTS[id]} text-white px-5 pt-6 pb-5 overflow-hidden`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-white/15" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-14 right-10 size-28 rounded-full bg-black/10" />
        <span aria-hidden="true" className="pointer-events-none absolute top-3 right-4 text-white/50 text-[15px] select-none">✨</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-16 size-2 rounded-full bg-white/40" />
        <span aria-hidden="true" className="pointer-events-none absolute top-8 right-24 size-1.5 rounded-full bg-white/30" />
        <div className="relative flex flex-col items-start gap-3.5">
          <BrandVisual id={id} />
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
          href={`/order?service=${id}`}
          tabIndex={duplicate ? -1 : undefined}
          aria-label={`${bn ? service.titleBn : service.titleEn} — ${bn ? "অর্ডার করুন" : "Order now"}`}
          className="inline-flex items-center justify-center gap-1.5 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[46px] px-3 rounded-[10px] transition-colors w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
        >
          {bn ? "অর্ডার করুন" : "Order now"}
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

/**
 * The four front-highlighted services: CV Make, Bdjobs Account Update,
 * LinkedIn Profile Update, National University Apply.
 * Homepage: continuously running (auto-scrolling) brand slider —
 * pauses on hover / touch / focus, with a play-pause button.
 * User panel: simple quick-action grid.
 */
export function HighlightCards({
  variant = "home",
}: {
  variant?: "home" | "account";
}) {
  const { lang } = useApp();
  const bn = lang === "bn";
  const [paused, setPaused] = useState(false);

  if (variant === "account") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {HIGHLIGHT_SERVICES.map((highlight) => (
          <HighlightCard key={highlight.id} id={highlight.id} bn={bn} />
        ))}
      </div>
    );
  }

  // Two identical halves back-to-back = seamless infinite running loop.
  const halves = [false, true] as const;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={bn ? "সবচেয়ে বেশি চাওয়া সেবাসমূহ" : "Most requested services"}
      className="group/slider relative"
    >
      <style>{`
        @keyframes dh-highlight-run {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .dh-highlight-track {
          animation: dh-highlight-run 26s linear infinite;
          will-change: transform;
        }
        .group\\/slider:hover .dh-highlight-track,
        .group\\/slider:focus-within .dh-highlight-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .dh-highlight-track { animation: none; }
          .dh-highlight-wrap { overflow-x: auto; }
        }
      `}</style>

      <div
        className="dh-highlight-wrap overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => window.setTimeout(() => setPaused(false), 2500)}
      >
        <div
          className="dh-highlight-track flex w-max"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {halves.map((duplicate) =>
            HIGHLIGHT_SERVICES.map((highlight) => (
              <div
                key={`${duplicate ? "dup" : "main"}-${highlight.id}`}
                role="group"
                aria-roledescription="slide"
                className="shrink-0 pr-4 w-[80vw] max-w-[320px] sm:w-[300px] sm:max-w-none lg:w-[340px]"
              >
                <HighlightCard id={highlight.id} bn={bn} duplicate={duplicate} />
              </div>
            )),
          )}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#008A78]"
        >
          <span className={`size-2 rounded-full bg-[#008A78] ${paused ? "" : "animate-pulse"}`} />
          {bn ? "স্লাইড চলছে" : "Slider running"}
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={
            paused
              ? bn
                ? "স্লাইড চালু করুন"
                : "Play slider"
              : bn
                ? "স্লাইড থামান"
                : "Pause slider"
          }
          className="size-11 shrink-0 rounded-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white shadow-sm hover:shadow-md hover:border-[#008A78] hover:text-[#008A78] flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
        >
          {paused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
