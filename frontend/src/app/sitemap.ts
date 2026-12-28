import type { MetadataRoute } from "next";
import { SERVICES } from "@/data/services";
import { SITE_URL } from "@/lib/seo";

const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/jobs", priority: 0.9 },
  { path: "/bank-jobs", priority: 0.8 },
  { path: "/cv-maker", priority: 0.8 },
  { path: "/order", priority: 0.9 },
  { path: "/ai-assistant", priority: 0.6 },
  { path: "/support", priority: 0.6 },
  { path: "/admissions/xi-hsc", priority: 0.8 },
  { path: "/admissions/national-university", priority: 0.8 },
  { path: "/admissions/public-university", priority: 0.8 },
  { path: "/admissions/private-university", priority: 0.8 },
  { path: "/admissions/scholarship", priority: 0.8 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    ...STATIC_ROUTES.map(({ path, priority }) => ({
      url: `${SITE_URL}${path === "/" ? "" : path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority,
    })),
    ...SERVICES.map((service) => ({
      url: `${SITE_URL}/services/${service.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
