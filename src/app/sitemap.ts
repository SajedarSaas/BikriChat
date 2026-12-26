import type { MetadataRoute } from "next";
import { ALL_SOLUTIONS, INDUSTRIES, LEGAL_PAGES } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bikrichat.sajedar.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/partnership",
    "/contact",
    "/faq",
    "/blog",
    "/customer-stories",
    "/pp-comment-auto-reply-facebook",
    "/manychat-alternative-nepal",
    "/tools/whatsapp-button-generator",
    "/tools/cart-recovery-calculator",
    "/login",
    "/register",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const solutionRoutes = ALL_SOLUTIONS.map((s) => ({
    url: `${baseUrl}/solutions/${s.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const industryRoutes = INDUSTRIES.map((i) => ({
    url: `${baseUrl}/industries/${i.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const legalRoutes = LEGAL_PAGES.map((l) => ({
    url: `${baseUrl}/legal/${l.slug}`,
    lastModified: now,
    changeFrequency: "yearly" as const,
    priority: 0.4,
  }));

  return [...staticRoutes, ...solutionRoutes, ...industryRoutes, ...legalRoutes];
}
