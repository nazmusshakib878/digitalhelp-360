import type { Metadata } from "next";
import { Anek_Bangla, Inter, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GlobalModals } from "@/components/GlobalModals";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const anekBangla = Anek_Bangla({
  variable: "--font-bangla-heading",
  subsets: ["bengali", "latin"],
  weight: ["600", "700"],
});

const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-noto-sans-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://digitalhelp-360.vercel.app"),
  title: {
    default: "Digital Help 360 — আপনার বিশ্বস্ত ডিজিটাল সেবা সহযোগী",
    template: "%s | Digital Help 360",
  },
  description:
    "চাকরি, ব্যাংক জব, ভর্তি আবেদন, প্রফেশনাল সিভি, একাডেমিক ও ডিজিটাল সেবায় বিশ্বস্ত সহায়তা।",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Digital Help 360",
    locale: "bn_BD",
    url: "/",
    title: "Digital Help 360 — আপনার বিশ্বস্ত ডিজিটাল সেবা সহযোগী",
    description:
      "চাকরি, ব্যাংক জব, ভর্তি আবেদন, প্রফেশনাল সিভি, একাডেমিক ও ডিজিটাল সেবায় বিশ্বস্ত সহায়তা।",
    images: [{ url: "/assets/admission-banner.jpg", alt: "Digital Help 360" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Help 360 — আপনার বিশ্বস্ত ডিজিটাল সেবা সহযোগী",
    description:
      "চাকরি, ব্যাংক জব, ভর্তি আবেদন, প্রফেশনাল সিভি, একাডেমিক ও ডিজিটাল সেবায় বিশ্বস্ত সহায়তা।",
    images: ["/assets/admission-banner.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${inter.variable} ${notoSansBengali.variable} ${anekBangla.variable} h-full antialiased overflow-x-hidden`}
    >
      <body className="min-h-full w-full max-w-full flex flex-col overflow-x-hidden bg-[#F5F8FA] dark:bg-[#0B1924] text-[#10283D] dark:text-[#F1F5F9] font-[var(--font-noto-sans-bengali),var(--font-inter),sans-serif] pb-16 md:pb-0 transition-colors">
        <AppProvider>
          <SiteHeader />
          <main className="flex-1 w-full">{children}</main>
          <SiteFooter />
          <GlobalModals />
          <WhatsAppFloat />
        </AppProvider>
      </body>
    </html>
  );
}
