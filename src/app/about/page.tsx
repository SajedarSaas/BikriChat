import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Globe2, ShieldCheck, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about BikriChat's mission to unify WhatsApp automation and on-site e-commerce conversion widgets.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          About BikriChat
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
          Built for E-Commerce Retention &amp; Storefront Conversion
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
          BikriChat is a multi-tenant SaaS platform combining automated WhatsApp customer journeys
          with lightweight, asynchronous on-site conversion widgets. Merchants activate only the
          modules they need, maintain strict opt-in compliance, and track message-level revenue
          attribution in one workspace.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-6">
            <Zap className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 text-base font-bold text-slate-900">Modular by Design</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Per-module activation and 14-day trials let growing stores scale features step by step.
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
            <h2 className="mt-3 text-base font-bold text-slate-900">Global &amp; Multilingual</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Supports 10 languages including Arabic RTL across Europe, MENA, Turkey, and beyond.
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
