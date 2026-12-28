import Link from "next/link";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "আমরা কারা",
    body: [
      "Digital Help 360 একটি স্বাধীন ডিজিটাল সহায়তা সেবা। আমরা সরকারি নিয়োগ কর্তৃপক্ষ, কোনো শিক্ষাপ্রতিষ্ঠান, ব্যাংক বা নিয়োগকর্তা নই এবং কোনো প্রতিষ্ঠানের পক্ষে সিদ্ধান্ত নেওয়ার ক্ষমতা আমাদের নেই।",
    ],
  },
  {
    title: "সেবার ধরন",
    body: [
      "আমরা অনলাইন আবেদন ফর্ম পূরণ, প্রোফাইল/ডকুমেন্ট প্রস্তুতি, সিভি তৈরি এবং এ ধরনের ডিজিটাল কাজে সহায়তা ও দিকনির্দেশনা দিই।",
      "চাকরি পাওয়া, ভর্তি হওয়া, বৃত্তি পাওয়া বা পরীক্ষায় উত্তীর্ণ হওয়ার কোনো নিশ্চয়তা দেওয়া হয় না। এসব সিদ্ধান্ত সংশ্লিষ্ট কর্তৃপক্ষ/প্রতিষ্ঠানের নিয়ম ও মেধাতালিকা অনুযায়ী হয়।",
    ],
  },
  {
    title: "খরচ ও সময়",
    body: [
      "প্রতিটি সেবার খরচ ও সময় কাজের ধরন অনুযায়ী আলাদা হতে পারে। ওয়েবসাইটে নির্দিষ্ট দাম দেওয়া নেই; কাজ শুরুর আগে WhatsApp (01926801880) বা কলে খরচ ও সময় জেনে নিন।",
      "সরকারি/প্রতিষ্ঠানের আবেদন ফি থাকলে তা অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী প্রযোজ্য হবে; আমাদের সেবা ফি তার থেকে আলাদা কি না, কাজ শুরুর আগে স্পষ্ট করে জেনে নিন।",
    ],
  },
  {
    title: "সময়সীমা ও অফিসিয়াল তথ্য",
    body: [
      "আবেদনের শেষ তারিখ, যোগ্যতা ও শর্ত সবসময় সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি/নোটিশ অনুযায়ী যাচাই করে নিন। ওয়েবসাইটের তথ্য সাধারণ দিকনির্দেশনার জন্য; অফিসিয়াল নোটিশের সঙ্গে অমিল হলে অফিসিয়াল নোটিশই প্রযোজ্য হবে।",
      "শেষ মুহূর্তে অনুরোধ করলে সময়মতো আবেদন সম্পন্ন করা সম্ভব নাও হতে পারে, তাই আগেভাগে যোগাযোগ করার অনুরোধ রইল।",
    ],
  },
  {
    title: "আপনার দায়িত্ব",
    body: [
      "সঠিক ও সত্য তথ্য দেওয়া আপনার দায়িত্ব। ভুল তথ্যের কারণে আবেদন বাতিল হলে তার দায় আমাদের নয়।",
      "আপনার পাসওয়ার্ড, OTP বা ব্যাংকিং PIN কারো সঙ্গে শেয়ার করবেন না — আমরাও এগুলো চাই না। প্রয়োজন হলে আপনি নিজে লগইন করবেন।",
      "একাডেমিক কাজের ক্ষেত্রে প্রতিষ্ঠানের নিয়ম ও সততা বজায় রাখা শিক্ষার্থীর নিজের দায়িত্ব; আমরা ফরম্যাটিং ও উপস্থাপনায় গাইডলাইন দিই।",
    ],
  },
  {
    title: "যোগাযোগ",
    body: [
      "সেবা সম্পর্কে যেকোনো প্রশ্নে WhatsApp বা সরাসরি কলে যোগাযোগ করুন: 01926801880।",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-6">
        <div>
          <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[36px]">
            সেবার শর্তাবলি
          </h1>
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] mt-2 leading-relaxed">
            Digital Help 360-এর সেবা নেওয়ার আগে নিচের শর্তগুলো জেনে নিন।
          </p>
        </div>

        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="font-bold text-[#09283C] dark:text-white text-[19px]">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[#475569] dark:text-[#CBD5E1] text-[15px] leading-relaxed mt-1.5"
              >
                {paragraph}
              </p>
            ))}
          </div>
        ))}

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="https://wa.me/8801926801880?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20Digital%20Help%20360%20%E2%80%94%20%E0%A6%8F%E0%A6%95%E0%A6%9F%E0%A6%BF%20%E0%A6%B8%E0%A7%87%E0%A6%AC%E0%A6%BE%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
          >
            WhatsApp: 01926801880
          </a>
          <a
            href="tel:+8801926801880"
            className="inline-flex items-center justify-center bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
          >
            কল করুন: 01926801880
          </a>
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center text-[#007364] dark:text-[#20C8AB] font-bold text-[15px] min-h-[46px] px-2 hover:underline"
          >
            গোপনীয়তা নীতি দেখুন
          </Link>
        </div>
      </section>
    </div>
  );
}
