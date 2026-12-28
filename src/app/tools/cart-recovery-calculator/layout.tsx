import React from "react";
import type { Metadata } from "next";

const PAGE_URL = "https://bikrichat.sajedar.com/tools/cart-recovery-calculator";
const TITLE = "Free Cart Recovery Calculator";
const DESCRIPTION =
  "Estimate monthly and annual abandoned cart revenue recoverable with automated WhatsApp reminders in NPR, USD, EUR, GBP, TRY, AED, or SAR.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/tools/cart-recovery-calculator",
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

export default function CartRecoveryCalculatorLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
          { "@type": "ListItem", position: 2, name: "Cart Recovery Calculator", item: PAGE_URL },
        ],
      },
      {
        "@type": "WebApplication",
        name: "BikriChat Cart Recovery Calculator",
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
