import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "চাকরি খুঁজুন",
  description: "সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি খুঁজুন এবং অনলাইন আবেদনে সহায়তা নিন।",
  path: "/jobs",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
