import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "জাতীয় বিশ্ববিদ্যালয় ভর্তি সহায়তা",
  description: "অনার্স, ডিগ্রি ও মাস্টার্স ভর্তি ফর্ম, রিলিজ স্লিপ ও কলেজ নির্বাচন সহায়তা।",
  path: "/admissions/national-university",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
