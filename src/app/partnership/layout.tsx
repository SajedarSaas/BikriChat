import React from "react";
import type { Metadata } from "next";

const PAGE_URL = "https://bikrichat.sajedar.com/partnership";
const TITLE = "Become a Partner";
const DESCRIPTION =
  "Join the BikriChat Nepal partner and reseller program for e-commerce agencies, integrators, and growth consultants.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/partnership",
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

export default function PartnershipLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
      { "@type": "ListItem", position: 2, name: "Become a Partner", item: PAGE_URL },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {children}
    </>
  );
}
