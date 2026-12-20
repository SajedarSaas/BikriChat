import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { LEGAL_PAGES } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function generateStaticParams() {
  return LEGAL_PAGES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = LEGAL_PAGES.find((l) => l.slug === slug);
  if (!page) return { title: "Legal Document Not Found" };
  return {
    title: page.title,
    description: page.summary,
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = LEGAL_PAGES.find((l) => l.slug === slug);
  if (!page) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                <Shield className="h-4 w-4 text-emerald-600" />
                Legal Documents
              </div>
              <nav className="mt-3 space-y-1">
                {LEGAL_PAGES.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/legal/${item.slug}`}
                    className={`block rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      item.slug === page.slug
                        ? "bg-emerald-600 text-white"
                        : "text-slate-700 hover:bg-slate-200/70"
                    }`}
                  >
                    {item.title}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          <article className="lg:col-span-9">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              {page.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{page.summary}</p>
            <div className="mt-8 space-y-6">
              {page.sections.map((sec) => (
                <section key={sec.heading} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-bold text-slate-900">{sec.heading}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{sec.body}</p>
                </section>
              ))}
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
