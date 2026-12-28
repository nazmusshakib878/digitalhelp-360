import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "বৃত্তি ও বিদেশে পড়াশোনা সহায়তা",
  description: "দেশি-বিদেশি বৃত্তি, SOP গাইডলাইন ও উচ্চশিক্ষা আবেদন প্রস্তুতি সহায়তা।",
  path: "/admissions/scholarship",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
