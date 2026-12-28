"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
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
      <div className="relative flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
        <span className="inline-flex items-baseline rounded-xl bg-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-lg shadow-black/20 select-none">
          <span className="text-[21px] sm:text-[26px] font-black leading-none tracking-tight text-[#5C9E06]">bd</span>
          <span className="text-[21px] sm:text-[26px] font-black leading-none tracking-tight text-[#0B5FA5]">jobs</span>
          <span className="ml-0.5 text-[13px] font-bold leading-none text-[#5C9E06]">.com</span>
        </span>
        <span aria-hidden="true" className="text-[27px] sm:text-[34px] leading-none drop-shadow select-none">💼</span>
      </div>
    );
  }
  if (id === "linkedin-profile") {
    return (
      <div className="relative flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
        <span className="inline-flex items-center gap-2 select-none">
          <span className="flex size-[42px] sm:size-[52px] shrink-0 items-center justify-center rounded-[10px] bg-white shadow-lg shadow-black/20">
            <span className="text-[24px] sm:text-[30px] font-black leading-none tracking-tighter text-[#0A66C2]">in</span>
          </span>
          <span className="text-[20px] sm:text-[26px] font-black leading-none tracking-tight text-white drop-shadow-sm">
            Linked<span className="rounded-[4px] bg-white px-1 text-[#0A66C2]">in</span>
          </span>
        </span>
        <span aria-hidden="true" className="text-[24px] sm:text-[30px] leading-none drop-shadow select-none">👔</span>
      </div>
    );
  }
  if (id === "nu-admission") {
    return (
      <div className="relative flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
        <span
          aria-hidden="true"
          className="flex size-[50px] sm:size-[62px] shrink-0 items-center justify-center rounded-full border-2 border-white/50 bg-white/25 text-[27px] sm:text-[34px] leading-none shadow-lg shadow-black/20 backdrop-blur-sm select-none"
        >
          🎓
        </span>
        <span className="inline-flex flex-col leading-none select-none">
          <span className="text-[24px] sm:text-[30px] font-black tracking-tight text-white drop-shadow-sm">NU</span>
          <span className="mt-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] whitespace-nowrap text-white/85">
            National University
          </span>
        </span>
      </div>
    );
  }
  // cv-resume (default)
  return (
    <div className="relative flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
      <span aria-hidden="true" className="relative block h-[52px] w-[42px] sm:h-[62px] sm:w-[50px] shrink-0 select-none">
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
      <span aria-hidden="true" className="text-[24px] sm:text-[30px] leading-none drop-shadow select-none">✨</span>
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
        className={`relative bg-gradient-to-br ${GRADIENTS[id]} text-white px-4 pt-5 pb-4 sm:px-5 sm:pt-6 sm:pb-5 overflow-hidden`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-white/15" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-14 right-10 size-28 rounded-full bg-black/10" />
        <span aria-hidden="true" className="pointer-events-none absolute top-3 right-4 text-white/50 text-[15px] select-none">✨</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-16 size-2 rounded-full bg-white/40" />
        <span aria-hidden="true" className="pointer-events-none absolute top-8 right-24 size-1.5 rounded-full bg-white/30" />
        <div className="relative flex flex-col items-start gap-3.5">
          <BrandVisual id={id} />
          <h3 className="font-bold text-[17px] sm:text-[19px] leading-[1.3] break-words drop-shadow-sm">
            {bn ? service.titleBn : service.titleEn}
          </h3>
        </div>
      </div>
      <div className="p-4 sm:p-5 flex flex-col gap-4 flex-1">
        {line && (
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[14px] sm:text-[15px] leading-relaxed flex-1 break-words">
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
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = HIGHLIGHT_SERVICES.length;

  // Aligned step slider: active card fully visible, small peek of next.
  // Auto-advances with a dwell so cards are never caught mid-clip.
  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    const child = track?.children[index] as HTMLElement | undefined;
    if (!track || !child) return;
    const left =
      child.offsetLeft - (track.clientWidth - child.clientWidth) / 2;
    track.scrollTo({ left, behavior: "smooth" });
    setActive(index);
  }, []);

  useEffect(() => {
    if (paused || variant !== "home") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % count;
        const track = trackRef.current;
        const child = track?.children[next] as HTMLElement | undefined;
        if (track && child) {
          const left =
            child.offsetLeft - (track.clientWidth - child.clientWidth) / 2;
          track.scrollTo({ left, behavior: "smooth" });
        }
        return next;
      });
    }, 3500);
    return () => window.clearInterval(id);
  }, [paused, count, variant]);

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
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.clientWidth / 2 - center);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    setActive(nearest);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={bn ? "সবচেয়ে বেশি চাওয়া সেবাসমূহ" : "Most requested services"}
      className="relative min-w-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => window.setTimeout(() => setPaused(false), 3000)}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {HIGHLIGHT_SERVICES.map((highlight, i) => (
          <div
            key={highlight.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            className="shrink-0 snap-center basis-[84%] min-[480px]:basis-[62%] sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
          >
            <HighlightCard id={highlight.id} bn={bn} />
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => goTo((active - 1 + count) % count)}
          aria-label={bn ? "আগের সেবা" : "Previous service"}
          className="size-11 shrink-0 rounded-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white shadow-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {HIGHLIGHT_SERVICES.map((highlight, i) => (
            <span
              key={highlight.id}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-6 bg-[#008A78]" : "w-2 bg-[#CBD5E1] dark:bg-[#334155]"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo((active + 1) % count)}
          aria-label={bn ? "পরের সেবা" : "Next service"}
          className="size-11 shrink-0 rounded-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white shadow-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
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
          className="size-11 shrink-0 rounded-full bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white shadow-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008A78]"
        >
          {paused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
