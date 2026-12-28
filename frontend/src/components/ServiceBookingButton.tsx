"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";

/**
 * Primary service CTA: goes to the unified /order flow (information +
 * document upload) with the service pre-selected.
 */
export function ServiceBookingButton({
  serviceId,
  className,
}: {
  serviceId?: string;
  serviceTitleBn?: string;
  serviceTitleEn?: string;
  className?: string;
}) {
  const { lang } = useApp();
  return (
    <Link
      href={serviceId ? `/order?service=${serviceId}` : "/order"}
      className={
        className ??
        "inline-flex items-center justify-center bg-[#008A78] hover:bg-[#007364] text-white font-bold text-[15px] min-h-[46px] px-6 rounded-[10px] transition-colors"
      }
    >
      {lang === "bn" ? "অর্ডার করুন" : "Order now"}
    </Link>
  );
}
