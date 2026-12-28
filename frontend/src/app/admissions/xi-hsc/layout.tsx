import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "একাদশ ও HSC ভর্তি সহায়তা",
  description: "একাদশ শ্রেণির অনলাইন কলেজ চয়েস, নিশ্চায়ন ও মাইগ্রেশন আবেদন সহায়তা।",
  path: "/admissions/xi-hsc",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
