import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "কাস্টমার সাপোর্ট ও যোগাযোগ",
  description: "WhatsApp বা সরাসরি কলে Digital Help 360-এর সঙ্গে যোগাযোগ করুন।",
  path: "/support",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
