import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "ব্যাংক চাকরি",
  description: "ব্যাংক নিয়োগ বিজ্ঞপ্তি, সমন্বিত ব্যাংক পোর্টাল প্রোফাইল ও আবেদন সহায়তা।",
  path: "/bank-jobs",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
