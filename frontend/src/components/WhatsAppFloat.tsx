"use client";

import { usePathname } from "next/navigation";
import { supportWhatsAppMessageBn, whatsappLink } from "@/lib/order";

/** Floating WhatsApp button (01926801880). Hidden in admin so it never
 *  covers admin actions; sits above the mobile bottom navigation. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <a
      href={whatsappLink(supportWhatsAppMessageBn())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp-এ মেসেজ করুন: 01926801880"
      title="WhatsApp: 01926801880"
      className="fixed bottom-20 md:bottom-6 right-4 z-40 size-14 rounded-full bg-[#25D366] hover:bg-[#1DA851] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
    >
      <svg
        viewBox="0 0 32 32"
        className="size-8"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5.1 2.4 7.2L4 29l7.1-2.3c1.5.8 3.2 1.2 4.9 1.2 6.6 0 12-5.3 12-11.9S22.6 3 16 3Zm5.9 16.9c-.3.8-1.6 1.6-2.3 1.6-.6.1-1.3.2-4.3-1-3.6-1.5-5.9-5.2-6.1-5.4-.2-.3-1.4-1.9-1.4-3.7s.9-2.6 1.2-3c.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6l1.1 2.7c.1.2.2.5 0 .8l-.5.7-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.6.1.8-.1l1-1.2c.2-.3.5-.2.8-.1l2.7 1.3c.3.1.5.2.6.4 0 .1 0 .8-.3 1.5Z" />
      </svg>
    </a>
  );
}
