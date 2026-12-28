import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "অর্ডার করুন — তথ্য ও ডকুমেন্টসহ",
  description:
    "CV তৈরি, Bdjobs ও LinkedIn প্রোফাইল আপডেট, জাতীয় বিশ্ববিদ্যালয় ভর্তিসহ সব সেবা অর্ডার করুন। প্রয়োজনীয় তথ্য ও ডকুমেন্ট একসাথে আপলোড করুন।",
  path: "/order",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
