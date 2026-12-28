export type ServiceAccent = "teal" | "blue" | "purple" | "amber" | "navy";

export type ServiceItem = {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  accent: ServiceAccent;
  href: string;
  actionType: "link" | "book";
};

export const SERVICES: ServiceItem[] = [
  {
    id: "career-job",
    titleBn: "ক্যারিয়ার ও চাকরি আবেদন সহায়তা",
    titleEn: "Career & Job Application Services",
    descBn: "সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি খুঁজে দেখা এবং নির্ভুল অনলাইন আবেদন সহায়তা।",
    descEn: "Find government and private jobs with accurate online application support.",
    accent: "teal",
    href: "/jobs",
    actionType: "link",
  },
  {
    id: "bank-job",
    titleBn: "ব্যাংক জব ও নিয়োগ পোর্টাল",
    titleEn: "Bank Job & Recruitment Portal",
    descBn: "সমন্বিত ব্যাংক পোর্টাল অ্যাকাউন্ট তৈরি, প্রোফাইল সেটআপ ও আবেদন সহায়তা।",
    descEn: "Combined bank portal account creation, profile setup, and application help.",
    accent: "blue",
    href: "/bank-jobs",
    actionType: "link",
  },
  {
    id: "cv-resume",
    titleBn: "প্রফেশনাল সিভি ও রেজুমে",
    titleEn: "Professional CV and Resume",
    descBn: "ATS-ফ্রেন্ডলি আধুনিক সিভি, রেজুমে ও কভার লেটার তৈরি ও রিভিউ সেবা।",
    descEn: "ATS-friendly modern CV, resume, and cover letter writing and review.",
    accent: "purple",
    href: "/cv-maker",
    actionType: "link",
  },
  {
    id: "bdjobs-account",
    titleBn: "Bdjobs অ্যাকাউন্ট আপডেট",
    titleEn: "Bdjobs Account Update",
    descBn: "Bdjobs প্রোফাইল সম্পূর্ণ ও হালনাগাদ করে চাকরিদাতাদের কাছে নিজেকে তুলে ধরুন।",
    descEn: "Complete and update your Bdjobs profile so employers can find you.",
    accent: "blue",
    href: "/services/bdjobs-account",
    actionType: "book",
  },
  {
    id: "linkedin-profile",
    titleBn: "LinkedIn প্রোফাইল আপডেট",
    titleEn: "LinkedIn Profile Update",
    descBn: "পেশাদার LinkedIn প্রোফাইল সাজিয়ে নিয়োগদাতাদের নজরে আসুন।",
    descEn: "Polish your LinkedIn profile to stand out to recruiters.",
    accent: "blue",
    href: "/services/linkedin-profile",
    actionType: "book",
  },
  {
    // Kept so the old combined route /services/bdjobs-linkedin keeps working.
    id: "bdjobs-linkedin",
    titleBn: "Bdjobs ও LinkedIn প্রোফাইল",
    titleEn: "Bdjobs & LinkedIn Profile Services",
    descBn: "চাকরিদাতাদের কাছে আকর্ষণীয় করে Bdjobs এবং LinkedIn প্রোফাইল অপটিমাইজেশন।",
    descEn: "Optimize your Bdjobs and LinkedIn profiles to stand out to recruiters.",
    accent: "blue",
    href: "/services/bdjobs-linkedin",
    actionType: "book",
  },
  {
    id: "xi-hsc",
    titleBn: "একাদশ ও HSC ভর্তি সহায়তা",
    titleEn: "XI & HSC Admission Assistance",
    descBn: "একাদশ শ্রেণির অনলাইন কলেজ চয়েস, নিশ্চায়ন ও মাইগ্রেশন আবেদন সহায়তা।",
    descEn: "XI class online college choice, confirmation, and migration support.",
    accent: "teal",
    href: "/admissions/xi-hsc",
    actionType: "link",
  },
  {
    id: "nu-admission",
    titleBn: "জাতীয় বিশ্ববিদ্যালয় ভর্তি",
    titleEn: "National University Admission",
    descBn: "অনার্স, ডিগ্রি ও মাস্টার্স ভর্তি ফর্ম পূরণ, রিলিজ স্লিপ ও কলেজ নির্বাচন।",
    descEn: "Honours, Degree, and Masters admission form fill-up and release slip.",
    accent: "amber",
    href: "/admissions/national-university",
    actionType: "link",
  },
  {
    id: "public-private-uni",
    titleBn: "পাবলিক ও প্রাইভেট বিশ্ববিদ্যালয় ভর্তি",
    titleEn: "Public & Private University Admission",
    descBn: "গুচ্ছ (GST), ঢাবি, রাবি ও দেশের শীর্ষ প্রাইভেট বিশ্ববিদ্যালয়ে ভর্তি আবেদন।",
    descEn: "GST, DU, RU, and top private university admission application support.",
    accent: "purple",
    href: "/admissions/public-university",
    actionType: "link",
  },
  {
    id: "scholarship-abroad",
    titleBn: "বৃত্তি ও বিদেশে পড়াশোনা সহায়তা",
    titleEn: "Scholarship & Study Abroad",
    descBn: "দেশি-বিদেশি বৃত্তি, SOP গাইডলাইন ও উচ্চশিক্ষা আবেদন প্রস্তুতি।",
    descEn: "Local and international scholarships, SOP guidance, and study abroad prep.",
    accent: "amber",
    href: "/admissions/scholarship",
    actionType: "link",
  },
  {
    id: "academic-research",
    titleBn: "একাডেমিক ও রিসার্চ গাইডলাইন",
    titleEn: "Academic & Research Guidance",
    descBn: "রিসার্চ প্রপোজাল, লিটারেচার রিভিউ ও একাডেমিক দিকনির্দেশনা।",
    descEn: "Research proposal structuring, literature review, and academic guidance.",
    accent: "navy",
    href: "/services/academic-research",
    actionType: "book",
  },
  {
    id: "thesis-data",
    titleBn: "থিসিস ফরম্যাটিং ও ডেটা অ্যানালাইসিস",
    titleEn: "Thesis Formatting & Data Analysis",
    descBn: "APA/IEEE ফরম্যাটিং, SPSS/Excel ডেটা অ্যানালাইসিস ও চার্ট তৈরি।",
    descEn: "APA/IEEE formatting, SPSS/Excel data analysis, and chart preparation.",
    accent: "purple",
    href: "/services/thesis-data",
    actionType: "book",
  },
  {
    id: "assignment-ppt",
    titleBn: "অ্যাসাইনমেন্ট ও প্রেজেন্টেশন ডিজাইন",
    titleEn: "Assignment & Presentation Design",
    descBn: "পরিচ্ছন্ন অ্যাসাইনমেন্ট ফরম্যাটিং ও আধুনিক PowerPoint প্রেজেন্টেশন ডিজাইন।",
    descEn: "Clean assignment formatting and modern PowerPoint presentation design.",
    accent: "amber",
    href: "/services/assignment-ppt",
    actionType: "book",
  },
  {
    id: "web-portfolio",
    titleBn: "ওয়েবসাইট ও পোর্টফোলিও ডেভেলপমেন্ট",
    titleEn: "Website & Portfolio Development",
    descBn: "ব্যক্তিগত পোর্টফোলিও, ব্যবসা বা প্রতিষ্ঠানের জন্য আধুনিক ওয়েবসাইট তৈরি।",
    descEn: "Modern websites for personal portfolios, businesses, or organizations.",
    accent: "blue",
    href: "/services/web-portfolio",
    actionType: "book",
  },
  {
    id: "domain-hosting",
    titleBn: "ডোমেইন ও হোস্টিং সেবা",
    titleEn: "Domain & Hosting",
    descBn: "ডোমেইন রেজিস্ট্রেশন, দ্রুতগতির হোস্টিং সেটআপ ও SSL কনফিগারেশন।",
    descEn: "Domain registration, fast hosting setup, and SSL configuration.",
    accent: "teal",
    href: "/services/domain-hosting",
    actionType: "book",
  },
  {
    id: "general-digital",
    titleBn: "সাধারণ ডিজিটাল সেবা",
    titleEn: "General Digital Services",
    descBn: "অনলাইন ফর্ম পূরণ, পিডিএফ এডিটিং, ইমেইল ও ডকুমেন্ট সংক্রান্ত সব সহায়তা।",
    descEn: "Online form fill-up, PDF editing, email, and general document support.",
    accent: "navy",
    href: "/services/general-digital",
    actionType: "book",
  },
];

