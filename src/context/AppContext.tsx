"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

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

  useEffect(() => {
    const saved = localStorage.getItem("dh360-theme") as Theme | null;
    if (saved === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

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

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const toggleLang = () => setLang((prev) => (prev === "bn" ? "en" : "bn"));

  const toggleSaveJob = (id: string) => {
    setSavedJobIds((prev) => {
      const exists = prev.includes(id);
      showToast(
        exists
          ? lang === "bn"
            ? "সংরক্ষিত তালিকা থেকে সরানো হয়েছে"
            : "Removed from saved list"
          : lang === "bn"
          ? "সুযোগটি সংরক্ষণ করা হয়েছে"
          : "Saved to your list"
      );
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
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
