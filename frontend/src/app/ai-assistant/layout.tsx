import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "AI সহকারী",
  description: "চাকরি, ভর্তি ও ডিজিটাল সেবা সম্পর্কে প্রাথমিক দিকনির্দেশনা পান।",
  path: "/ai-assistant",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