/**
 * The four services highlighted at the front of the homepage and the
 * user panel (owner's instruction). Order matters: CV, Bdjobs, LinkedIn,
 * National University. Copy is truthful — no price/deadline/guarantee.
 */
export type HighlightService = {
  id: string;
  badgeBn: string;
  badgeEn: string;
  benefitBn: string;
  benefitEn: string;
  documentsHintBn: string;
  documentsHintEn: string;
  detailsHref: string;
};

export const HIGHLIGHT_SERVICES: HighlightService[] = [
  {
    id: "cv-resume",
    badgeBn: "সবচেয়ে জনপ্রিয়",
    badgeEn: "Most popular",
    benefitBn:
      "আপনার শিক্ষা ও অভিজ্ঞতা সাজিয়ে পরিষ্কার, পেশাদার ও ATS-ফ্রেন্ডলি সিভি তৈরি করে দেওয়া হয়। নিজে খসড়া বানাতে CV Maker-ও ব্যবহার করতে পারবেন।",
    benefitEn:
      "We arrange your education and experience into a clean, professional, ATS-friendly CV. You can also draft one yourself with the CV Maker.",
    documentsHintBn: "লাগবে: শিক্ষা, অভিজ্ঞতা ও দক্ষতার তথ্য; পুরোনো সিভি থাকলে সেটি",
    documentsHintEn: "Needed: education, experience and skills info; old CV if you have one",
    detailsHref: "/cv-maker",
  },
  {
    id: "bdjobs-account",
    badgeBn: "চাকরি খুঁজছেন?",
    badgeEn: "Job hunting?",
    benefitBn:
      "Bdjobs প্রোফাইলের শিক্ষা, অভিজ্ঞতা, দক্ষতা ও পছন্দের চাকরির অংশ সম্পূর্ণ ও হালনাগাদ করা হয়, যাতে চাকরিদাতারা সহজে খুঁজে পান।",
    benefitEn:
      "We complete and update your Bdjobs education, experience, skills and job preferences so employers can find you easily.",
    documentsHintBn: "লাগবে: হালনাগাদ সিভি/তথ্য ও প্রোফাইল ছবি (পাসওয়ার্ড নয়)",
    documentsHintEn: "Needed: updated CV/info and a profile photo (never your password)",
    detailsHref: "/services/bdjobs-account",
  },
  {
    id: "linkedin-profile",
    badgeBn: "পেশাদার পরিচিতি",
    badgeEn: "Professional presence",
    benefitBn:
      "LinkedIn হেডলাইন, সারসংক্ষেপ, অভিজ্ঞতা ও দক্ষতা সাজিয়ে পেশাদার প্রোফাইল তৈরি করা হয়, যাতে নিয়োগদাতাদের নজরে আসেন।",
    benefitEn:
      "We polish your LinkedIn headline, summary, experience and skills into a professional profile recruiters notice.",
    documentsHintBn: "লাগবে: প্রোফাইল লিংক (থাকলে), সিভি/তথ্য ও ছবি (পাসওয়ার্ড নয়)",
    documentsHintEn: "Needed: profile link if any, CV/info and a photo (never your password)",
    detailsHref: "/services/linkedin-profile",
  },
  {
    id: "nu-admission",
    badgeBn: "ভর্তি আবেদন",
    badgeEn: "Admission apply",
    benefitBn:
      "জাতীয় বিশ্ববিদ্যালয়ের অনার্স, ডিগ্রি ও মাস্টার্সের প্রাথমিক আবেদন, কলেজ/বিষয় চয়েস ও রিলিজ স্লিপে সহায়তা করা হয়।",
    benefitEn:
      "Help with National University Honours, Degree and Masters applications, college/subject choice and release slips.",
    documentsHintBn: "লাগবে: SSC/HSC রোল-রেজিস্ট্রেশন-ফলাফল, ছবি ও স্বাক্ষর",
    documentsHintEn: "Needed: SSC/HSC roll, registration and results, photo and signature",
    detailsHref: "/admissions/national-university",
  },
];

