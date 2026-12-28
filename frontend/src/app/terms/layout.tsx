import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "সেবার শর্তাবলি",
  description: "Digital Help 360-এর স্বাধীন ডিজিটাল সহায়তা সেবা ব্যবহারের শর্তাবলি।",
  path: "/terms",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
