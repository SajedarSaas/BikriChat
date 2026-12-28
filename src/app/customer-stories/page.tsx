import React from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import { readDbAsync } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Stories",
  description: "Case studies and merchant results powered by BikriChat Nepal across Facebook, Instagram, and WhatsApp automation.",
  alternates: {
    canonical: "/customer-stories",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: "https://bikrichat.sajedar.com/customer-stories",
    title: "Customer Stories | BikriChat Nepal",
    description: "Case studies and merchant results powered by BikriChat Nepal across Facebook, Instagram, and WhatsApp automation.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Customer Stories | BikriChat Nepal",
    description: "Case studies and merchant results powered by BikriChat Nepal across Facebook, Instagram, and WhatsApp automation.",
  },
};

export default async function CustomerStoriesPage() {
  const db = await readDbAsync();
  const stories = db.customerStories.filter((s) => s.published);
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
      { "@type": "ListItem", position: 2, name: "Customer Stories", item: "https://bikrichat.sajedar.com/customer-stories" },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Customer Stories</h1>
        {stories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">No customer stories yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Verified merchant case studies will appear here once published.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {stories.map((story) => (
              <article key={story.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                    {story.industry}
                  </span>
                  <span>{story.companyName}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-950">{story.headline}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {story.body || story.summary}
                </p>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
