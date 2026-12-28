import type { MetadataRoute } from "next";
import { ALL_SOLUTIONS, INDUSTRIES, LEGAL_PAGES } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bikrichat.sajedar.com";
  const lastModified = new Date("2026-12-28");

  const staticRoutes = [
    { route: "", priority: 1.0, changeFrequency: "weekly" as const },
    { route: "/pp-comment-auto-reply-facebook", priority: 0.9, changeFrequency: "weekly" as const },
    { route: "/manychat-alternative-nepal", priority: 0.9, changeFrequency: "weekly" as const },
    { route: "/tools/whatsapp-button-generator", priority: 0.8, changeFrequency: "monthly" as const },
    { route: "/tools/cart-recovery-calculator", priority: 0.8, changeFrequency: "monthly" as const },
    { route: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/partnership", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/faq", priority: 0.7, changeFrequency: "monthly" as const },
    { route: "/blog", priority: 0.7, changeFrequency: "weekly" as const },
    { route: "/customer-stories", priority: 0.7, changeFrequency: "weekly" as const },
  ].map(({ route, priority, changeFrequency }) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  const solutionRoutes = ALL_SOLUTIONS.map((s) => ({
    url: `${baseUrl}/solutions/${s.slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const industryRoutes = INDUSTRIES.map((i) => ({
    url: `${baseUrl}/industries/${i.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const legalRoutes = LEGAL_PAGES.map((l) => ({
    url: `${baseUrl}/legal/${l.slug}`,
    lastModified,
    changeFrequency: "yearly" as const,
    priority: 0.4,
  }));

  return [...staticRoutes, ...solutionRoutes, ...industryRoutes, ...legalRoutes];
}
