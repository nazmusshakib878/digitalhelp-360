"use client";

import { useApp } from "@/context/AppContext";

export function ServiceBookingButton({
  serviceTitleBn,
  serviceTitleEn,
  className,
}: {
  serviceTitleBn: string;
  serviceTitleEn: string;
  className?: string;
}) {
  const { lang, openBooking } = useApp();
  return (
    <button
      type="button"
      onClick={() =>
        openBooking(lang === "bn" ? serviceTitleBn : serviceTitleEn)
      }
      className={
        className ??
        "inline-flex items-center justify-center bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] cursor-pointer transition-colors"
      }
    >
      {lang === "bn" ? "সহায়তা নিন" : "Get Help"}
    </button>
  );
}
