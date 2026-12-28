import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CheckCircle2, Code2, MessageCircle } from "lucide-react";
import { ALL_SOLUTIONS } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function generateStaticParams() {
  return ALL_SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = ALL_SOLUTIONS.find((s) => s.slug === slug);
  if (!solution) return { title: "Solution Not Found" };
  const url = `https://bikrichat.sajedar.com/solutions/${solution.slug}`;
  return {
    title: solution.name,
    description: `${solution.shortDesc} ${solution.behavior}. $${solution.monthlyPriceUsd}/mo with a 14-day free trial.`,
    alternates: {
      canonical: `/solutions/${solution.slug}`,
    },
    openGraph: {
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
      type: "website",
      url,
      title: `${solution.name} | BikriChat Nepal`,
      description: solution.shortDesc,
    },
    twitter: {
      images: ["/twitter-image"],
      card: "summary_large_image",
      title: `${solution.name} | BikriChat Nepal`,
      description: solution.shortDesc,
    },
  };
}

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = ALL_SOLUTIONS.find((s) => s.slug === slug);
  if (!solution) notFound();

  const related = ALL_SOLUTIONS.filter(
    (s) => s.category === solution.category && s.slug !== solution.slug
  ).slice(0, 4);

  const pageUrl = `https://bikrichat.sajedar.com/solutions/${solution.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
          { "@type": "ListItem", position: 2, name: "Solutions", item: "https://bikrichat.sajedar.com/#whatsapp-solutions" },
          { "@type": "ListItem", position: 3, name: solution.name, item: pageUrl },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: `${solution.name} — BikriChat Nepal`,
        url: pageUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: `${solution.shortDesc} ${solution.behavior}.`,
        offers: {
          "@type": "Offer",
          price: String(solution.monthlyPriceUsd),
          priceCurrency: "USD",
          description: `$${solution.monthlyPriceUsd}/mo per module with a 14-day free trial and local NPR billing option for Nepal.`,
        },
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 to-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/#whatsapp-solutions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all Messaging solutions
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <MessageCircle className="h-3.5 w-3.5" />
                Messaging Automation Module
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                ${solution.monthlyPriceUsd}/mo · 14-day free trial
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              {solution.name}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {solution.shortDesc}
            </p>

            <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-4 text-sm text-slate-700">
              <span className="font-bold text-slate-900">Trigger / Behavior: </span>
              {solution.behavior}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Start 14-Day Free Trial
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app/whatsapp"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
              >
                Configure in Dashboard
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <h2 className="text-xl font-extrabold text-slate-950">Key Capabilities</h2>
              <ul className="mt-5 space-y-3.5">
                {solution.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm leading-relaxed text-slate-700">{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5 lg:col-span-5">
              {solution.sampleVariables && solution.sampleVariables.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <Code2 className="h-4 w-4 text-emerald-600" />
                    Supported Dynamic Variables
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {solution.sampleVariables.map((v) => (
                      <code
                        key={v}
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700"
                      >
                        {v}
                      </code>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white">
                <h3 className="text-base font-bold">Built-In Compliance &amp; Controls</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                  <li>• Per-module 14-day free trial</li>
                  <li>• Multi-tenant workspace isolation</li>
                  <li>• Role-based permissions &amp; audit logging</li>
                  <li>• Full consent &amp; opt-out enforcement</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50/70 py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-extrabold text-slate-950">Related Solutions</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/solutions/${r.slug}`}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300"
                >
                  <div className="text-sm font-bold text-slate-900">{r.name}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{r.shortDesc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
