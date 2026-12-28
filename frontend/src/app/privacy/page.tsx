import Link from "next/link";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "আমরা কোন তথ্য সংগ্রহ করি",
    body: [
      "সেবার অনুরোধ ফর্মে আপনি নিজে যে তথ্য দেন — আপনার নাম, মোবাইল নম্বর, কোন সেবা নিতে চান এবং ঐচ্ছিক নোট — শুধু সেটুকুই সংগ্রহ করা হয়, যাতে আমরা আপনার সঙ্গে যোগাযোগ করে সেবাটি দিতে পারি।",
      "WhatsApp বা কলে যোগাযোগ করলে সেই কথোপকথনের তথ্য সেবা দেওয়ার প্রয়োজনেই ব্যবহার করা হয়।",
    ],
  },
  {
    title: "তথ্য কীভাবে ব্যবহার করা হয়",
    body: [
      "আপনার অনুরোধের জবাব দেওয়া, সেবা সম্পর্কে জানানো এবং আবেদন/কাজের অগ্রগতি জানাতে আপনার নাম ও মোবাইল নম্বর ব্যবহার করা হয়।",
      "আপনার তথ্য বিজ্ঞাপনের জন্য তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।",
    ],
  },
  {
    title: "CV Maker-এর খসড়া",
    body: [
      "CV Maker-এ তৈরি করা সিভির খসড়া আপনার নিজের ডিভাইস/ব্রাউজারেই থাকে। আপনি নিজে ডাউনলোড বা শেয়ার না করলে সেটি আমাদের কাছে পাঠানো হয় না। ব্রাউজারের ডেটা মুছে ফেললে খসড়াটিও মুছে যেতে পারে।",
    ],
  },
  {
    title: "ব্রাউজারে সংরক্ষিত পছন্দ",
    body: [
      "ভাষা (বাংলা/English), থিম (দিন/রাত) এবং সংরক্ষিত চাকরির তালিকার মতো পছন্দ আপনার ব্রাউজারের local storage-এ রাখা হয়, যাতে পরের বার এলে একই সেটিং পান। এগুলো আপনার ডিভাইসেই থাকে।",
    ],
  },
  {
    title: "তথ্যের নিরাপত্তা ও আপনার দায়িত্ব",
    body: [
      "আপনার পাসওয়ার্ড, OTP বা ব্যাংকিং PIN কখনোই আমাদের দেবেন না — আমরা এগুলো চাই না। কোনো অ্যাকাউন্টে লগইন প্রয়োজন হলে আপনি নিজে লগইন করবেন।",
      "আবেদনের জন্য প্রয়োজনীয় কাগজপত্রের ছবি/তথ্য পাঠালে সেগুলো শুধু সংশ্লিষ্ট কাজেই ব্যবহার করা হয়।",
    ],
  },
  {
    title: "তথ্য সংশোধন বা মুছে ফেলা",
    body: [
      "আপনার দেওয়া নাম/নম্বর সংশোধন করতে বা অনুরোধের তথ্য মুছে ফেলতে চাইলে নিচের নম্বরে WhatsApp বা কল করে জানান।",
    ],
  },
  {
    title: "যোগাযোগ",
    body: [
      "গোপনীয়তা সম্পর্কে যেকোনো প্রশ্নে WhatsApp বা সরাসরি কলে যোগাযোগ করুন: 01926801880।",
      "Digital Help 360 একটি স্বাধীন ডিজিটাল সহায়তা সেবা। এটি কোনো সরকারি কর্তৃপক্ষ, শিক্ষাপ্রতিষ্ঠান বা নিয়োগকর্তা নয়।",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-6">
        <div>
          <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[36px]">
            গোপনীয়তা নীতি
          </h1>
          <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] mt-2 leading-relaxed">
            এই পেজে সহজ ভাষায় বলা আছে, Digital Help 360 আপনার কোন তথ্য নেয়
            এবং তা কীভাবে ব্যবহার করে।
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
            href="/terms"
            className="inline-flex items-center justify-center text-[#007364] dark:text-[#20C8AB] font-bold text-[15px] min-h-[46px] px-2 hover:underline"
          >
            সেবার শর্তাবলি দেখুন
          </Link>
        </div>
      </section>
    </div>
  );
}
