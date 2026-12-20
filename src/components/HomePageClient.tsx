"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { INDUSTRIES, ONSITE_MODULES, WHATSAPP_MODULES } from "@/lib/catalog";
import { useLocale } from "./LocaleProvider";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CustomerJourneyDemo } from "./CustomerJourneyDemo";
import { ContactForm } from "./ContactForm";
import { FaqAccordion } from "./FaqAccordion";

export function HomePageClient() {
  const { dict } = useLocale();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-emerald-50/70 via-white to-white">
          <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-4xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                {dict.hero.badge}
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                {dict.hero.title}
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {dict.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 sm:w-auto"
                >
                  {dict.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#whatsapp-solutions"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 sm:w-auto"
                >
                  {dict.hero.secondaryCta}
                </Link>
              </div>

              <p className="mt-4 text-xs font-medium text-slate-500">{dict.hero.trialNote}</p>
            </div>

            {/* Platform Capability Strip */}
            <div className="mx-auto mt-14 grid max-w-5xl gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-emerald-700">
                  <Zap className="h-5 w-5" />
                  <span className="text-sm font-bold text-slate-900">Per-Module Architecture</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Enable only the WhatsApp flows and on-site widgets your storefront needs, each with a 14-day trial.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-sm font-bold text-slate-900">Built-In Consent & Compliance</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Opt-in evidence logs, quiet hours, frequency caps, STOP keyword handling, and public /unsubscribe controls.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-emerald-700">
                  <BarChart3 className="h-5 w-5" />
                  <span className="text-sm font-bold text-slate-900">Message-Level Attribution</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Track deliveries, clicks, widget conversions, and attributed revenue with natural-language audience segments.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 6-Step Customer Journey */}
        <section className="border-b border-slate-200/80 bg-slate-50/70 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Interactive Flow Preview
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {dict.sections.journeyTitle}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {dict.sections.journeySubtitle}
              </p>
            </div>
            <div className="mt-12">
              <CustomerJourneyDemo />
            </div>
          </div>
        </section>

        {/* Dashboard Preview Section */}
        <section className="border-b border-slate-200/80 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Multi-Tenant Merchant Workspace
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {dict.sections.dashboardTitle}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {dict.sections.dashboardSubtitle}
              </p>
            </div>

            <div className="mt-12 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white shadow-2xl sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div className="flex items-center gap-2.5">
                  <div className="h-3 w-3 rounded-full bg-rose-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="ms-2 text-xs font-semibold text-slate-400">
                    BikriChat Merchant Dashboard
                  </span>
                </div>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  Create Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Attributed Revenue", value: "$0.00", sub: "Updates from real orders" },
                  { label: "Messages Sent", value: "0", sub: "Queue-backed delivery" },
                  { label: "Active Stores", value: "0", sub: "Async snippet + webhooks" },
                  { label: "Widget Conversions", value: "0", sub: "Live storefront telemetry" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
                    <div className="text-xs font-medium text-slate-400">{kpi.label}</div>
                    <div className="mt-2 text-2xl font-extrabold text-white">{kpi.value}</div>
                    <div className="mt-1 text-[11px] text-emerald-400">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Natural-Language Audience Segmentation
                  </div>
                  <div className="mt-3 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-xs text-emerald-300">
                    &quot;Hot Audience: ordered in the last 7 days&quot;
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Automatically compiles into live customer filters (last_order_days ≤ 7) inside your CRM.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Compliance Controls
                  </div>
                  <ul className="mt-3 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Per-channel opt-in evidence
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Quiet hours &amp; frequency caps
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      GDPR / KVKK data export &amp; delete
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WhatsApp Modules */}
        <section id="whatsapp-solutions" className="border-b border-slate-200/80 bg-slate-50/50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <MessageCircle className="h-4 w-4" />
                13 WhatsApp Modules
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {dict.sections.whatsappTitle}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {dict.sections.whatsappSubtitle}
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WHATSAPP_MODULES.map((mod) => (
                <Link
                  key={mod.slug}
                  href={`/solutions/${mod.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        WhatsApp
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        ${mod.monthlyPriceUsd}/mo
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                      {mod.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{mod.shortDesc}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-emerald-700">
                    <span>{dict.common.exploreModule}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* On-Site Conversion Widgets */}
        <section id="onsite-solutions" className="border-b border-slate-200/80 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-4 w-4" />
                {ONSITE_MODULES.length} On-Site Widgets
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {dict.sections.onsiteTitle}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {dict.sections.onsiteSubtitle}
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ONSITE_MODULES.map((mod) => (
                <Link
                  key={mod.slug}
                  href={`/solutions/${mod.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        On-site
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        ${mod.monthlyPriceUsd}/mo
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                      {mod.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{mod.shortDesc}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <span>{dict.common.learnMore}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Free Tools Banner */}
        <section className="border-b border-slate-200/80 bg-emerald-950 py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-800 bg-emerald-900/50 p-7">
                <MessageCircle className="h-7 w-7 text-emerald-400" />
                <h3 className="mt-4 text-xl font-bold">Free WhatsApp Button Generator</h3>
                <p className="mt-2 text-sm text-emerald-100/80">
                  Customize a floating WhatsApp chat button and generate an instant embed snippet and wa.me link for your store.
                </p>
                <Link
                  href="/tools/whatsapp-button-generator"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  Open Button Generator
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="rounded-2xl border border-emerald-800 bg-emerald-900/50 p-7">
                <Calculator className="h-7 w-7 text-emerald-400" />
                <h3 className="mt-4 text-xl font-bold">Free Cart Recovery Calculator</h3>
                <p className="mt-2 text-sm text-emerald-100/80">
                  Enter your monthly abandoned carts and average order value to estimate your WhatsApp cart recovery potential.
                </p>
                <Link
                  href="/tools/cart-recovery-calculator"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-50"
                >
                  Open Calculator
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Industries */}
        <section id="industries" className="border-b border-slate-200/80 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Building2 className="h-4 w-4" />
                12 Industries
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {dict.sections.industriesTitle}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {dict.sections.industriesSubtitle}
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {INDUSTRIES.map((ind) => (
                <Link
                  key={ind.slug}
                  href={`/industries/${ind.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300 hover:bg-emerald-50/30"
                >
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                    {ind.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{ind.shortDesc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Empty-State Customer Stories & Blog Sections (No fabricated data) */}
        <section className="border-b border-slate-200/80 bg-slate-50/70 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <Users className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">{dict.sections.storiesTitle}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  No customer stories published yet.
                </p>
                <Link href="/customer-stories" className="mt-4 inline-block text-xs font-semibold text-emerald-700 hover:underline">
                  View customer stories page →
                </Link>
              </div>
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">{dict.sections.blogTitle}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  No blog articles published yet.
                </p>
                <Link href="/blog" className="mt-4 inline-block text-xs font-semibold text-emerald-700 hover:underline">
                  View blog page →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & FAQ */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Contact Sales &amp; Support
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                  {dict.sections.contactTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{dict.sections.contactSubtitle}</p>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  FAQ
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                  {dict.sections.faqTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Quick answers about modules, trials, webhooks, and privacy compliance.
                </p>
                <div className="mt-6">
                  <FaqAccordion />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
