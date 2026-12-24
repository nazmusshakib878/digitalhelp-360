"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Mic,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

type Job = {
  id: string;
  title: string;
  titleEn: string;
  category: "সরকারি" | "বেসরকারি" | "ব্যাংক";
  categoryEn: "Government" | "Private" | "Bank";
  department: "আইটি ও সফটওয়্যার" | "প্রশাসন ও অফিস" | "ব্যাংকিং ও হিসাব";
  qualificationLevel: "স্নাতক" | "HSC" | "ডিপ্লোমা";
  qualification: string;
  qualificationEn: string;
  organization: string;
  organizationEn: string;
  location: "ঢাকা" | "রাজশাহী" | "খুলনা" | "রিমোট";
  locationEn: string;
  experience: "নতুনদের জন্য" | "১–৩ বছর";
  deadline: string;
  deadlineEn: string;
  deadlineWindow: "এই সপ্তাহে" | "এই মাসে" | "মেয়াদ শেষ";
  eligibilityMatch?: string;
  eligibilityMatchEn?: string;
  status: "featured" | "active" | "expired";
  postedOrder: number;
};

const JOBS: Job[] = [
  {
    id: "junior-software-assistant",
    title: "জুনিয়র সফটওয়্যার সহকারী",
    titleEn: "Junior Software Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "আইটি ও সফটওয়্যার",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: CSE বা সমমানের বিষয়ে স্নাতক",
    qualificationEn: "Qualification: B.Sc in CSE or equivalent",
    organization: "জনপথ প্রযুক্তি ল্যাব",
    organizationEn: "Janapath Tech Lab",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "নতুনদের জন্য",
    deadline: "শেষ তারিখ: ১৫ জানুয়ারি ২০২৭",
    deadlineEn: "Deadline: 15 Jan 2027",
    deadlineWindow: "এই মাসে",
    eligibilityMatch: "যোগ্যতা মিলেছে (৯০%)",
    eligibilityMatchEn: "Eligible Match (90%)",
    status: "featured",
    postedOrder: 1,
  },
  {
    id: "bank-probationary-officer",
    title: "প্রবেশনারি অফিসার (ডেমো)",
    titleEn: "Probationary Officer (Demo)",
    category: "ব্যাংক",
    categoryEn: "Bank",
    department: "ব্যাংকিং ও হিসাব",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: যেকোনো বিষয়ে স্নাতকোত্তর বা ৪ বছর মেয়াদি স্নাতক",
    qualificationEn: "Qualification: Masters or 4-year Honours",
    organization: "পদ্মা বাণিজ্যিক ব্যাংক (নমুনা)",
    organizationEn: "Padma Commercial Bank (Sample)",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "নতুনদের জন্য",
    deadline: "শেষ তারিখ: ২২ জানুয়ারি ২০২৭",
    deadlineEn: "Deadline: 22 Jan 2027",
    deadlineWindow: "এই মাসে",
    eligibilityMatch: "যোগ্যতা মিলেছে (৮৫%)",
    eligibilityMatchEn: "Eligible Match (85%)",
    status: "featured",
    postedOrder: 2,
  },
  {
    id: "data-entry-assistant",
    title: "ডেটা এন্ট্রি সহকারী",
    titleEn: "Data Entry Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "প্রশাসন ও অফিস",
    qualificationLevel: "HSC",
    qualification: "যোগ্যতা: HSC বা সমমান; বাংলা টাইপিং",
    qualificationEn: "Qualification: HSC or equivalent; Bangla typing",
    organization: "সবুজপথ গবেষণা কেন্দ্র",
    organizationEn: "Sabujpath Research Center",
    location: "রাজশাহী",
    locationEn: "Rajshahi",
    experience: "নতুনদের জন্য",
    deadline: "শেষ তারিখ: ২০ জানুয়ারি ২০২৭",
    deadlineEn: "Deadline: 20 Jan 2027",
    deadlineWindow: "এই সপ্তাহে",
    status: "active",
    postedOrder: 3,
  },
  {
    id: "it-support-assistant",
    title: "আইটি সাপোর্ট সহকারী",
    titleEn: "IT Support Assistant",
    category: "সরকারি",
    categoryEn: "Government",
    department: "আইটি ও সফটওয়্যার",
    qualificationLevel: "ডিপ্লোমা",
    qualification: "যোগ্যতা: কম্পিউটার বিষয়ে ডিপ্লোমা",
    qualificationEn: "Qualification: Diploma in Computer",
    organization: "উদয়ন জনসেবা অধিদপ্তর",
    organizationEn: "Udayan Public Service Dept.",
    location: "খুলনা",
    locationEn: "Khulna",
    experience: "১–৩ বছর",
    deadline: "শেষ তারিখ: ২৫ জানুয়ারি ২০২৭",
    deadlineEn: "Deadline: 25 Jan 2027",
    deadlineWindow: "এই মাসে",
    eligibilityMatch: "যোগ্যতা মিলেছে (৭৮%)",
    eligibilityMatchEn: "Eligible Match (78%)",
    status: "active",
    postedOrder: 4,
  },
  {
    id: "office-assistant",
    title: "অফিস সহকারী",
    titleEn: "Office Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "প্রশাসন ও অফিস",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: স্নাতক বা সমমান",
    qualificationEn: "Qualification: Bachelor's or equivalent",
    organization: "নকশা উন্নয়ন সংস্থা",
    organizationEn: "Naksha Development Org",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "১–৩ বছর",
    deadline: "শেষ তারিখ: ১৫ ডিসেম্বর ২০২৬",
    deadlineEn: "Deadline: 15 Dec 2026",
    deadlineWindow: "মেয়াদ শেষ",
    status: "expired",
    postedOrder: 5,
  },
];

