import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "প্রাইভেট বিশ্ববিদ্যালয় ভর্তি সহায়তা",
  description: "প্রাইভেট বিশ্ববিদ্যালয়ে ভর্তি আবেদন, ওয়েভার তথ্য ও ডকুমেন্ট প্রস্তুতি সহায়তা।",
  path: "/admissions/private-university",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
