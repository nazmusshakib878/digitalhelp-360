import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "সকল ডিজিটাল সেবা",
  description: "চাকরি, ভর্তি, সিভি, একাডেমিক ও ডিজিটাল সেবার তালিকা — প্রতিটি সেবার বিস্তারিত ও আবেদন সহায়তা।",
  path: "/services",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
