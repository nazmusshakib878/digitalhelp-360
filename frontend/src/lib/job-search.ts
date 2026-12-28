// Pure helpers for job search, expiry and deadline windows.
// No React, no DOM, no I/O — unit-testable in isolation.

export type SearchableJob = {
  id?: string;
  title?: string;
  titleEn?: string;
  category?: string;
  categoryEn?: string;
  department?: string;
  departmentEn?: string;
  qualificationLevel?: string;
  qualification?: string;
  qualificationEn?: string;
  organization?: string;
  organizationEn?: string;
  location?: string;
  locationEn?: string;
  experience?: string;
  experienceEn?: string;
  deadlineDate?: string;
  postedDate?: string;
};

/** Lowercase and split on anything that is not a letter or digit (bn + en). */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

// Cross-language / spelling synonyms so e.g. "bank job", "Dhaka" and
// "ঢাকায় ব্যাংক" all match the same listing. Each group is interchangeable.
const SYNONYM_GROUPS: string[][] = [
  ["bank", "ব্যাংক", "ব্যাংকিং", "banking"],
  ["job", "jobs", "চাকরি", "vacancy", "circular", "নিয়োগ", "নিয়োগ"],
  ["dhaka", "ঢাকা", "ঢাকায়", "ঢাকায়"],
  ["khulna", "খুলনা", "খুলনায়", "খুলনায়"],
  ["rajshahi", "রাজশাহী", "রাজশাহীতে"],
  ["remote", "রিমোট", "অনলাইন", "online"],
  ["government", "govt", "সরকারি", "সরকারী"],
  ["private", "বেসরকারি", "বেসরকারী"],
  ["it", "আইটি", "software", "সফটওয়্যার", "সফটওয়্যার", "computer", "কম্পিউটার"],
  ["entry", "fresher", "freshers", "নতুনদের", "নতুন", "junior", "জুনিয়র", "জুনিয়র"],
  ["graduate", "bachelor", "honours", "স্নাতক", "bsc", "degree"],
  ["masters", "স্নাতকোত্তর"],
  ["diploma", "ডিপ্লোমা"],
  ["hsc", "এইচএসসি"],
  ["officer", "অফিসার"],
  ["assistant", "সহকারী"],
  ["office", "অফিস", "administration", "প্রশাসন"],
  ["accounts", "accounting", "হিসাব"],
  ["data", "ডেটা"],
  ["support", "সাপোর্ট"],
  ["experience", "অভিজ্ঞতা"],
];

const SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const set = new Set(group);
  for (const word of group) SYNONYMS.set(word, set);
}

// Words that describe every listing; present in the haystack so a generic
// query like "bank job" does not fail on the word "job".
const GENERIC_KEYWORDS = "job jobs চাকরি vacancy circular নিয়োগ";

function haystackTokens(job: SearchableJob): string[] {
  const fields = [
    job.title,
    job.titleEn,
    job.category,
    job.categoryEn,
    job.department,
    job.departmentEn,
    job.qualificationLevel,
    job.qualification,
    job.qualificationEn,
    job.organization,
    job.organizationEn,
    job.location,
    job.locationEn,
    job.experience,
    job.experienceEn,
    GENERIC_KEYWORDS,
  ];
  return tokenize(fields.filter(Boolean).join(" "));
}

function tokenMatches(token: string, haystack: string[]): boolean {
  const variants = SYNONYMS.get(token) ?? new Set([token]);
  return haystack.some((word) => {
    for (const variant of variants) {
      if (word === variant) return true;
      // Prefix match for longer Latin tokens ("bank" in "banking" style,
      // "soft" -> "software"); exact-only for short/Bengali tokens.
      if (/^[a-z]{3,}$/.test(variant) && word.startsWith(variant)) return true;
      if (/^[a-z]{3,}$/.test(word) && variant.startsWith(word)) return true;
    }
    return false;
  });
}

/** Number of query tokens that match this job (for ranking/suggestions). */
export function scoreJob(job: SearchableJob, query: string): number {
  const tokens = tokenize(query);
  if (tokens.length === 0) return 0;
  const haystack = haystackTokens(job);
  return tokens.filter((t) => tokenMatches(t, haystack)).length;
}

/** True when every token of the query matches somewhere on the job. */
export function matchesJob(job: SearchableJob, query: string): boolean {
  const tokens = tokenize(query);
  if (tokens.length === 0) return true;
  return scoreJob(job, query) === tokens.length;
}

export function searchJobs<T extends SearchableJob>(jobs: T[], query: string): T[] {
  return jobs.filter((job) => matchesJob(job, query));
}

/** Jobs matching at least one token, best score first (AI suggestions). */
export function suggestJobs<T extends SearchableJob>(jobs: T[], query: string): T[] {
  return jobs
    .map((job) => ({ job, score: scoreJob(job, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.job);
}

// --- Deadline / expiry -------------------------------------------------------

/** Parse an ISO date (YYYY-MM-DD) as a local calendar date; null if invalid. */
export function parseDeadline(value: string | undefined | null): Date | null {
  if (!value) return null;
  const m = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) {
    const fallback = new Date(value);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole days from `now` until the deadline date; negative once passed. */
export function daysUntilDeadline(
  jobOrDate: SearchableJob | string,
  now: Date = new Date()
): number | null {
  const raw = typeof jobOrDate === "string" ? jobOrDate : jobOrDate.deadlineDate;
  const deadline = parseDeadline(raw);
  if (!deadline) return null;
  const ms = startOfDay(deadline).getTime() - startOfDay(now).getTime();
  return Math.round(ms / 86_400_000);
}

/** Expired once the deadline date has fully passed (deadline day still open). */
export function isExpired(
  jobOrDate: SearchableJob | string,
  now: Date = new Date()
): boolean {
  const days = daysUntilDeadline(jobOrDate, now);
  return days !== null && days < 0;
}

export type DeadlineWindow = "expired" | "today" | "thisWeek" | "thisMonth" | "later";

/** Dynamic window derived from the actual deadline date, never stored. */
export function deadlineWindow(
  jobOrDate: SearchableJob | string,
  now: Date = new Date()
): DeadlineWindow {
  const days = daysUntilDeadline(jobOrDate, now);
  if (days === null) return "later";
  if (days < 0) return "expired";
  if (days === 0) return "today";
  if (days <= 7) return "thisWeek";
  if (days <= 31) return "thisMonth";
  return "later";
}

/** IDs of the `count` most recently posted jobs (drives the Recent filter). */
export function recentJobIds<T extends SearchableJob & { id: string }>(
  jobs: T[],
  count = 3
): Set<string> {
  const sorted = [...jobs].sort((a, b) => {
    const da = parseDeadline(a.postedDate)?.getTime() ?? 0;
    const db = parseDeadline(b.postedDate)?.getTime() ?? 0;
    return db - da;
  });
  return new Set(sorted.slice(0, count).map((j) => j.id));
}
