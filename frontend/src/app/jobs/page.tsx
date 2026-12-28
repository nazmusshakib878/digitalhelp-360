"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Info,
  Briefcase,
  Mic,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { JOB_CIRCULARS, type Job } from "@/data/jobs";
import {
  daysUntilDeadline,
  deadlineWindow,
  isExpired,
  matchesJob,
  parseDeadline,
  recentJobIds,
  suggestJobs,
  type DeadlineWindow,
} from "@/lib/job-search";

const CATEGORIES = [
  { key: "all", bn: "সব সার্কুলার", en: "All Circulars" },
  { key: "government", bn: "সরকারি", en: "Government" },
  { key: "private", bn: "বেসরকারি", en: "Private" },
  { key: "bank", bn: "ব্যাংক সার্কুলার", en: "Bank Circulars" },
  { key: "recent", bn: "সাম্প্রতিক", en: "Recent" },
  { key: "saved", bn: "সংরক্ষিত", en: "Saved" },
] as const;
type CategoryKey = (typeof CATEGORIES)[number]["key"];

const TYPE_OPTIONS = [
  { value: "সরকারি", bn: "সরকারি", en: "Government" },
  { value: "বেসরকারি", bn: "বেসরকারি", en: "Private" },
  { value: "ব্যাংক", bn: "ব্যাংক", en: "Bank" },
];
const QUAL_OPTIONS = [
  { value: "স্নাতক", bn: "স্নাতক", en: "Bachelor" },
  { value: "HSC", bn: "HSC", en: "HSC" },
  { value: "SSC", bn: "SSC", en: "SSC" },
  { value: "ডিপ্লোমা", bn: "ডিপ্লোমা", en: "Diploma" },
];
const LOCATION_OPTIONS = [
  { value: "ঢাকা", bn: "ঢাকা", en: "Dhaka" },
  { value: "সারা দেশ", bn: "সারা দেশ", en: "Anywhere in Bangladesh" },
];
const EXPERIENCE_OPTIONS = [
  { value: "নতুনদের জন্য", bn: "নতুনদের জন্য", en: "Entry level" },
  { value: "১–৩ বছর", bn: "১–৩ বছর", en: "1-3 years" },
];

const WINDOW_LABELS: Record<DeadlineWindow, { bn: string; en: string }> = {
  expired: { bn: "মেয়াদ শেষ", en: "Closed" },
  today: { bn: "আজই শেষ দিন", en: "Closes today" },
  thisWeek: { bn: "এই সপ্তাহে শেষ", en: "Closes this week" },
  thisMonth: { bn: "এই মাসে শেষ", en: "Closes this month" },
  later: { bn: "সময় আছে", en: "Open" },
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
};

function toBengaliDigits(num: number) {
  return String(num).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
}

function formatDeadline(job: Job, lang: "bn" | "en") {
  const date = parseDeadline(job.deadlineDate);
  if (!date) return job.deadlineDate;
  const formatted = date.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return lang === "bn" ? `শেষ তারিখ: ${formatted}` : `Deadline: ${formatted}`;
}

