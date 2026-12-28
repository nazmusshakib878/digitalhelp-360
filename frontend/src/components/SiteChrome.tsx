"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GlobalModals } from "@/components/GlobalModals";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

/**
 * Public site chrome (header/nav, footer, modals, floating WhatsApp).
 * The admin panel is intentionally clean — owner's instruction: no site
 * menu or extra features there, only the order lists. So /admin renders
 * its content alone, with its own simple admin header inside the page.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname?.startsWith("/admin/");

  // Body has bottom padding for the public mobile bottom navigation;
  // admin has no bottom nav, so drop that empty space there.
  useEffect(() => {
    if (!isAdmin) return;
    const previous = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "0px";
    return () => {
      document.body.style.paddingBottom = previous;
    };
  }, [isAdmin]);

  if (isAdmin) {
    return <main className="flex-1 w-full">{children}</main>;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 w-full">{children}</main>
      <SiteFooter />
      <GlobalModals />
      <WhatsAppFloat />
    </>
  );
}
