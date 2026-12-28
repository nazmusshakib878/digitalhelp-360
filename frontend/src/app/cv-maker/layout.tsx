import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "প্রফেশনাল সিভি তৈরি",
  description: "ATS-ফ্রেন্ডলি আধুনিক সিভি ও রেজুমে তৈরি করুন।",
  path: "/cv-maker",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
