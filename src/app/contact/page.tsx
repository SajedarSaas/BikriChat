import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the BikriChat team for module inquiries, store onboarding, or partner support.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Contact BikriChat
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Reach out with questions about WhatsApp automation, on-site widgets, or compliance.
          </p>
        </div>
        <div className="mt-8">
          <ContactForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
