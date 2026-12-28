"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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

function HighlightCard({ id, bn }: { id: string; bn: boolean }) {
  const service = SERVICES.find((s) => s.id === id);
  if (!service) return null;
  const emoji = EMOJI[id] ?? "✨";
  const line = SHORT_LINE[id];
  return (
    <article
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
          href={`/order?service=${id}`}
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
 * Homepage: smooth auto-sliding carousel (swipe, arrows, dots).
 * User panel: simple quick-action grid.
 */
export function HighlightCards({
  variant = "home",
}: {
  variant?: "home" | "account";
}) {
  const { lang } = useApp();
  const bn = lang === "bn";
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [index, setIndex] = useState(0);
  const count = HIGHLIGHT_SERVICES.length;

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current;
      if (!track) return;
      const wrapped = ((next % count) + count) % count;
      const slide = track.children[wrapped] as HTMLElement | undefined;
      if (slide) {
        track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
      }
      setIndex(wrapped);
    },
    [count],
  );

  // Auto-advance; paused on hover / focus / touch, off for reduced motion.
  useEffect(() => {
    if (variant !== "home") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!pausedRef.current && !document.hidden) {
        setIndex((prev) => {
          const next = (prev + 1) % count;
          const track = trackRef.current;
          const slide = track?.children[next] as HTMLElement | undefined;
          if (track && slide) {
            track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
          }
          return next;
        });
      }
    }, 3500);
    return () => window.clearInterval(timer);
  }, [variant, count]);

  if (variant === "account") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {HIGHLIGHT_SERVICES.map((highlight) => (
          <HighlightCard key={highlight.id} id={highlight.id} bn={bn} />
        ))}
      </div>
    );
  }

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const first = track.children[0] as HTMLElement;
    const second = track.children[1] as HTMLElement | undefined;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    if (step > 0) {
      const current = Math.round(track.scrollLeft / step);
      setIndex(Math.min(Math.max(current, 0), count - 1));
    }
  };

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  const arrowClass =
    "size-11 shrink-0 rounded-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white shadow-sm hover:shadow-md hover:border-[#008A78] hover:text-[#008A78] flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={bn ? "সবচেয়ে বেশি চাওয়া সেবাসমূহ" : "Most requested services"}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      onTouchStart={pause}
      onTouchEnd={() => window.setTimeout(resume, 2500)}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 pt-2 px-1 -mx-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {HIGHLIGHT_SERVICES.map((highlight) => (
          <div
            key={highlight.id}
            role="group"
            aria-roledescription="slide"
            className="snap-start shrink-0 w-[86%] sm:w-[48%] lg:w-[32%] xl:w-[31.8%]"
          >
            <HighlightCard id={highlight.id} bn={bn} />
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label={bn ? "আগের সেবা" : "Previous service"}
          className={arrowClass}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {HIGHLIGHT_SERVICES.map((highlight, i) => (
            <button
              key={highlight.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${bn ? "সেবা" : "Service"} ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78] ${
                i === index
                  ? "w-8 bg-[#008A78]"
                  : "w-2.5 bg-[#CBD5E1] dark:bg-[#1E3A50] hover:bg-[#94A3B8]"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label={bn ? "পরের সেবা" : "Next service"}
          className={arrowClass}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