export type ServiceDetail = {
  /** Documents/info that are generally needed; official notice always wins. */
  documents: string[];
  /** How we help, specific to this service. */
  helpPoints: string[];
  /** One service-specific FAQ (price/deadline FAQ is added on the page). */
  faq: { q: string; a: string };
};

export const SERVICE_DETAILS: Record<string, ServiceDetail> = {
  "career-job": {
    documents: [
      "শিক্ষাগত যোগ্যতার তথ্য (পরীক্ষার নাম, বোর্ড/বিশ্ববিদ্যালয়, পাসের বছর, ফলাফল)",
      "জাতীয় পরিচয়পত্র বা জন্ম নিবন্ধনের তথ্য (বিজ্ঞপ্তি অনুযায়ী)",
      "সাম্প্রতিক ছবি ও স্বাক্ষরের স্ক্যান কপি",
      "চলমান মোবাইল নম্বর ও ইমেইল ঠিকানা",
    ],
    helpPoints: [
      "আপনার যোগ্যতা অনুযায়ী বিজ্ঞপ্তি খুঁজে দেখা ও যোগ্যতা মিলিয়ে নেওয়া",
      "অফিসিয়াল পোর্টালে নির্ভুলভাবে অনলাইন আবেদন ফর্ম পূরণে সহায়তা",
      "ছবি ও স্বাক্ষর নির্দিষ্ট মাপে প্রস্তুত করা",
      "আবেদন শেষে প্রাপ্ত তথ্য/কপি সংরক্ষণে দিকনির্দেশনা",
    ],
    faq: {
      q: "আবেদন করলেই কি চাকরি নিশ্চিত?",
      a: "না। আমরা শুধু আবেদন প্রক্রিয়ায় সহায়তা করি। নিয়োগের সিদ্ধান্ত সম্পূর্ণ সংশ্লিষ্ট কর্তৃপক্ষের; পরীক্ষা ও বাছাই প্রক্রিয়া তাদের নিয়ম অনুযায়ী হয়।",
    },
  },
  "bank-job": {
    documents: [
      "শিক্ষাগত যোগ্যতার পূর্ণ তথ্য (SSC থেকে সর্বশেষ ডিগ্রি পর্যন্ত)",
      "জাতীয় পরিচয়পত্রের তথ্য",
      "সাম্প্রতিক ছবি ও স্বাক্ষরের স্ক্যান কপি",
      "চলমান মোবাইল নম্বর ও ইমেইল ঠিকানা",
    ],
    helpPoints: [
      "সমন্বিত ব্যাংক নিয়োগ পোর্টালে অ্যাকাউন্ট ও প্রোফাইল সেটআপ",
      "প্রোফাইলের তথ্য বিজ্ঞপ্তির শর্ত অনুযায়ী মিলিয়ে নেওয়া",
      "পছন্দের পদের জন্য অনলাইন আবেদন সম্পন্ন করতে সহায়তা",
      "আবেদনের পরের ধাপ সম্পর্কে সাধারণ দিকনির্দেশনা",
    ],
    faq: {
      q: "প্রোফাইল একবার তৈরি করলে কি বারবার ব্যবহার করা যায়?",
      a: "সাধারণত একই পোর্টাল প্রোফাইল দিয়ে পরবর্তী বিজ্ঞপ্তিতেও আবেদন করা যায়, তবে প্রতিবার তথ্য হালনাগাদ আছে কি না যাচাই করে নেওয়া উচিত। পোর্টালের নিয়মই চূড়ান্ত।",
    },
  },
  "cv-resume": {
    documents: [
      "ব্যক্তিগত তথ্য ও যোগাযোগের ঠিকানা/নম্বর",
      "শিক্ষাগত যোগ্যতা ও ফলাফলের তথ্য",
      "কাজের অভিজ্ঞতা থাকলে প্রতিষ্ঠান, পদ ও সময়কাল",
      "দক্ষতা, প্রশিক্ষণ ও অর্জনের তথ্য (যদি থাকে)",
    ],
    helpPoints: [
      "আপনার তথ্য সাজিয়ে আধুনিক ও পরিষ্কার ফরম্যাটে সিভি তৈরি",
      "ATS-ফ্রেন্ডলি কাঠামোতে অভিজ্ঞতা ও দক্ষতা উপস্থাপন",
      "প্রয়োজন অনুযায়ী কভার লেটার তৈরি ও রিভিউ",
      "ওয়েবসাইটের CV Maker দিয়ে নিজে খসড়া তৈরির সুযোগ",
    ],
    faq: {
      q: "সিভিতে কি মিথ্যা বা বাড়তি তথ্য যোগ করা হয়?",
      a: "না। আপনার দেওয়া সত্য তথ্যই সুন্দরভাবে সাজানো হয়। ভুল তথ্য দিলে যাচাইয়ে সমস্যা হতে পারে, তাই সঠিক তথ্য দেওয়ার অনুরোধ রইল।",
    },
  },
  "bdjobs-account": {
    documents: [
      "হালনাগাদ সিভি বা শিক্ষা ও অভিজ্ঞতার তথ্য",
      "প্রোফাইল ছবি (পেশাদার মানের হলে ভালো)",
      "Bdjobs অ্যাকাউন্টের ইমেইল/মোবাইল (লগইন নিজে করবেন, পাসওয়ার্ড নয়)",
      "কোন ধরনের চাকরি খুঁজছেন তার ধারণা",
    ],
    helpPoints: [
      "প্রোফাইলের শিক্ষা, অভিজ্ঞতা ও দক্ষতা অংশ সম্পূর্ণ করা",
      "পছন্দের চাকরির ক্যাটাগরি ও প্রত্যাশা সাজানো",
      "ছবি ও তথ্য হালনাগাদ করে প্রোফাইল আকর্ষণীয় করা",
      "আবেদনের সময় কোন অংশে নজর দিতে হবে তার পরামর্শ",
    ],
    faq: {
      q: "আমার Bdjobs পাসওয়ার্ড কি আপনাদের দিতে হবে?",
      a: "না, পাসওয়ার্ড কাউকে দেবেন না। প্রয়োজনে আপনি নিজে লগইন করে থাকবেন, আমরা ধাপে ধাপে গাইড করব।",
    },
  },
  "linkedin-profile": {
    documents: [
      "LinkedIn প্রোফাইল লিংক (থাকলে; না থাকলে নতুন খুলতে সহায়তা)",
      "হালনাগাদ সিভি বা শিক্ষা ও অভিজ্ঞতার তথ্য",
      "পেশাদার প্রোফাইল ছবি",
      "কোন পদের জন্য প্রোফাইল সাজাতে চান তার ধারণা",
    ],
    helpPoints: [
      "হেডলাইন ও সারসংক্ষেপ (About) পেশাদারভাবে সাজানো",
      "অভিজ্ঞতা, শিক্ষা ও দক্ষতা অংশ সম্পূর্ণ করা",
      "কীওয়ার্ড যোগ করে খুঁজে পাওয়া সহজ করা",
      "প্রোফাইল হালনাগাদ রাখার সাধারণ পরামর্শ",
    ],
    faq: {
      q: "আমার LinkedIn পাসওয়ার্ড কি আপনাদের দিতে হবে?",
      a: "না, পাসওয়ার্ড কাউকে দেবেন না। প্রয়োজনে আপনি নিজে লগইন করে থাকবেন, আমরা ধাপে ধাপে গাইড করব।",
    },
  },
  "bdjobs-linkedin": {
    documents: [
      "হালনাগাদ সিভি বা শিক্ষা ও অভিজ্ঞতার তথ্য",
      "প্রোফাইল ছবি (পেশাদার মানের হলে ভালো)",
      "Bdjobs/LinkedIn অ্যাকাউন্টের তথ্য (লগইন নিজে করবেন)",
      "কোন ধরনের চাকরি খুঁজছেন তার ধারণা",
    ],
    helpPoints: [
      "প্রোফাইলের শিরোনাম, সারসংক্ষেপ ও অভিজ্ঞতা অংশ সাজানো",
      "দক্ষতা ও কীওয়ার্ড যোগ করে প্রোফাইল খুঁজে পাওয়া সহজ করা",
      "শিক্ষা, প্রশিক্ষণ ও অর্জনের অংশ সম্পূর্ণ করা",
      "প্রোফাইল হালনাগাদ রাখার সাধারণ পরামর্শ",
    ],
    faq: {
      q: "আমার পাসওয়ার্ড কি আপনাদের দিতে হবে?",
      a: "না, পাসওয়ার্ড কাউকে দেবেন না। প্রয়োজনে আপনি নিজে লগইন করে থাকবেন, আমরা ধাপে ধাপে গাইড করব।",
    },
  },
  "xi-hsc": {
    documents: [
      "SSC পরীক্ষার রোল, রেজিস্ট্রেশন ও বোর্ডের তথ্য",
      "SSC ফলাফলের তথ্য",
      "পছন্দের কলেজ ও বিভাগের তালিকা",
      "অভিভাবকসহ যোগাযোগের মোবাইল নম্বর",
    ],
    helpPoints: [
      "নম্বর ও বিভাগ অনুযায়ী কলেজ চয়েসের তালিকা সাজানো",
      "অনলাইন আবেদন ফর্ম নির্ভুলভাবে পূরণে সহায়তা",
      "নিশ্চায়ন ও মাইগ্রেশনের ধাপগুলো বুঝিয়ে দেওয়া",
      "বোর্ডের অফিসিয়াল নোটিশ অনুযায়ী সময়সূচি যাচাই",
    ],
    faq: {
      q: "কলেজ চয়েসে ভুল হলে কি ঠিক করা যায়?",
      a: "বোর্ডের নিয়ম অনুযায়ী নির্দিষ্ট সময়ের মধ্যে সংশোধন বা মাইগ্রেশনের সুযোগ থাকতে পারে। অফিসিয়াল নোটিশ দেখে সিদ্ধান্ত নিতে হবে, তাই আবেদনের আগেই তালিকা ভালোভাবে যাচাই করুন।",
    },
  },
  "nu-admission": {
    documents: [
      "SSC ও HSC পরীক্ষার রোল, রেজিস্ট্রেশন ও ফলাফলের তথ্য",
      "সাম্প্রতিক ছবি ও স্বাক্ষরের স্ক্যান কপি",
      "পছন্দের কলেজ ও বিষয়ের তালিকা",
      "চলমান মোবাইল নম্বর",
    ],
    helpPoints: [
      "অনার্স, ডিগ্রি বা মাস্টার্সের প্রাথমিক আবেদন ফর্ম পূরণ",
      "কলেজ ও বিষয় চয়েস সাজাতে দিকনির্দেশনা",
      "রিলিজ স্লিপ ও মাইগ্রেশন প্রক্রিয়ায় সহায়তা",
      "আবেদনের কপি ও পরবর্তী ধাপ সম্পর্কে জানানো",
    ],
    faq: {
      q: "পছন্দের কলেজে ভর্তি কি নিশ্চিত?",
      a: "না। ভর্তি নির্ভর করে জাতীয় বিশ্ববিদ্যালয়ের মেধাতালিকা ও আসন সংখ্যার ওপর। আমরা আবেদন সঠিকভাবে সম্পন্ন করতে সহায়তা করি মাত্র।",
    },
  },
  "public-private-uni": {
    documents: [
      "SSC ও HSC পরীক্ষার রোল, রেজিস্ট্রেশন ও ফলাফলের তথ্য",
      "সাম্প্রতিক ছবি ও স্বাক্ষরের স্ক্যান কপি",
      "পছন্দের বিশ্ববিদ্যালয়, ইউনিট ও বিষয়ের তালিকা",
      "চলমান মোবাইল নম্বর ও ইমেইল ঠিকানা",
    ],
    helpPoints: [
      "গুচ্ছ (GST) ও একক বিশ্ববিদ্যালয়ের আবেদন ফর্ম পূরণে সহায়তা",
      "প্রাইভেট বিশ্ববিদ্যালয়ের ভর্তি ফর্ম ও ডকুমেন্ট প্রস্তুতি",
      "যোগ্যতা ও ইউনিটের শর্ত অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী যাচাই",
      "অ্যাডমিট কার্ড ও পরবর্তী ধাপ সম্পর্কে দিকনির্দেশনা",
    ],
    faq: {
      q: "ওয়েভার বা স্কলারশিপ পাওয়া যাবে কি না আগে থেকে জানা যায়?",
      a: "ওয়েভারের শর্ত প্রতিষ্ঠানভেদে আলাদা এবং ফলাফলের ওপর নির্ভর করে। সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল তথ্য দেখেই নিশ্চিত হওয়া যায়; আমরা তথ্য খুঁজে বুঝতে সহায়তা করতে পারি।",
    },
  },
  "scholarship-abroad": {
    documents: [
      "শিক্ষাগত যোগ্যতা ও ফলাফলের সনদ/মার্কশিটের তথ্য",
      "পাসপোর্ট থাকলে তার তথ্য (বিদেশে আবেদনের ক্ষেত্রে)",
      "ভাষা দক্ষতার সনদ থাকলে তার তথ্য",
      "কোন দেশ/বিষয়ে পড়তে চান তার ধারণা",
    ],
    helpPoints: [
      "বৃত্তির বিজ্ঞপ্তি খুঁজে যোগ্যতার শর্ত বুঝতে সহায়তা",
      "SOP ও একাডেমিক CV সাজানোর গাইডলাইন",
      "প্রাথমিক আবেদন ফর্ম ও ডকুমেন্ট প্রস্তুতিতে সহায়তা",
      "প্রফেসর বা অ্যাডমিশন অফিসে পাঠানোর ইমেইল/ডকুমেন্ট ফরম্যাটিং",
    ],
    faq: {
      q: "বৃত্তি পাওয়া কি নিশ্চিত করে দেওয়া হয়?",
      a: "না। বৃত্তির সিদ্ধান্ত সংশ্লিষ্ট প্রতিষ্ঠান/কর্তৃপক্ষের। আমরা আবেদন প্রস্তুতি ও ডকুমেন্ট সাজানোতে সহায়তা করি; কোনো ফলাফলের নিশ্চয়তা দেওয়া হয় না।",
    },
  },
  "academic-research": {
    documents: [
      "গবেষণার বিষয় ও প্রতিষ্ঠানের নির্দেশনা (থাকলে)",
      "আগের খসড়া বা সংগ্রহ করা তথ্য/রেফারেন্স",
      "শব্দসীমা ও ফরম্যাটের নিয়ম (বিশ্ববিদ্যালয়ের গাইডলাইন)",
      "জমা দেওয়ার সময়সীমা সম্পর্কে আপনার জানা তথ্য",
    ],
    helpPoints: [
      "রিসার্চ প্রপোজালের কাঠামো সাজাতে দিকনির্দেশনা",
      "লিটারেচার রিভিউ সাজানো ও রেফারেন্স গোছানোতে সহায়তা",
      "একাডেমিক লেখার ভাষা ও উপস্থাপনা উন্নত করা",
      "সুপারভাইজারের নির্দেশনা অনুযায়ী সংশোধনে সহায়তা",
    ],
    faq: {
      q: "পুরো গবেষণা কি আপনারা করে দেন?",
      a: "আমরা কাঠামো, ফরম্যাটিং ও উপস্থাপনায় গাইডলাইন দিই। গবেষণার মূল কাজ ও সততা শিক্ষার্থীর নিজের দায়িত্ব; প্রতিষ্ঠানের নিয়ম মেনে চলতে হবে।",
    },
  },
  "thesis-data": {
    documents: [
      "থিসিসের খসড়া ফাইল ও বিশ্ববিদ্যালয়ের ফরম্যাট গাইডলাইন",
      "বিশ্লেষণের জন্য সংগ্রহ করা ডেটা (Excel/SPSS ফাইল)",
      "কোন ধরনের বিশ্লেষণ/চার্ট লাগবে তার বিবরণ",
      "রেফারেন্স স্টাইল (APA/IEEE ইত্যাদি) সম্পর্কে নির্দেশনা",
    ],
    helpPoints: [
      "APA/IEEE অনুযায়ী থিসিস ফরম্যাটিং ও সূচিপত্র সাজানো",
      "SPSS/Excel দিয়ে ডেটা বিশ্লেষণ ও টেবিল তৈরি",
      "ফলাফলের চার্ট ও গ্রাফ প্রস্তুত করা",
      "ডেটা পরিষ্কার ও সাজিয়ে বিশ্লেষণের উপযোগী করা",
    ],
    faq: {
      q: "ডেটা না থাকলে কি ডেটা তৈরি করে দেওয়া হয়?",
      a: "না, ভুয়া ডেটা তৈরি করা হয় না। আপনার সংগ্রহ করা প্রকৃত ডেটা বিশ্লেষণ ও উপস্থাপনায় আমরা সহায়তা করি।",
    },
  },
  "assignment-ppt": {
    documents: [
      "অ্যাসাইনমেন্ট/প্রেজেন্টেশনের বিষয় ও নির্দেশনা",
      "আপনার সংগ্রহ করা তথ্য বা খসড়া",
      "পৃষ্ঠা/স্লাইড সংখ্যা ও ফরম্যাটের নিয়ম",
      "প্রতিষ্ঠানের নাম ও কোর্সের তথ্য (কভার পেজের জন্য)",
    ],
    helpPoints: [
      "পরিষ্কার ফরম্যাটে অ্যাসাইনমেন্ট সাজানো",
      "আধুনিক ও পড়তে সহজ PowerPoint স্লাইড ডিজাইন",
      "কভার পেজ, সূচিপত্র ও রেফারেন্স গোছানো",
      "ছবি, টেবিল ও চার্ট সুন্দরভাবে বসানো",
    ],
    faq: {
      q: "কত সময়ে তৈরি হবে?",
      a: "কাজের পরিমাণ ও জটিলতার ওপর সময় নির্ভর করে। আপনার নির্দেশনা দেখে WhatsApp-এ সময় সম্পর্কে জানানো হবে।",
    },
  },
  "web-portfolio": {
    documents: [
      "ওয়েবসাইটে কী কী তথ্য/পেজ থাকবে তার বিবরণ",
      "লোগো, ছবি ও লেখা (থাকলে)",
      "পছন্দের ডোমেইন নামের ধারণা (যদি থাকে)",
      "যোগাযোগের তথ্য যা ওয়েবসাইটে দেখাতে চান",
    ],
    helpPoints: [
      "ব্যক্তিগত পোর্টফোলিও বা ব্যবসার ওয়েবসাইট ডিজাইন ও তৈরি",
      "মোবাইল ও কম্পিউটার দুটোতেই মানানসই (responsive) লেআউট",
      "কনটেন্ট সাজানো ও পেজ কাঠামো তৈরি",
      "প্রকাশের পর সাধারণ হালনাগাদে দিকনির্দেশনা",
    ],
    faq: {
      q: "ওয়েবসাইটের খরচ কত?",
      a: "পেজ সংখ্যা ও ফিচারের ওপর খরচ নির্ভর করে। আপনার প্রয়োজন জানালে WhatsApp-এ খরচ সম্পর্কে জানানো হবে; আগে থেকে নির্দিষ্ট দাম বলা হয় না।",
    },
  },
  "domain-hosting": {
    documents: [
      "পছন্দের ডোমেইন নামের কয়েকটি বিকল্প",
      "ওয়েবসাইটের ধরন ও প্রয়োজনীয় ফিচারের ধারণা",
      "ডোমেইন/হোস্টিং অ্যাকাউন্টের তথ্য (লগইন নিজে করবেন)",
      "যোগাযোগের ইমেইল ঠিকানা",
    ],
    helpPoints: [
      "ডোমেইন নাম পাওয়া যায় কি না যাচাই ও রেজিস্ট্রেশনে সহায়তা",
      "হোস্টিং সেটআপ ও ওয়েবসাইট সংযুক্ত করা",
      "SSL সার্টিফিকেট কনফিগারেশন",
      "ডোমেইন/হোস্টিং নবায়নের সময় সম্পর্কে মনে করিয়ে দেওয়ার পরামর্শ",
    ],
    faq: {
      q: "ডোমেইন কি আমার নামেই থাকবে?",
      a: "ডোমেইন আপনার নিজের অ্যাকাউন্টে রেজিস্ট্রেশন করাই নিরাপদ। আমরা প্রক্রিয়ায় সহায়তা করব, যাতে মালিকানা আপনার কাছেই থাকে।",
    },
  },
  "general-digital": {
    documents: [
      "কোন ফর্ম/ডকুমেন্ট নিয়ে কাজ তার বিবরণ",
      "প্রয়োজনীয় তথ্য ও কাগজপত্রের ছবি/স্ক্যান",
      "PDF বা ফাইল থাকলে সেটি",
      "চলমান মোবাইল নম্বর",
    ],
    helpPoints: [
      "বিভিন্ন অনলাইন ফর্ম নির্ভুলভাবে পূরণে সহায়তা",
      "PDF এডিটিং, মার্জ ও ফরম্যাট রূপান্তর",
      "ইমেইল লেখা ও ডকুমেন্ট সাজানো",
      "ছবি/স্বাক্ষর নির্দিষ্ট মাপে প্রস্তুত করা",
    ],
    faq: {
      q: "আমার কাজটি এই তালিকায় না থাকলে কী করব?",
      a: "WhatsApp-এ আপনার প্রয়োজন জানান। করা সম্ভব হলে জানানো হবে, সম্ভব না হলে সেটাও স্পষ্টভাবে বলা হবে।",
    },
  },
};
