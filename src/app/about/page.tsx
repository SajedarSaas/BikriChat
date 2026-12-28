import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Globe2, ShieldCheck, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about BikriChat Nepal's mission to bring affordable Facebook, Instagram, and WhatsApp automation with NPR billing to Nepali shops and global online stores.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: "https://bikrichat.sajedar.com/about",
    title: "About | BikriChat Nepal",
    description:
      "Built for Nepali e-commerce sellers and global online stores: Facebook PP comment auto-reply, Instagram DM flows, and WhatsApp automation.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "About | BikriChat Nepal",
    description:
      "Built for Nepali e-commerce sellers and global online stores: Facebook PP comment auto-reply, Instagram DM flows, and WhatsApp automation.",
  },
};

export default function AboutPage() {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
      { "@type": "ListItem", position: 2, name: "About", item: "https://bikrichat.sajedar.com/about" },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          About BikriChat Nepal
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
          Built for Nepali Online Shops &amp; Global E-Commerce Stores
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
          BikriChat Nepal (part of{" "}
          <a
            href="https://sajedar.com"
            target="_blank"
            rel="noopener"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Sajedar.com
          </a>
          ) is a multi-tenant SaaS platform combining Facebook PP comment auto-reply, Instagram DM
          flows, automated WhatsApp customer journeys, and lightweight on-site conversion widgets.
          Purpose-built for Nepali sellers with Romanized Nepali triggers and NPR billing—while
          remaining ready for online stores worldwide.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-6">
            <Zap className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Modular by Design</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Per-module activation and 14-day trials let growing Nepali and global stores scale features step by step.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Privacy &amp; Consent First</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Built-in consent logs, quiet hours, frequency caps, and GDPR/KVKK data controls.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <Globe2 className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Nepal-First &amp; Multilingual</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Romanized Nepali keyword support and local NPR billing, plus 10 interface languages including Arabic RTL for global stores.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Start 14-Day Free Trial
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
