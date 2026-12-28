import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  MessageCircle,
  Phone,
} from "lucide-react";
import { SERVICES, SERVICE_DETAILS } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { ServiceBookingButton } from "@/components/ServiceBookingButton";

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.id === slug);
  if (!service) return { title: "সেবাটি পাওয়া যায়নি" };
  return pageMetadata({
    title: service.titleBn,
    description: service.descBn,
    path: `/services/${service.id}`,
  });
}

const BEFORE_APPLYING = [
  "অফিসিয়াল বিজ্ঞপ্তি/নোটিশে যোগ্যতা, সময়সীমা ও ফি যাচাই করে নিন",
  "নাম, জন্মতারিখ ও ফলাফলের তথ্য সনদ অনুযায়ী মিলিয়ে রাখুন",
  "ছবি ও স্বাক্ষরের পরিষ্কার স্ক্যান কপি প্রস্তুত রাখুন",
  "চলমান মোবাইল নম্বর ব্যবহার করুন, যাতে OTP/বার্তা পাওয়া যায়",
  "পাসওয়ার্ড কারো সঙ্গে শেয়ার করবেন না",
];

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.id === slug);
  if (!service) notFound();
  const detail = SERVICE_DETAILS[service.id];

  const faqs = [
    ...(detail ? [detail.faq] : []),
    {
      q: "সেবার খরচ কত এবং কত সময় লাগবে?",
      a: "খরচ ও সময় কাজের ধরন অনুযায়ী আলাদা হতে পারে, তাই এখানে নির্দিষ্ট দাম বা সময় বলা হচ্ছে না। WhatsApp-এ (01926801880) আপনার প্রয়োজন জানালে খরচ ও সময় সম্পর্কে জানানো হবে। আবেদনের শেষ তারিখ অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।",
    },
    {
      q: "কীভাবে শুরু করব?",
      a: "এই পেজের “অর্ডার করুন” বাটনে আপনার তথ্য ও প্রয়োজনীয় ডকুমেন্টসহ অর্ডার জমা দিন, অথবা সরাসরি WhatsApp/কলে যোগাযোগ করুন। অর্ডার Accept হলে WhatsApp-এ কনফার্ম মেসেজ পাবেন।",
    },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 self-start text-[#007364] dark:text-[#20C8AB] font-bold text-[14px] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        সকল সেবা
      </Link>

      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 sm:p-8 shadow-xs flex flex-col gap-4">
        <p className="font-[var(--font-inter)] font-bold text-[#007364] dark:text-[#20C8AB] text-[12px] uppercase tracking-wider">
          {service.titleEn}
        </p>
        <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[38px] leading-[1.25]">
          {service.titleBn}
        </h1>
        <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] leading-relaxed max-w-3xl">
          {service.descBn}
        </p>
        <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] leading-relaxed max-w-3xl">
          {service.descEn}
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <ServiceBookingButton serviceId={service.id} />
          <a
            href={`https://wa.me/8801926801880?text=${encodeURIComponent(`আসসালামু আলাইকুম, Digital Help 360 — “${service.titleBn}” সেবা সম্পর্কে জানতে চাই।`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#007364] dark:text-[#20C8AB]" />
            WhatsApp: 01926801880
          </a>
          <a
            href="tel:+8801926801880"
            className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            কল করুন: 01926801880
          </a>
          {service.actionType === "link" && service.href !== `/services/${service.id}` && (
            <Link
              href={service.href}
              className="inline-flex items-center gap-2 text-[#007364] dark:text-[#20C8AB] font-bold text-[15px] min-h-[46px] px-2 hover:underline"
            >
              সংশ্লিষ্ট পেজে যান
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <p className="bg-[#FFFBEB] dark:bg-[#2A1E05] border border-[#FDE68A] dark:border-[#7C5A10] text-[#92400E] dark:text-[#FCD34D] text-[14px] leading-relaxed rounded-[10px] px-4 py-3">
          খরচ ও সময়: নির্দিষ্ট দাম এখানে দেওয়া নেই — WhatsApp-এ জেনে নিন।
          আবেদনের শেষ তারিখ ও শর্ত অফিসিয়াল নোটিশ অনুযায়ী যাচাই করে নিন।
          Digital Help 360 একটি স্বাধীন সহায়তা সেবা; এটি সরকারি কর্তৃপক্ষ,
          শিক্ষাপ্রতিষ্ঠান বা নিয়োগকর্তা নয়।
        </p>
      </section>

      {detail && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-bold text-[#09283C] dark:text-white text-[20px]">
              <ClipboardList className="w-5 h-5 text-[#007364] dark:text-[#20C8AB]" />
              সাধারণত যেসব তথ্য/কাগজ লাগতে পারে
            </h2>
            <ul className="flex flex-col gap-2.5 mt-4">
              {detail.documents.map((doc) => (
                <li
                  key={doc}
                  className="flex items-start gap-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 mt-1 text-[#007364] dark:text-[#20C8AB] shrink-0" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
            <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-4">
              চূড়ান্ত তালিকা অফিসিয়াল বিজ্ঞপ্তি/প্রতিষ্ঠানের নিয়ম অনুযায়ী হবে।
            </p>
          </section>

          <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-bold text-[#09283C] dark:text-white text-[20px]">
              <CheckCircle2 className="w-5 h-5 text-[#007364] dark:text-[#20C8AB]" />
              আমরা যেভাবে সহায়তা করি
            </h2>
            <ol className="flex flex-col gap-2.5 mt-4 list-none">
              {detail.helpPoints.map((point, i) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed"
                >
                  <span className="bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#007364] dark:text-[#20C8AB] font-bold text-[12px] size-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
        <h2 className="font-bold text-[#09283C] dark:text-white text-[20px]">
          আবেদনের আগে যাচাই করে নিন
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 mt-4">
          {BEFORE_APPLYING.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 mt-1 text-[#007364] dark:text-[#20C8AB] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-6 shadow-xs">
        <h2 className="flex items-center gap-2 font-bold text-[#09283C] dark:text-white text-[20px]">
          <HelpCircle className="w-5 h-5 text-[#007364] dark:text-[#20C8AB]" />
          সাধারণ প্রশ্ন
        </h2>
        <div className="flex flex-col gap-4 mt-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="font-bold text-[#09283C] dark:text-white text-[16px]">
                {faq.q}
              </h3>
              <p className="text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed mt-1">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-6">
          <ServiceBookingButton serviceId={service.id} />
          <a
            href={`https://wa.me/8801926801880?text=${encodeURIComponent(`আসসালামু আলাইকুম, Digital Help 360 — “${service.titleBn}” সেবা সম্পর্কে জানতে চাই।`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[15px] min-h-[46px] px-5 rounded-[10px] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#007364] dark:text-[#20C8AB]" />
            WhatsApp-এ জিজ্ঞেস করুন
          </a>
        </div>
      </section>
    </div>
  );
}
