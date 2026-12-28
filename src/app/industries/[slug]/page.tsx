import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2 } from "lucide-react";
import { ALL_SOLUTIONS, INDUSTRIES } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = INDUSTRIES.find((i) => i.slug === slug);
  if (!industry) return { title: "Industry Not Found" };
  const url = `https://bikrichat.sajedar.com/industries/${industry.slug}`;
  return {
    title: `${industry.name} Solutions`,
    description: industry.shortDesc,
    alternates: {
      canonical: `/industries/${industry.slug}`,
    },
    openGraph: {
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
      type: "website",
      url,
      title: `${industry.name} Solutions | BikriChat Nepal`,
      description: industry.shortDesc,
    },
    twitter: {
      images: ["/twitter-image"],
      card: "summary_large_image",
      title: `${industry.name} Solutions | BikriChat Nepal`,
      description: industry.shortDesc,
    },
  };
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = INDUSTRIES.find((i) => i.slug === slug);
  if (!industry) notFound();

  const recommended = ALL_SOLUTIONS.filter((s) =>
    industry.recommendedModules.includes(s.slug)
  );

  const pageUrl = `https://bikrichat.sajedar.com/industries/${industry.slug}`;
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
      { "@type": "ListItem", position: 2, name: "Industries", item: "https://bikrichat.sajedar.com/#industries" },
      { "@type": "ListItem", position: 3, name: industry.name, item: pageUrl },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/60 to-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/#industries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All 12 Industries
            </Link>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Building2 className="h-3.5 w-3.5" />
              Industry Playbook
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              BikriChat for {industry.name}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
              {industry.shortDesc}
            </p>
            <div className="mt-7">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Start 14-Day Free Trial
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-extrabold text-slate-950">
              Key Challenges Solved in {industry.name}
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {industry.challenges.map((c) => (
                <div key={c} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{c}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-14 text-xl font-extrabold text-slate-950">
              Recommended Modules for {industry.name}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {recommended.map((mod) => (
                <Link
                  key={mod.slug}
                  href={`/solutions/${mod.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-700">
                      {mod.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      ${mod.monthlyPriceUsd}/mo
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                    {mod.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{mod.shortDesc}</p>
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
