"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  FileCheck2,
  GraduationCap,
  Headphones,
  Home,
  Landmark,
  ChevronDown,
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
  const uniDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!uniDropdownOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!uniDropdownRef.current?.contains(e.target as Node)) {
        setUniDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUniDropdownOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [uniDropdownOpen]);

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
              <span className="hidden sm:block font-[var(--font-inter)] font-medium text-[#475569] dark:text-[#CBD5E1] text-[10px]">
                Your Trusted Digital Partner
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label={lang === "bn" ? "প্রধান নেভিগেশন" : "Main navigation"}
            className="hidden xl:flex items-center gap-0.5"
          >
            {[
              { href: "/", bn: "হোম", en: "Home" },
              { href: "/services", bn: "সেবা", en: "Services" },
              { href: "/jobs", bn: "চাকরির সার্কুলার", en: "Job Circular" },
              { href: "/admissions/xi-hsc", bn: "XI / HSC ভর্তি", en: "XI / HSC" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`px-2.5 py-2 rounded-[8px] text-[13px] font-bold whitespace-nowrap transition-colors ${
                  isActive(item.href)
                    ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#007364] dark:text-[#20C8AB]"
                    : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
                }`}
              >
                {lang === "bn" ? item.bn : item.en}
              </Link>
            ))}

            {/* University & scholarship dropdown (incl. private university) */}
            <div ref={uniDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setUniDropdownOpen((open) => !open)}
                aria-haspopup="true"
                aria-expanded={uniDropdownOpen}
                aria-controls="uni-dropdown-menu"
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-[8px] text-[13px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  pathname.startsWith("/admissions/") &&
                  pathname !== "/admissions/xi-hsc"
                    ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#007364] dark:text-[#20C8AB]"
                    : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
                }`}
              >
                {lang === "bn" ? "বিশ্ববিদ্যালয় ও বৃত্তি" : "University & Scholarship"}
                <ChevronDown
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 transition-transform ${uniDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {uniDropdownOpen && (
                <div
                  id="uni-dropdown-menu"
                  role="menu"
                  aria-label={
                    lang === "bn"
                      ? "বিশ্ববিদ্যালয় ও বৃত্তি"
                      : "University and scholarship"
                  }
                  className="absolute left-0 top-full mt-1.5 z-50 min-w-[240px] bg-white dark:bg-[#112434] border border-[#E2E8F0] dark:border-[#1E3A50] rounded-[12px] shadow-lg p-1.5 flex flex-col"
                >
                  {uniLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      aria-current={isActive(item.href) ? "page" : undefined}
                      onClick={() => setUniDropdownOpen(false)}
                      className={`px-3 py-2.5 rounded-[8px] text-[14px] font-bold whitespace-nowrap transition-colors ${
                        isActive(item.href)
                          ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#007364] dark:text-[#20C8AB]"
                          : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
                      }`}
                    >
                      {lang === "bn" ? item.bn : item.en}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {[
              { href: "/bank-jobs", bn: "ব্যাংক চাকরি", en: "Bank Jobs" },
              { href: "/cv-maker", bn: "CV তৈরি", en: "CV Maker" },
              { href: "/order", bn: "অর্ডার করুন", en: "Order" },
              { href: "/ai-assistant", bn: "AI সহকারী", en: "AI Assistant" },
              { href: "/account", bn: "অ্যাকাউন্ট", en: "Account" },
              { href: "/support", bn: "সহায়তা", en: "Support" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`px-2.5 py-2 rounded-[8px] text-[13px] font-bold whitespace-nowrap transition-colors ${
                  isActive(item.href)
                    ? "bg-[#E6F5F2] dark:bg-[#0D3B36] text-[#007364] dark:text-[#20C8AB]"
                    : "text-[#10283D] dark:text-[#E2E8F0] hover:bg-[#F5F8FA] dark:hover:bg-[#1E3A50]"
                }`}
              >
                {lang === "bn" ? item.bn : item.en}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={lang === "bn" ? "দিন/রাত মোড বদলান" : "Toggle day/night mode"}
              className="bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[10px] cursor-pointer hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E3A50] transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-[#F59E0B]" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === "bn" ? "Switch language to English" : "ভাষা বাংলায় বদলান"}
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
              aria-label={
                mobileOpen
                  ? lang === "bn"
                    ? "মেনু বন্ধ করুন"
                    : "Close menu"
                  : lang === "bn"
                    ? "মেনু খুলুন"
                    : "Open menu"
              }
              aria-expanded={mobileOpen}
              className="xl:hidden inline-flex items-center justify-center bg-[#F5F8FA] dark:bg-[#0B1924] border border-[#E2E8F0] dark:border-[#1E3A50] text-[#09283C] dark:text-white min-h-[44px] min-w-[44px] rounded-[10px] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav aria-label={lang === "bn" ? "মোবাইল মেনু" : "Mobile menu"} className="xl:hidden bg-white dark:bg-[#112434] border-t border-[#E2E8F0] dark:border-[#1E3A50] px-4 py-3 flex flex-col gap-1 max-h-[75vh] overflow-y-auto">
            {[
              { href: "/", bn: "হোম", en: "Home" },
              { href: "/services", bn: "সকল সেবা", en: "All Services" },
              { href: "/jobs", bn: "চাকরির সার্কুলার", en: "Job Circular" },
              { href: "/bank-jobs", bn: "ব্যাংক চাকরি", en: "Bank Jobs" },
              { href: "/cv-maker", bn: "CV তৈরি", en: "CV Maker" },
              { href: "/order", bn: "অর্ডার করুন", en: "Order" },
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
          </nav>
        )}
      </header>

      {/* Compact Mobile Bottom Navigation */}
      <nav aria-label={lang === "bn" ? "নিচের নেভিগেশন" : "Bottom navigation"} className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#112434] border-t border-[#E2E8F0] dark:border-[#1E3A50] grid grid-cols-7 py-1 px-0.5">
        {[
          { href: "/", icon: Home, bn: "হোম", en: "Home" },
          { href: "/jobs", icon: Briefcase, bn: "সার্কুলার", en: "Circular" },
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
              className={`flex flex-col items-center justify-center min-h-[48px] min-w-[44px] px-0.5 text-[11px] font-bold leading-tight ${
                active
                  ? "text-[#008A78] dark:text-[#20C8AB]"
                  : "text-[#475569] dark:text-[#CBD5E1]"
              }`}
            >
              <Icon aria-hidden="true" className="w-5 h-5 mb-0.5 shrink-0" />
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
