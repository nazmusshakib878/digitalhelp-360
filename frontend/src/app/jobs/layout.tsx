import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "চাকরির সার্কুলার",
  description: "সরকারি, বেসরকারি ও ব্যাংকের চলমান চাকরির সার্কুলার, শেষ তারিখ ও অফিসিয়াল আবেদনের লিংকসহ।",
  path: "/jobs",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
