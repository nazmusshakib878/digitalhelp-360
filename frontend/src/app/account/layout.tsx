import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "আমার অ্যাকাউন্ট",
  description: "আপনার সেবা অনুরোধ ও অ্যাকাউন্ট তথ্য দেখুন।",
  path: "/account",
  noindex: true,
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
