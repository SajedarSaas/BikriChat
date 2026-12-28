import React from "react";
import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about BikriChat Nepal modules, 14-day free trials, webhooks, WhatsApp setup, and privacy compliance.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: "https://bikrichat.sajedar.com/faq",
    title: "FAQ | BikriChat Nepal",
    description: "Frequently asked questions about BikriChat Nepal modules, 14-day free trials, webhooks, WhatsApp setup, and privacy compliance.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "FAQ | BikriChat Nepal",
    description: "Frequently asked questions about BikriChat Nepal modules, 14-day free trials, webhooks, WhatsApp setup, and privacy compliance.",
  },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
          { "@type": "ListItem", position: 2, name: "FAQ", item: "https://bikrichat.sajedar.com/faq" },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Everything you need to know about setting up BikriChat for your online store.
        </p>
        <div className="mt-8">
          <FaqAccordion />
        </div>
      </main>
      <Footer />
    </div>
  );
}
