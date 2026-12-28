"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SERVICES } from "@/data/services";

export default function AllServicesPage() {
  const { lang, openBooking } = useApp();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[16px] p-6 shadow-xs">
        <h1 className="font-bold text-[#09283C] dark:text-white text-[30px] sm:text-[34px]">
          {lang === "bn" ? "আমাদের সকল ডিজিটাল সেবা" : "All Digital Services"}
        </h1>
        <p className="text-[#475569] dark:text-[#CBD5E1] text-[16px] mt-1">
          {lang === "bn"
            ? "আপনার প্রয়োজনীয় সেবাটি নির্বাচন করে আবেদন সহায়তা নিন।"
            : "Choose the service you need and request assistance."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICES.map((service) => (
          <div
            key={service.id}
            className="bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[14px] p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div>
              <h2 className="font-bold text-[#09283C] dark:text-white text-[18px]">
                {lang === "bn" ? service.titleBn : service.titleEn}
              </h2>
              <p className="text-[#475569] dark:text-[#CBD5E1] text-[15px] mt-2 leading-relaxed">
                {lang === "bn" ? service.descBn : service.descEn}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href={`/services/${service.id}`}
                className="inline-flex items-center justify-center gap-2 bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#23415C] text-[#09283C] dark:text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px]"
              >
                <span>{lang === "bn" ? "বিস্তারিত দেখুন" : "View Details"}</span>
                <ArrowRight className="w-4 h-4 text-[#008A78] dark:text-[#20C8AB]" />
              </Link>
              {service.actionType === "link" ? (
                <Link
                  href={service.href}
                  className="inline-flex items-center justify-center gap-2 bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px]"
                >
                  <span>{lang === "bn" ? "সেবাটি দেখুন" : "Open Service"}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    openBooking(lang === "bn" ? service.titleBn : service.titleEn)
                  }
                  className="bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] cursor-pointer"
                >
                  {lang === "bn" ? "সহায়তা নিন" : "Get Help"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
