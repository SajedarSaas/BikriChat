import React from "react";
import type { Metadata } from "next";
import { WHATSAPP_MODULES } from "@/lib/catalog";
import { HomePageClient } from "@/components/HomePageClient";

const PAGE_URL = "https://bikrichat.sajedar.com";
const TITLE = "BikriChat Nepal — Self-Serve Facebook, Instagram & WhatsApp Automation";
const DESCRIPTION =
  "Self-serve automation for Nepali online shops: Facebook PP comment auto-reply, Instagram DM flows, WhatsApp order tracking, and on-site conversion widgets with NPR pricing.";

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    siteName: "BikriChat Nepal",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function HomePage() {
  const prices = WHATSAPP_MODULES.map((m) => m.monthlyPriceUsd);
  const lowPrice = Math.min(...prices);
  const highPrice = Math.max(...prices);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${PAGE_URL}/#organization`,
        name: "BikriChat Nepal",
        url: PAGE_URL,
        logo: `${PAGE_URL}/apple-icon`,
        description: DESCRIPTION,
        parentOrganization: {
          "@type": "Organization",
          "@id": "https://www.sajedar.com/#organization",
          name: "Sajedar",
          url: "https://www.sajedar.com",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${PAGE_URL}/#website`,
        name: "BikriChat Nepal",
        url: PAGE_URL,
        publisher: {
          "@id": `${PAGE_URL}/#organization`,
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${PAGE_URL}/#software`,
        name: "BikriChat Nepal",
        url: PAGE_URL,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "Self-serve automation platform for Nepali e-commerce stores combining Facebook Messenger, Instagram DM, and WhatsApp sales bots with lightweight on-site conversion widgets.",
        publisher: {
          "@id": `${PAGE_URL}/#organization`,
        },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: String(lowPrice),
          highPrice: String(highPrice),
          offerCount: WHATSAPP_MODULES.length,
          description: `Per-module subscriptions from $${lowPrice}/mo to $${highPrice}/mo with a 14-day free trial per module and local NPR billing option for Nepali merchants.`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageClient />
    </>
  );
}
