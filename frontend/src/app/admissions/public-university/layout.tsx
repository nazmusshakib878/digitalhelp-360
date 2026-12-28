import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "পাবলিক বিশ্ববিদ্যালয় ভর্তি সহায়তা",
  description: "গুচ্ছ (GST)সহ পাবলিক বিশ্ববিদ্যালয়ে ভর্তি আবেদন সহায়তা।",
  path: "/admissions/public-university",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