export default function JobsPage() {
  const { lang, openBooking, savedJobIds, toggleSaveJob, showToast } = useApp();
  const bn = lang === "bn";
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiQuery, setAiQuery] = useState("");
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<Job[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [listening, setListening] = useState(false);
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const detailCloseRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedQuals, setSelectedQuals] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const now = useMemo(() => new Date(), []);
  const recentIds = useMemo(
    () => recentJobIds(JOB_CIRCULARS.filter((j) => !isExpired(j, now))),
    [now]
  );
  const expiredCount = useMemo(
    () => JOB_CIRCULARS.filter((j) => isExpired(j, now)).length,
    [now]
  );

  const toggleFilter = (
    value: string,
    current: string[],
    setter: (next: string[]) => void
  ) => {
    setter(
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setAiQuery("");
    setAiMessage(null);
    setAiSuggestions([]);
    setSelectedCategory("all");
    setSelectedTypes([]);
    setSelectedQuals([]);
    setSelectedLocations([]);
    setSelectedExperiences([]);
    setShowExpired(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedTypes.length > 0 ||
    selectedQuals.length > 0 ||
    selectedLocations.length > 0 ||
    selectedExperiences.length > 0;

  const filteredJobs = useMemo(() => {
    const list = JOB_CIRCULARS.filter((job) => {
      const expired = isExpired(job, now);
      if (expired && !showExpired) return false;
      if (!matchesJob(job, searchQuery)) return false;
      if (selectedCategory === "government" && job.category !== "সরকারি") return false;
      if (selectedCategory === "private" && job.category !== "বেসরকারি") return false;
      if (selectedCategory === "bank" && job.category !== "ব্যাংক") return false;
      if (selectedCategory === "recent" && !recentIds.has(job.id)) return false;
      if (selectedCategory === "saved" && !savedJobIds.includes(job.id)) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(job.category))
        return false;
      if (selectedQuals.length > 0 && !selectedQuals.includes(job.qualificationLevel))
        return false;
      if (selectedLocations.length > 0 && !selectedLocations.includes(job.location))
        return false;
      if (selectedExperiences.length > 0 && !selectedExperiences.includes(job.experience))
        return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const da = parseDeadline(a.postedDate)?.getTime() ?? 0;
      const db = parseDeadline(b.postedDate)?.getTime() ?? 0;
      return sortOrder === "newest" ? db - da : da - db;
    });
  }, [
    now,
    recentIds,
    savedJobIds,
    searchQuery,
    selectedCategory,
    selectedTypes,
    selectedQuals,
    selectedLocations,
    selectedExperiences,
    showExpired,
    sortOrder,
  ]);

  const runAiSearch = () => {
    const query = aiQuery.trim();
    if (!query) return;
    const open = JOB_CIRCULARS.filter((j) => !isExpired(j, now));
    const exact = open.filter((j) => matchesJob(j, query));
    setSearchInput(query);
    setSearchQuery(query);
    if (exact.length > 0) {
      setAiSuggestions(exact.slice(0, 3));
      setAiMessage(
        bn
          ? `আপনার খোঁজের সাথে মিলেছে এমন ${toBengaliDigits(exact.length)}টি সার্কুলার নিচে দেখানো হচ্ছে`
          : `Showing ${exact.length} circular(s) matching your search below`
      );
    } else {
      const partial = suggestJobs(open, query).slice(0, 3);
      setAiSuggestions(partial);
      setAiMessage(
        partial.length > 0
          ? bn
            ? "ঠিক এই খোঁজে কোনো সার্কুলার মেলেনি। কাছাকাছি কিছু সাজেশন দেওয়া হলো"
            : "No circular matches that search exactly. Here are the closest suggestions"
          : bn
            ? "এই খোঁজে কোনো সার্কুলার মেলেনি। যেমন: bank job, Dhaka বা সরকারি চাকরি লিখে দেখুন"
            : "No circular matches that search. Try: bank job, Dhaka, or government circular"
      );
    }
  };

  const startVoiceSearch = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Recognition) {
      showToast(
        bn
          ? "এই ব্রাউজারে ভয়েস সার্চ সাপোর্ট করে না — অনুগ্রহ করে টাইপ করে খুঁজুন"
          : "Voice search is not supported in this browser — please type to search"
      );
      return;
    }
    try {
      const recognition = new Recognition();
      recognition.lang = bn ? "bn-BD" : "en-US";
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim() ?? "";
        if (transcript) {
          setSearchInput(transcript);
          setSearchQuery(transcript);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        showToast(
          bn
            ? "ভয়েস শোনা যায়নি — অনুগ্রহ করে টাইপ করে খুঁজুন"
            : "Could not hear that — please type to search"
        );
      };
      recognition.onend = () => setListening(false);
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      showToast(
        bn
          ? "ভয়েস সার্চ শুরু করা যায়নি — অনুগ্রহ করে টাইপ করে খুঁজুন"
          : "Voice search could not start — please type to search"
      );
    }
  };

  const openDetail = (job: Job) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setDetailJob(job);
  };
  const closeDetail = () => {
    setDetailJob(null);
    lastFocusedRef.current?.focus?.();
  };

  useEffect(() => {
    if (!detailJob) return;
    detailCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDetail();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [detailJob]);

  const renderFilterGroup = (
    titleBn: string,
    titleEn: string,
    options: { value: string; bn: string; en: string }[],
    selected: string[],
    setter: (next: string[]) => void
  ) => (
    <div>
      <p className="font-bold text-[#10283D] text-[14px] mb-2">{bn ? titleBn : titleEn}</p>
      {options.map((opt) => (
        <label key={opt.value} className="flex items-center gap-2 py-1 cursor-pointer">
          <input
            type="checkbox"
            checked={selected.includes(opt.value)}
            onChange={() => toggleFilter(opt.value, selected, setter)}
            className="size-4 accent-[#008A78]"
          />
          <span className="text-[#64748B] text-[14px]">{bn ? opt.bn : opt.en}</span>
        </label>
      ))}
    </div>
  );

  const saveButton = (job: Job, expired: boolean) => {
    const saved = savedJobIds.includes(job.id);
    return (
      <button
        type="button"
        disabled={expired && !saved}
        onClick={() => toggleSaveJob(job.id)}
        className="bg-[#F5F8FA] border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {expired && !saved
          ? bn
            ? "বন্ধ"
            : "Closed"
          : saved
            ? bn
              ? "সংরক্ষিত — সরান"
              : "Saved — Remove"
            : bn
              ? "সংরক্ষণ করুন"
              : "Save"}
      </button>
    );
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#E6F5F2] text-[#008A78] p-2.5 rounded-[10px]">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="font-[var(--font-inter)] font-bold text-[#008A78] text-[12px] uppercase tracking-wider">
            JOB CIRCULARS
          </span>
        </div>
        <div>
          <h1 className="font-bold text-[#09283C] text-[30px] sm:text-[36px]">
            {bn ? "চাকরির সার্কুলার" : "Job Circular"}
          </h1>
          <p className="text-[#64748B] text-[16px] mt-1">
            {bn
              ? "সরকারি, বেসরকারি ও ব্যাংকের চলমান সার্কুলার দেখুন। প্রয়োজন হলে আবেদন সহায়তা নিন"
              : "Browse current government, private, and bank job circulars. Get application assistance when needed"}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchQuery(searchInput);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1 flex items-center">
            <Search className="w-5 h-5 text-[#64748B] absolute left-3.5" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearchQuery(e.target.value);
              }}
              aria-label={bn ? "সার্কুলার খুঁজুন" : "Search circulars"}
              placeholder={
                bn
                  ? "পদ, প্রতিষ্ঠান, স্থান বা দক্ষতা দিয়ে খুঁজুন (যেমন: bank job, Dhaka)"
                  : "Search by role, organization, place, or skill (e.g. bank job, Dhaka)"
              }
              className="w-full min-h-[48px] bg-[#F5F8FA] border border-[#E2E8F0] rounded-[10px] pl-11 pr-12 text-[16px] focus:outline-none focus:border-[#008A78]"
            />
            <button
              type="button"
              onClick={startVoiceSearch}
              className={`absolute right-2 p-2 rounded-[8px] cursor-pointer ${
                listening ? "bg-[#FEF2F2] text-[#DC2626]" : "text-[#008A78] hover:bg-[#E6F5F2]"
              }`}
              aria-label={bn ? "ভয়েস সার্চ" : "Voice Search"}
              aria-pressed={listening}
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <button
            type="submit"
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[48px] px-6 rounded-[10px] cursor-pointer"
          >
            {bn ? "খুঁজুন" : "Search"}
          </button>
        </form>
        {listening && (
          <p aria-live="polite" className="text-[13px] font-bold text-[#DC2626]">
            {bn ? "শুনছি… বলুন" : "Listening… speak now"}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAiSearch();
          }}
          className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-3 flex flex-col gap-2.5"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#008A78] px-1">
              <Sparkles className="w-4 h-4" />
              {bn ? "স্মার্ট খোঁজ:" : "Smart Search:"}
            </span>
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              aria-label={bn ? "স্মার্ট খোঁজ" : "Smart search"}
              placeholder={
                bn ? "যেমন: ঢাকায় নতুনদের জন্য আইটি চাকরি" : "e.g. Entry level IT jobs in Dhaka"
              }
              className="flex-1 min-h-[44px] bg-white border border-[#E2E8F0] rounded-[8px] px-3 text-[15px]"
            />
            <button
              type="submit"
              disabled={!aiQuery.trim()}
              className="bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[8px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bn ? "সাজেশন দেখুন" : "Show Suggestions"}
            </button>
          </div>
          {aiMessage && (
            <div aria-live="polite" className="flex flex-col gap-2">
              <p className="text-[13px] text-[#475569]">{aiMessage}</p>
              {aiSuggestions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {aiSuggestions.map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => openDetail(job)}
                      className="bg-white border border-[#E2E8F0] hover:border-[#008A78] text-[#09283C] font-bold text-[13px] min-h-[36px] px-3 rounded-[8px] cursor-pointer"
                    >
                      {bn ? job.title : job.titleEn} · {bn ? job.location : job.locationEn}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>
      </section>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category.key}
            type="button"
            onClick={() => setSelectedCategory(category.key)}
            aria-pressed={selectedCategory === category.key}
            className={`min-h-[44px] px-4 rounded-[10px] text-[14px] font-bold cursor-pointer transition-colors ${
              selectedCategory === category.key
                ? "bg-[#008A78] text-white"
                : "bg-white border border-[#E2E8F0] text-[#10283D] hover:bg-[#E6F5F2]"
            }`}
          >
            {bn ? category.bn : category.en}
          </button>
        ))}
      </div>

      <div className="bg-[#E6F5F2] border border-[#BFE8DF] px-4 py-3 rounded-[10px] flex items-center gap-2.5">
        <Info className="w-5 h-5 text-[#008A78] shrink-0" />
        <p className="text-[#065F54] text-[14px] font-medium">
          {bn
            ? "শেষ তারিখ অফিসিয়াল সার্কুলার অনুযায়ী; আবেদনের আগে অফিসিয়াল লিংকে যাচাই করুন। সর্বশেষ আপডেট: ২৮ ডিসেম্বর ২০২৬"
            : "Deadlines follow the official circular; check the official link before applying. Last updated: 28 December 2026"}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((p) => !p)}
          aria-expanded={mobileFiltersOpen}
          className="lg:hidden w-full bg-white border border-[#E2E8F0] rounded-[12px] min-h-[44px] px-4 font-bold text-[#09283C] flex items-center justify-between cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            {bn ? "ফিল্টার অপশন" : "Filter Options"}
          </span>
          <span>{mobileFiltersOpen ? "▲" : "▼"}</span>
        </button>

        <aside
          className={`${
            mobileFiltersOpen ? "flex" : "hidden"
          } lg:flex bg-white border border-[#E2E8F0] rounded-[14px] p-4 flex-col gap-3.5 w-full lg:w-[250px] shrink-0`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#09283C] text-[18px]">
              {bn ? "ফিল্টার" : "Filters"}
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[13px] font-bold text-[#008A78] hover:underline cursor-pointer"
            >
              {bn ? "পরিষ্কার করুন" : "Clear"}
            </button>
          </div>
          <div className="bg-[#E2E8F0] h-px w-full" />
          {renderFilterGroup("চাকরির ধরণ", "Job Type", TYPE_OPTIONS, selectedTypes, setSelectedTypes)}
          <div className="bg-[#E2E8F0] h-px w-full" />
          {renderFilterGroup("যোগ্যতা", "Qualification", QUAL_OPTIONS, selectedQuals, setSelectedQuals)}
          <div className="bg-[#E2E8F0] h-px w-full" />
          {renderFilterGroup("কাজের স্থান", "Location", LOCATION_OPTIONS, selectedLocations, setSelectedLocations)}
          <div className="bg-[#E2E8F0] h-px w-full" />
          {renderFilterGroup("অভিজ্ঞতা", "Experience", EXPERIENCE_OPTIONS, selectedExperiences, setSelectedExperiences)}
          {expiredCount > 0 && (
            <>
              <div className="bg-[#E2E8F0] h-px w-full" />
              <label className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showExpired}
                  onChange={(e) => setShowExpired(e.target.checked)}
                  className="size-4 accent-[#008A78]"
                />
                <span className="text-[#64748B] text-[14px]">
                  {bn
                    ? `মেয়াদ শেষগুলোও দেখান (${toBengaliDigits(expiredCount)})`
                    : `Also show closed listings (${expiredCount})`}
                </span>
              </label>
            </>
          )}
        </aside>

        <section className="flex-1 flex flex-col gap-4 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-[#09283C] text-[20px]">
              {bn
                ? `${toBengaliDigits(filteredJobs.length)}টি সার্কুলার`
                : `${filteredJobs.length} Circulars`}
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor="job-sort" className="text-[13px] font-bold text-[#64748B]">
                {bn ? "সাজান:" : "Sort:"}
              </label>
              <select
                id="job-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
                className="bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[13px] min-h-[40px] px-3 rounded-[8px] cursor-pointer"
              >
                <option value="newest">{bn ? "নতুন আগে" : "Newest first"}</option>
                <option value="oldest">{bn ? "পুরনো আগে" : "Oldest first"}</option>
              </select>
            </div>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-[14px] p-8 flex flex-col items-center gap-3 text-center">
              <p className="font-bold text-[#09283C] text-[18px]">
                {bn ? "কোনো সার্কুলার মেলেনি" : "No circulars match"}
              </p>
              <p className="text-[#64748B] text-[14px]">
                {selectedCategory === "saved"
                  ? bn
                    ? "এখনো কোনো সার্কুলার সংরক্ষণ করা হয়নি, অথবা সংরক্ষিতগুলোর মেয়াদ শেষ"
                    : "You have not saved any circulars yet, or your saved circulars have closed"
                  : bn
                    ? "খোঁজ বা ফিল্টার বদলে দেখুন, অথবা সব পরিষ্কার করে আবার শুরু করুন"
                    : "Try a different search or filter, or clear everything and start again"}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-5 rounded-[10px] cursor-pointer"
                >
                  {bn ? "সব ফিল্টার পরিষ্কার করুন" : "Clear all filters"}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredJobs.map((job) => {
                const expired = isExpired(job, now);
                const window_ = deadlineWindow(job, now);
                const days = daysUntilDeadline(job, now);
                return (
                  <article
                    key={job.id}
                    className={`bg-white border rounded-[14px] p-5 flex flex-col gap-3 shadow-xs ${
                      expired
                        ? "border-[#FECACA] opacity-80"
                        : "border-[#E2E8F0]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-[#F5F8FA] text-[#09283C] font-bold text-[12px] px-2.5 py-1 rounded-[6px]">
                        {bn ? job.category : job.categoryEn}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold text-[11px] px-2.5 py-1 rounded-[6px] ${
                            expired
                              ? "bg-[#FEF2F2] text-[#DC2626]"
                              : "bg-[#E6F5F2] text-[#008A78]"
                          }`}
                        >
                          {expired
                            ? bn
                              ? "মেয়াদ শেষ — বন্ধ"
                              : "Closed"
                            : bn
                              ? "আবেদন চলছে"
                              : "Open"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-[#09283C] text-[20px]">
                        {bn ? job.title : job.titleEn}
                      </h3>
                      <p className="text-[#64748B] text-[15px] mt-0.5">
                        {bn
                          ? `${job.organization} · ${job.location}`
                          : `${job.organizationEn} · ${job.locationEn}`}
                      </p>
                    </div>

                    <div className="bg-[#E2E8F0] h-px w-full" />
                    <p className="text-[#10283D] text-[14px]">
                      {bn ? job.qualification : job.qualificationEn}
                    </p>
                    {(bn ? job.vacancy : job.vacancyEn) && (
                      <p className="text-[#64748B] text-[14px] font-bold">
                        {bn ? `শূন্যপদ: ${job.vacancy}` : `Vacancy: ${job.vacancyEn}`}
                      </p>
                    )}
                    <p className={`font-bold text-[14px] ${expired ? "text-[#DC2626]" : "text-[#008A78]"}`}>
                      {formatDeadline(job, lang)}
                      {" · "}
                      {bn ? WINDOW_LABELS[window_].bn : WINDOW_LABELS[window_].en}
                      {!expired && days !== null && days > 0
                        ? bn
                          ? ` (${toBengaliDigits(days)} দিন বাকি)`
                          : ` (${days} days left)`
                        : ""}
                    </p>

                    <div className="flex flex-wrap gap-2.5 mt-auto pt-2">
                      <a
                        href={job.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] hover:bg-[#10283D]"
                      >
                        {bn ? "সার্কুলার দেখুন" : "View circular"}
                      </a>
                      <button
                        type="button"
                        onClick={() => openDetail(job)}
                        className="bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#F5F8FA]"
                      >
                        {bn ? "বিস্তারিত" : "Details"}
                      </button>
                      {saveButton(job, expired)}
                      {!expired && (
                        <button
                          type="button"
                          onClick={() =>
                            openBooking(
                              bn
                                ? `${job.organization} — ${job.title} আবেদন সহায়তা`
                                : `${job.organizationEn} — ${job.titleEn} application help`
                            )
                          }
                          className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                        >
                          {bn ? "আবেদন সহায়তা নিন" : "Get application help"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {detailJob && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={closeDetail}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-detail-title"
            className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-[520px] w-full p-6 shadow-xl flex flex-col gap-3.5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 id="job-detail-title" className="text-[20px] font-bold text-[#09283C]">
                {bn ? detailJob.title : detailJob.titleEn}
              </h2>
              <button
                ref={detailCloseRef}
                type="button"
                onClick={closeDetail}
                aria-label={bn ? "বন্ধ করুন" : "Close"}
                className="text-[#64748B] hover:text-[#09283C] cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#E6F5F2] border border-[#BFE8DF] px-3 py-2.5 rounded-[10px] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#008A78] shrink-0 mt-0.5" />
              <p className="text-[#065F54] text-[13px] font-medium">
                {bn
                  ? "আবেদনের আগে অফিসিয়াল সার্কুলারে যোগ্যতা ও শেষ তারিখ যাচাই করুন"
                  : "Check eligibility and deadline in the official circular before applying"}
              </p>
            </div>
            <dl className="flex flex-col gap-2 text-[14px]">
              {[
                [bn ? "প্রতিষ্ঠান" : "Organization", bn ? detailJob.organization : detailJob.organizationEn],
                [bn ? "ধরণ" : "Type", bn ? detailJob.category : detailJob.categoryEn],
                [bn ? "বিভাগ" : "Department", bn ? detailJob.department : detailJob.departmentEn],
                [bn ? "স্থান" : "Location", bn ? detailJob.location : detailJob.locationEn],
                [bn ? "যোগ্যতা" : "Qualification", bn ? detailJob.qualification : detailJob.qualificationEn],
                [bn ? "অভিজ্ঞতা" : "Experience", bn ? detailJob.experience : detailJob.experienceEn],
                ...(detailJob.vacancy ? [[bn ? "শূন্যপদ" : "Vacancy", bn ? detailJob.vacancy : detailJob.vacancyEn ?? detailJob.vacancy]] : []),
                [
                  bn ? "শেষ তারিখ" : "Deadline",
                  `${formatDeadline(detailJob, lang)} · ${
                    bn
                      ? WINDOW_LABELS[deadlineWindow(detailJob, now)].bn
                      : WINDOW_LABELS[deadlineWindow(detailJob, now)].en
                  }`,
                ],
                [
                  bn ? "অবস্থা" : "Status",
                  isExpired(detailJob, now)
                    ? bn
                      ? "মেয়াদ শেষ — বন্ধ"
                      : "Closed"
                    : bn
                      ? "আবেদন চলছে"
                      : "Open",
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="font-bold text-[#64748B] min-w-[110px]">{label}</dt>
                  <dd className="text-[#10283D]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={detailJob.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] hover:bg-[#10283D]"
              >
                {bn ? "অফিসিয়াল সার্কুলার" : "Official circular"}
              </a>
              {saveButton(detailJob, isExpired(detailJob, now))}
              {!isExpired(detailJob, now) && (
                <button
                  type="button"
                  onClick={() => {
                    closeDetail();
                    openBooking(
                      bn
                        ? `${detailJob.organization} — ${detailJob.title} আবেদন সহায়তা`
                        : `${detailJob.organizationEn} — ${detailJob.titleEn} application help`
                    );
                  }}
                  className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                >
                  {bn ? "সহায়তা নিন" : "Get help"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
