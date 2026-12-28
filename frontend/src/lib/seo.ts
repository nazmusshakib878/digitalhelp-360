import type { Metadata } from "next";

export const SITE_URL = "https://digitalhelp-360.vercel.app";
export const SITE_NAME = "Digital Help 360";

/** Shared per-route metadata: canonical + OpenGraph/Twitter kept in sync. */
export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "bn_BD",
      url: path,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: "/assets/admission-banner.jpg", alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/assets/admission-banner.jpg"],
    },
    ...(noindex
      ? { robots: { index: false, follow: false } }
      : { robots: { index: true, follow: true } }),
  };
}
