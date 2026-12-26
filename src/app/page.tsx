import React from "react";
import { HomePageClient } from "@/components/HomePageClient";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "BikriChat Nepal",
    url: "https://bikrichat.sajedar.com",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Self-serve automation platform for Nepali e-commerce stores combining Facebook Messenger, Instagram DM, and WhatsApp sales bots with lightweight on-site conversion widgets.",
    offers: {
      "@type": "Offer",
      priceCurrency: "NPR",
      price: "0",
      description: "14-day free trial per module with transparent monthly NPR plans.",
    },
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
