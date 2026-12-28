"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";

type Lang = "bn" | "en";
type Theme = "light" | "dark";

type AppContextType = {
  lang: Lang;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  savedJobIds: string[];
  toggleSaveJob: (id: string) => void;
  openBooking: (serviceTitle: string) => void;
  bookingTitle: string | null;
  closeBooking: () => void;
  loginOpen: boolean;
  setLoginOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("bn");
  const [theme, setTheme] = useState<Theme>("light");
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  // Hydration-safe: read persisted preferences from localStorage after mount.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const saved = localStorage.getItem("dh360-theme") as Theme | null;
    if (saved === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
    const savedLang = localStorage.getItem("dh360-lang");
    if (savedLang === "en" || savedLang === "bn") {
      setLang(savedLang);
      document.documentElement.lang = savedLang;
    } else {
      // No saved preference: default is Bengali, matching <html lang="bn">.
      document.documentElement.lang = "bn";
    }
    try {
      const savedJobs = JSON.parse(localStorage.getItem("dh360-saved-jobs") || "[]");
      if (Array.isArray(savedJobs)) {
        setSavedJobIds(savedJobs.filter((x) => typeof x === "string"));
      }
    } catch {
      // ignore corrupted saved-jobs value
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("dh360-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };
  const [bookingTitle, setBookingTitle] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    // Cancel any pending dismissal so a newer toast is not cleared early
    // by the previous toast's timer.
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const toggleLang = () =>
    setLang((prev) => {
      const next = prev === "bn" ? "en" : "bn";
      localStorage.setItem("dh360-lang", next);
      document.documentElement.lang = next;
      return next;
    });

  const toggleSaveJob = (id: string) => {
    const exists = savedJobIds.includes(id);
    const next = exists
      ? savedJobIds.filter((item) => item !== id)
      : [...savedJobIds, id];
    setSavedJobIds(next);
    localStorage.setItem("dh360-saved-jobs", JSON.stringify(next));
    showToast(
      exists
        ? lang === "bn"
          ? "সংরক্ষিত তালিকা থেকে সরানো হয়েছে"
          : "Removed from saved list"
        : lang === "bn"
          ? "সুযোগটি সংরক্ষণ করা হয়েছে"
          : "Saved to your list"
    );
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        toggleLang,
        theme,
        toggleTheme,
        savedJobIds,
        toggleSaveJob,
        openBooking: (title) => setBookingTitle(title),
        bookingTitle,
        closeBooking: () => setBookingTitle(null),
        loginOpen,
        setLoginOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