const CATEGORIES = [
  "সব চাকরি",
  "সরকারি",
  "বেসরকারি",
  "ব্যাংক চাকরি",
  "ফিচার্ড",
  "সাম্প্রতিক",
  "আমার যোগ্যতার সাথে মেলে",
] as const;
type Category = (typeof CATEGORIES)[number];

export default function JobsPage() {
  const { lang, openBooking, savedJobIds, toggleSaveJob, showToast } = useApp();
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiQuery, setAiQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("সব চাকরি");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedQuals, setSelectedQuals] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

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
    setSelectedCategory("সব চাকরি");
    setSelectedTypes([]);
    setSelectedQuals([]);
    setSelectedLocations([]);
    setSelectedExperiences([]);
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = JOBS.filter((job) => {
      if (q) {
        const haystack =
          `${job.title} ${job.titleEn} ${job.organization} ${job.qualification} ${job.location}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (selectedCategory === "সরকারি" && job.category !== "সরকারি") return false;
      if (selectedCategory === "বেসরকারি" && job.category !== "বেসরকারি") return false;
      if (selectedCategory === "ব্যাংক চাকরি" && job.category !== "ব্যাংক") return false;
      if (selectedCategory === "ফিচার্ড" && job.status !== "featured") return false;
      if (selectedCategory === "আমার যোগ্যতার সাথে মেলে" && !job.eligibilityMatch)
        return false;

      if (selectedTypes.length > 0 && !selectedTypes.includes(job.category))
        return false;
      if (
        selectedQuals.length > 0 &&
        !selectedQuals.includes(job.qualificationLevel)
      )
        return false;
      if (selectedLocations.length > 0 && !selectedLocations.includes(job.location))
        return false;
      if (
        selectedExperiences.length > 0 &&
        !selectedExperiences.includes(job.experience)
      )
        return false;
      return true;
    });

    return [...list].sort((a, b) =>
      sortOrder === "newest"
        ? a.postedOrder - b.postedOrder
        : b.postedOrder - a.postedOrder
    );
  }, [
    searchQuery,
    selectedCategory,
    selectedTypes,
    selectedQuals,
    selectedLocations,
    selectedExperiences,
    sortOrder,
  ]);

  const toBengaliDigits = (num: number) =>
    String(num).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Hero */}
      <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#E6F5F2] text-[#008A78] p-2.5 rounded-[10px]">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="font-[var(--font-inter)] font-bold text-[#008A78] text-[12px] uppercase tracking-wider">
            OPPORTUNITY FINDER / JOBS
          </span>
        </div>
        <div>
          <h1 className="font-bold text-[#09283C] text-[30px] sm:text-[36px]">
            {lang === "bn" ? "চাকরি খুঁজুন" : "Find Jobs"}
          </h1>
          <p className="text-[#64748B] text-[16px] mt-1">
            {lang === "bn"
              ? "সরকারি, বেসরকারি ও ব্যাংক চাকরি দেখুন। প্রয়োজন হলে আবেদন সহায়তা নিন।"
              : "Browse government, private, and bank jobs. Get application assistance when needed."}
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
              placeholder={
                lang === "bn"
                  ? "পদ, প্রতিষ্ঠান বা দক্ষতা দিয়ে খুঁজুন..."
                  : "Search by role, organization, or skill..."
              }
              className="w-full min-h-[48px] bg-[#F5F8FA] border border-[#E2E8F0] rounded-[10px] pl-11 pr-12 text-[16px] focus:outline-none focus:border-[#008A78]"
            />
            <button
              type="button"
              onClick={() =>
                showToast(
                  lang === "bn"
                    ? "ভয়েস সার্চ: অনুগ্রহ করে টাইপ করে খুঁজুন"
                    : "Voice search: please type to search"
                )
              }
              className="absolute right-2 p-2 text-[#008A78] hover:bg-[#E6F5F2] rounded-[8px] cursor-pointer"
              aria-label="Voice Search"
            >
              <Mic className="w-5 h-5" />
            </button>
          </div>
          <button
            type="submit"
            className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[48px] px-6 rounded-[10px] cursor-pointer"
          >
            {lang === "bn" ? "খুঁজুন" : "Search"}
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!aiQuery.trim()) return;
            setSearchInput(aiQuery);
            setSearchQuery(aiQuery);
          }}
          className="bg-[#F5F8FA] border border-[#E2E8F0] rounded-[12px] p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#008A78] px-1">
            <Sparkles className="w-4 h-4" />
            {lang === "bn" ? "AI দিয়ে খুঁজুন:" : "AI Search:"}
          </span>
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder={
              lang === "bn"
                ? "যেমন: ঢাকায় নতুনদের জন্য আইটি চাকরি"
                : "e.g., Entry-level IT jobs in Dhaka"
            }
            className="flex-1 min-h-[44px] bg-white border border-[#E2E8F0] rounded-[8px] px-3 text-[15px]"
          />
          <button
            type="submit"
            className="bg-[#09283C] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[8px] cursor-pointer"
          >
            {lang === "bn" ? "AI সাজেশন" : "Ask AI"}
          </button>
        </form>
      </section>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`min-h-[44px] px-4 rounded-[10px] text-[14px] font-bold cursor-pointer transition-colors ${
              selectedCategory === category
                ? "bg-[#008A78] text-white"
                : "bg-white border border-[#E2E8F0] text-[#10283D] hover:bg-[#E6F5F2]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Demo Warning */}
      <div className="bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 rounded-[10px] flex items-center gap-2.5">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" />
        <p className="text-[#92400E] text-[14px] font-medium">
          {lang === "bn"
            ? "সব বিজ্ঞপ্তি ডেমো; কোনো নমুনাকে বাস্তব সুযোগ হিসেবে ব্যবহার করবেন না।"
            : "All listings are demos; do not treat any sample as a real opportunity."}
        </p>
      </div>

      {/* Filters + Results */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((p) => !p)}
          className="lg:hidden w-full bg-white border border-[#E2E8F0] rounded-[12px] min-h-[44px] px-4 font-bold text-[#09283C] flex items-center justify-between cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            {lang === "bn" ? "ফিল্টার অপশন" : "Filter Options"}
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
              {lang === "bn" ? "ফিল্টার" : "Filters"}
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[13px] font-bold text-[#008A78] hover:underline cursor-pointer"
            >
              {lang === "bn" ? "মুছুন" : "Reset"}
            </button>
          </div>
          <div className="bg-[#E2E8F0] h-px w-full" />

          <div>
            <p className="font-bold text-[#10283D] text-[14px] mb-2">চাকরির ধরণ</p>
            {(["সরকারি", "বেসরকারি", "ব্যাংক"] as const).map((t) => (
              <label key={t} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(t)}
                  onChange={() => toggleFilter(t, selectedTypes, setSelectedTypes)}
                  className="size-4 accent-[#008A78]"
                />
                <span className="text-[#64748B] text-[14px]">{t}</span>
              </label>
            ))}
          </div>

          <div className="bg-[#E2E8F0] h-px w-full" />
          <div>
            <p className="font-bold text-[#10283D] text-[14px] mb-2">যোগ্যতা</p>
            {(["স্নাতক", "HSC", "ডিপ্লোমা"] as const).map((q) => (
              <label key={q} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedQuals.includes(q)}
                  onChange={() => toggleFilter(q, selectedQuals, setSelectedQuals)}
                  className="size-4 accent-[#008A78]"
                />
                <span className="text-[#64748B] text-[14px]">{q}</span>
              </label>
            ))}
          </div>

          <div className="bg-[#E2E8F0] h-px w-full" />
          <div>
            <p className="font-bold text-[#10283D] text-[14px] mb-2">কাজের স্থান</p>
            {(["ঢাকা", "রাজশাহী", "খুলনা", "রিমোট"] as const).map((loc) => (
              <label key={loc} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(loc)}
                  onChange={() =>
                    toggleFilter(loc, selectedLocations, setSelectedLocations)
                  }
                  className="size-4 accent-[#008A78]"
                />
                <span className="text-[#64748B] text-[14px]">{loc}</span>
              </label>
            ))}
          </div>

          <div className="bg-[#E2E8F0] h-px w-full" />
          <div>
            <p className="font-bold text-[#10283D] text-[14px] mb-2">অভিজ্ঞতা</p>
            {(["নতুনদের জন্য", "১–৩ বছর"] as const).map((exp) => (
              <label key={exp} className="flex items-center gap-2 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedExperiences.includes(exp)}
                  onChange={() =>
                    toggleFilter(exp, selectedExperiences, setSelectedExperiences)
                  }
                  className="size-4 accent-[#008A78]"
                />
                <span className="text-[#64748B] text-[14px]">{exp}</span>
              </label>
            ))}
          </div>
        </aside>

        <section className="flex-1 flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#09283C] text-[20px]">
              {lang === "bn"
                ? `${toBengaliDigits(filteredJobs.length)}টি নমুনা সুযোগ`
                : `${filteredJobs.length} Sample Opportunities`}
            </h2>
            <button
              type="button"
              onClick={() =>
                setSortOrder((p) => (p === "newest" ? "oldest" : "newest"))
              }
              className="bg-white border border-[#E2E8F0] text-[#09283C] font-bold text-[13px] min-h-[36px] px-3 rounded-[8px] cursor-pointer"
            >
              {sortOrder === "newest" ? "নতুন আগে" : "পুরনো আগে"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map((job) => {
              const isExpired = job.status === "expired";
              const isFeatured = job.status === "featured";
              return (
                <article
                  key={job.id}
                  className={`bg-white border rounded-[14px] p-5 flex flex-col gap-3 shadow-xs ${
                    isFeatured
                      ? "border-[#20C8AB]"
                      : isExpired
                      ? "border-[#FECACA]"
                      : "border-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-[#F5F8FA] text-[#09283C] font-bold text-[12px] px-2.5 py-1 rounded-[6px]">
                      {lang === "bn" ? job.category : job.categoryEn}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {job.eligibilityMatch && !isExpired && (
                        <span className="inline-flex items-center gap-1 bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0] font-bold text-[11px] px-2 py-1 rounded-[6px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {lang === "bn" ? job.eligibilityMatch : job.eligibilityMatchEn}
                        </span>
                      )}
                      <span
                        className={`font-bold text-[11px] px-2.5 py-1 rounded-[6px] ${
                          isFeatured
                            ? "bg-[#E6F5F2] text-[#008A78]"
                            : isExpired
                            ? "bg-[#FEF2F2] text-[#DC2626]"
                            : "bg-[#F5F8FA] text-[#64748B]"
                        }`}
                      >
                        {isFeatured ? "ফিচার্ড" : isExpired ? "মেয়াদ শেষ" : "সক্রিয়"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-[#09283C] text-[20px]">
                      {lang === "bn" ? job.title : job.titleEn}
                    </h3>
                    <p className="text-[#64748B] text-[15px] mt-0.5">
                      {lang === "bn"
                        ? `${job.organization} · ${job.location}`
                        : `${job.organizationEn} · ${job.locationEn}`}
                    </p>
                  </div>

                  <div className="bg-[#E2E8F0] h-px w-full" />
                  <p className="text-[#10283D] text-[14px]">
                    {lang === "bn" ? job.qualification : job.qualificationEn}
                  </p>
                  <p
                    className={`font-bold text-[14px] ${
                      isExpired ? "text-[#DC2626]" : "text-[#008A78]"
                    }`}
                  >
                    {lang === "bn" ? job.deadline : job.deadlineEn}
                  </p>

                  <div className="flex flex-wrap gap-2.5 mt-auto pt-2">
                    <button
                      type="button"
                      onClick={() => toggleSaveJob(job.id)}
                      className="bg-[#F5F8FA] border border-[#E2E8F0] text-[#09283C] font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer hover:bg-[#E6F5F2]"
                    >
                      {savedJobIds.includes(job.id) ? "সংরক্ষিত" : "সংরক্ষণ করুন"}
                    </button>
                    {!isExpired && (
                      <button
                        type="button"
                        onClick={() =>
                          openBooking(`${job.title} — আবেদন সহায়তা`)
                        }
                        className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                      >
                        আবেদন সহায়তা নিন
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
