import React from "react";
import { HomePageClient } from "@/components/HomePageClient";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "BikriChat",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Multi-tenant SaaS for e-commerce stores combining Facebook, Instagram, and WhatsApp marketing automation with lightweight on-site conversion widgets.",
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
