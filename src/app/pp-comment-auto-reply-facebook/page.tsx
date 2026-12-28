import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Facebook PP & Price Comment Auto-Reply Tool Nepal",
  description:
    "Automatically reply to 'PP', 'Price?', and 'Available?' comments on Facebook and Instagram in Nepal, sending instant DM prices in NPR.",
  alternates: { canonical: "/pp-comment-auto-reply-facebook" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: "https://bikrichat.sajedar.com/pp-comment-auto-reply-facebook",
    title: "Facebook PP & Price Comment Auto-Reply Tool Nepal | BikriChat Nepal",
    description:
      "Automatically reply to 'PP', 'Price?', and 'Available?' comments on Facebook and Instagram in Nepal, sending instant DM prices in NPR.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "Facebook PP & Price Comment Auto-Reply Tool Nepal | BikriChat Nepal",
    description:
      "Auto-reply to 'PP', 'kati ho', and 'available cha' comments on Facebook & Instagram with instant NPR DM prices.",
  },
};

const FAQS = [
  {
    q: "Can it auto-reply to 'PP' and Romanized Nepali comments?",
    a: "Yes. BikriChat Nepal detects keywords like 'PP', 'price', 'kati ho', 'available cha', and 'inbox' on your Facebook and Instagram posts, replies publicly, and sends the product price via DM.",
  },
  {
    q: "Does this replace my Facebook Page inbox?",
    a: "No. Your team keeps full access to your Page inbox and can jump into any conversation at any time while automated replies handle repetitive price checks.",
  },
];

export default function PpAutoReplyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bikrichat.sajedar.com" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Facebook PP & Price Comment Auto-Reply",
            item: "https://bikrichat.sajedar.com/pp-comment-auto-reply-facebook",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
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
      <main className="mx-auto max-w-4xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          BikriChat Nepal
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Auto-Reply to &ldquo;PP&rdquo; &amp; &ldquo;Price?&rdquo; Comments on Facebook in Nepal
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Stop losing buyers who comment &ldquo;PP&rdquo; or &ldquo;price kati ho?&rdquo; and wait
          hours for a reply. BikriChat Nepal responds instantly in the comments and opens a private
          Messenger or Instagram DM with your price in Rs., stock status, and delivery options.
        </p>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-bold text-slate-900">How it works</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>Connect your Facebook Page or Instagram Business account.</li>
            <li>Set trigger words such as PP, price, kati, inbox, or order.</li>
            <li>Choose a public reply plus a private DM template with Rs. pricing and eSewa/COD info.</li>
          </ol>
          <Link
            href="/register"
            className="mt-6 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Start 14-Day Free Trial
          </Link>
        </section>

        <section className="mt-12 space-y-4">
          <h2 className="text-xl font-bold text-slate-950">Frequently Asked Questions</h2>
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.a}</p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
