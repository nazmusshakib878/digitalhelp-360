// Sample/demo job listings shared by the jobs page and the account page.
// These are NOT real vacancies: organisations are sample names and every
// listing must be presented as a demo. Expiry is derived at runtime from
// `deadlineDate` (see @/lib/job-search), never from a stored status flag.

export type Job = {
  id: string;
  title: string;
  titleEn: string;
  category: "সরকারি" | "বেসরকারি" | "ব্যাংক";
  categoryEn: "Government" | "Private" | "Bank";
  department: "আইটি ও সফটওয়্যার" | "প্রশাসন ও অফিস" | "ব্যাংকিং ও হিসাব";
  departmentEn: string;
  qualificationLevel: "স্নাতক" | "HSC" | "ডিপ্লোমা";
  qualification: string;
  qualificationEn: string;
  organization: string;
  organizationEn: string;
  location: "ঢাকা" | "রাজশাহী" | "খুলনা" | "রিমোট";
  locationEn: string;
  experience: "নতুনদের জন্য" | "১–৩ বছর";
  experienceEn: string;
  /** ISO date (YYYY-MM-DD); expiry and deadline window derive from this. */
  deadlineDate: string;
  /** ISO date (YYYY-MM-DD) the sample was posted; drives Recent + sorting. */
  postedDate: string;
  status: "featured" | "active";
};

export const SAMPLE_JOBS: Job[] = [
  {
    id: "junior-software-assistant",
    title: "জুনিয়র সফটওয়্যার সহকারী",
    titleEn: "Junior Software Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "আইটি ও সফটওয়্যার",
    departmentEn: "IT and Software",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: CSE বা সমমানের বিষয়ে স্নাতক",
    qualificationEn: "Qualification: BSc in CSE or equivalent",
    organization: "জনপথ প্রযুক্তি ল্যাব",
    organizationEn: "Janapath Tech Lab",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "নতুনদের জন্য",
    experienceEn: "Entry level",
    deadlineDate: "2027-01-15",
    postedDate: "2026-12-27",
    status: "featured",
  },
  {
    id: "bank-probationary-officer",
    title: "প্রবেশনারি অফিসার (ডেমো)",
    titleEn: "Probationary Officer (Demo)",
    category: "ব্যাংক",
    categoryEn: "Bank",
    department: "ব্যাংকিং ও হিসাব",
    departmentEn: "Banking and Accounts",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: যেকোনো বিষয়ে স্নাতকোত্তর বা ৪ বছর মেয়াদি স্নাতক",
    qualificationEn: "Qualification: Masters or 4-year Honours",
    organization: "পদ্মা বাণিজ্যিক ব্যাংক (নমুনা)",
    organizationEn: "Padma Commercial Bank (Sample)",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "নতুনদের জন্য",
    experienceEn: "Entry level",
    deadlineDate: "2027-01-22",
    postedDate: "2026-12-26",
    status: "featured",
  },
  {
    id: "data-entry-assistant",
    title: "ডেটা এন্ট্রি সহকারী",
    titleEn: "Data Entry Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "প্রশাসন ও অফিস",
    departmentEn: "Administration and Office",
    qualificationLevel: "HSC",
    qualification: "যোগ্যতা: HSC বা সমমান; বাংলা টাইপিং",
    qualificationEn: "Qualification: HSC or equivalent; Bangla typing",
    organization: "সবুজপথ গবেষণা কেন্দ্র",
    organizationEn: "Sabujpath Research Center",
    location: "রাজশাহী",
    locationEn: "Rajshahi",
    experience: "নতুনদের জন্য",
    experienceEn: "Entry level",
    deadlineDate: "2027-01-20",
    postedDate: "2026-12-24",
    status: "active",
  },
  {
    id: "it-support-assistant",
    title: "আইটি সাপোর্ট সহকারী",
    titleEn: "IT Support Assistant",
    category: "সরকারি",
    categoryEn: "Government",
    department: "আইটি ও সফটওয়্যার",
    departmentEn: "IT and Software",
    qualificationLevel: "ডিপ্লোমা",
    qualification: "যোগ্যতা: কম্পিউটার বিষয়ে ডিপ্লোমা",
    qualificationEn: "Qualification: Diploma in Computer",
    organization: "উদয়ন জনসেবা অধিদপ্তর",
    organizationEn: "Udayan Public Service Department",
    location: "খুলনা",
    locationEn: "Khulna",
    experience: "১–৩ বছর",
    experienceEn: "1-3 years",
    deadlineDate: "2027-01-25",
    postedDate: "2026-12-20",
    status: "active",
  },
  {
    id: "office-assistant",
    title: "অফিস সহকারী",
    titleEn: "Office Assistant",
    category: "বেসরকারি",
    categoryEn: "Private",
    department: "প্রশাসন ও অফিস",
    departmentEn: "Administration and Office",
    qualificationLevel: "স্নাতক",
    qualification: "যোগ্যতা: স্নাতক বা সমমান",
    qualificationEn: "Qualification: Bachelor degree or equivalent",
    organization: "নকশা উন্নয়ন সংস্থা",
    organizationEn: "Naksha Development Organization",
    location: "ঢাকা",
    locationEn: "Dhaka",
    experience: "১–৩ বছর",
    experienceEn: "1-3 years",
    deadlineDate: "2026-12-15",
    postedDate: "2026-12-10",
    status: "active",
  },
];
