import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "গোপনীয়তা নীতি",
  description: "Digital Help 360 আপনার নাম, মোবাইল নম্বর ও সেবা অনুরোধের তথ্য কীভাবে ব্যবহার করে।",
  path: "/privacy",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
