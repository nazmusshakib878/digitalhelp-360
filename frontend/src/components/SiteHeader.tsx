"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  FileCheck2,
  GraduationCap,
  Headphones,
  Home,
  Landmark,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, toggleLang, theme, toggleTheme, setLoginOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uniDropdownOpen, setUniDropdownOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const uniLinks = [
    {
      href: "/admissions/national-university",
      bn: "জাতীয় বিশ্ববিদ্যালয় ভর্তি",
      en: "National University",
    },
    {
      href: "/admissions/public-university",
      bn: "পাবলিক বিশ্ববিদ্যালয় ভর্তি",
      en: "Public University",
    },
    {
      href: "/admissions/private-university",
      bn: "প্রাইভেট বিশ্ববিদ্যালয় ভর্তি",
      en: "Private University",
    },
    {
      href: "/admissions/scholarship",
      bn: "বৃত্তি ও বিদেশে পড়াশোনা",
      en: "Scholarships & Study Abroad",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white dark:bg-[#112434] border-b border-[#E2E8F0] dark:border-[#1E3A50] transition-colors">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0">
            <div className="bg-[#008A78] flex items-center justify-center p-1.5 sm:p-2 rounded-[9px] shrink-0">
              <img
                src="/assets/brand-icon.svg"
                alt="Digital Help 360"
                className="w-5 h-5 sm:w-6 sm:h-6"
              />
            </div>
            <div className="flex flex-col leading-tight min-w-0">
              <span className="font-[var(--font-inter)] font-bold text-[#09283C] dark:text-white text-[15px] sm:text-[18px] truncate">
                Digital Help 360
              </span>
              <span className="hidden sm:block font-[var(--font-inter)] font-medium text-[#64748B] dark:text-[#94A3B8] text-[10px]">
                Your Trusted Digital Partner
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5">
            <Link
              href="/"
              className={`px-2 py-1.5 rounded-[8px] text-[13px] font-bold whitespace-nowrap transition-colors ${
                isActive("/")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "হোম" : "Home"}
            </Link>
            <Link
              href="/jobs"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/jobs")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "চাকরি খুঁজুন" : "Find Jobs"}
            </Link>
            <Link
              href="/admissions/xi-hsc"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/admissions/xi-hsc")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "XI / HSC ভর্তি" : "XI / HSC Admission"}
            </Link>

            <Link
              href="/admissions/national-university"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/admissions/national-university")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "জাতীয় বিশ্ববিদ্যালয়" : "National Univ."}
            </Link>
            <Link
              href="/admissions/public-university"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/admissions/public-university")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "পাবলিক বিশ্ববিদ্যালয়" : "Public Univ."}
            </Link>

            <Link
              href="/bank-jobs"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/bank-jobs")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "ব্যাংক চাকরি" : "Bank Jobs"}
            </Link>
            <Link
              href="/cv-maker"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/cv-maker")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "CV তৈরি" : "CV Maker"}
            </Link>
            <Link
              href="/ai-assistant"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/ai-assistant")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "AI সহকারী" : "AI Assistant"}
            </Link>
            <Link
              href="/account"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/account")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}
            </Link>
            <Link
              href="/support"
              className={`px-3 py-2 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                isActive("/support")
                  ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
              }`}
            >
              {lang === "bn" ? "সহায়তা" : "Support"}
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Day/Night Mode"
              className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-[10px] cursor-pointer hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E3A50] transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-[#F59E0B]" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white font-bold text-[12px] sm:text-[13px] min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-[10px] whitespace-nowrap cursor-pointer hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E3A50] transition-colors"
            >
              {lang === "bn" ? "বাংলা / EN" : "EN / বাংলা"}
            </button>
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="hidden sm:inline-flex items-center justify-center bg-[#008A78] text-white font-bold text-[14px] min-h-[44px] px-4 rounded-[10px] whitespace-nowrap cursor-pointer hover:bg-[#007364] transition-colors"
            >
              {lang === "bn" ? "লগইন" : "Login"}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle Menu"
              className="xl:hidden inline-flex items-center justify-center bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-[10px] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="xl:hidden bg-white dark:bg-[#112434] border-t border-[#E2E8F0] dark:border-[#1E3A50] px-4 py-3 flex flex-col gap-1 max-h-[75vh] overflow-y-auto">
            {[
              { href: "/", bn: "হোম", en: "Home" },
              { href: "/services", bn: "সকল সেবা", en: "All Services" },
              { href: "/jobs", bn: "চাকরি খুঁজুন", en: "Find Jobs" },
              { href: "/bank-jobs", bn: "ব্যাংক চাকরি", en: "Bank Jobs" },
              { href: "/cv-maker", bn: "CV তৈরি", en: "CV Maker" },
              { href: "/admissions/xi-hsc", bn: "XI / HSC ভর্তি", en: "XI / HSC Admission" },
              ...uniLinks,
              { href: "/ai-assistant", bn: "AI সহকারী", en: "AI Assistant" },
              { href: "/account", bn: "আমার অ্যাকাউন্ট", en: "My Account" },
              { href: "/support", bn: "কাস্টমার সাপোর্ট", en: "Support" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-[8px] text-[15px] font-bold ${
                  isActive(item.href)
                    ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#008A78] dark:text-[#20C8AB]"
                    : "text-[#10283D] dark:text-[#E2E8F0]"
                }`}
              >
                {lang === "bn" ? item.bn : item.en}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setLoginOpen(true);
              }}
              className="sm:hidden mt-2 bg-[#008A78] text-white font-bold text-[15px] min-h-[44px] rounded-[10px] cursor-pointer"
            >
              {lang === "bn" ? "লগইন করুন" : "Login"}
            </button>
          </div>
        )}
      </header>

      {/* Compact Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#112434] border-t border-[#E2E8F0] dark:border-[#1E3A50] grid grid-cols-7 py-1 px-0.5">
        {[
          { href: "/", icon: Home, bn: "হোম", en: "Home" },
          { href: "/jobs", icon: Briefcase, bn: "চাকরি", en: "Jobs" },
          { href: "/bank-jobs", icon: Landmark, bn: "ব্যাংক", en: "Bank" },
          { href: "/admissions/xi-hsc", icon: GraduationCap, bn: "ভর্তি", en: "Admit" },
          { href: "/cv-maker", icon: FileCheck2, bn: "CV", en: "CV" },
          { href: "/ai-assistant", icon: Sparkles, bn: "AI", en: "AI" },
          { href: "/support", icon: Headphones, bn: "সহায়তা", en: "Help" },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-h-[44px] px-0.5 text-[10px] font-bold leading-tight ${
                active
                  ? "text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#64748B] dark:text-[#94A3B8]"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full">
                {lang === "bn" ? item.bn : item.en}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
