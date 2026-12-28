import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "পেজটি পাওয়া যায়নি",
  description: "আপনি যে পেজটি খুঁজছেন সেটি পাওয়া যায়নি।",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-14">
      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-8 sm:p-12 text-center shadow-xs">
        <p className="font-[var(--font-inter)] font-bold text-[#008A78] dark:text-[#20C8AB] text-[14px] tracking-widest">
          404
        </p>
        <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[38px] mt-2">
          দুঃখিত, পেজটি পাওয়া যায়নি
        </h1>
        <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] mt-3 max-w-xl mx-auto leading-relaxed">
          লিংকটি ভুল হতে পারে অথবা পেজটি সরিয়ে ফেলা হয়েছে। হোমপেজ থেকে আবার
          শুরু করুন, অথবা আমাদের সেবাগুলো দেখুন।
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] transition-colors"
          >
            হোমপেজে যান
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] transition-colors"
          >
            সকল সেবা দেখুন
          </Link>
        </div>
      </section>
    </div>
  );
}
