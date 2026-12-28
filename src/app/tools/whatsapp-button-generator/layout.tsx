import React from "react";
import type { Metadata } from "next";

const PAGE_URL = "https://bikrichat.sajedar.com/tools/whatsapp-button-generator";
const TITLE = "Free WhatsApp Button Generator";
const DESCRIPTION =
  "Create a customizable floating WhatsApp chat widget, embeddable HTML snippet, and direct wa.me link for your online store in seconds.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/tools/whatsapp-button-generator",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: PAGE_URL,
    title: `${TITLE} | BikriChat Nepal`,
    description: DESCRIPTION,
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: `${TITLE} | BikriChat Nepal`,
    description: DESCRIPTION,
  },
};

export default function WhatsAppButtonGeneratorLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
          { "@type": "ListItem", position: 2, name: "WhatsApp Button Generator", item: PAGE_URL },
        ],
      },
      {
        "@type": "WebApplication",
        name: "BikriChat WhatsApp Button Generator",
        url: PAGE_URL,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: DESCRIPTION,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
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
      {children}
    </>
  );
}
