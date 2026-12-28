import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "অ্যাডমিন",
  description: "Digital Help 360 অ্যাডমিন প্যানেল।",
  path: "/admin",
  noindex: true,
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
