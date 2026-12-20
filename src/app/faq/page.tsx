import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about BikriChat modules, trials, webhooks, and privacy.",
};

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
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
