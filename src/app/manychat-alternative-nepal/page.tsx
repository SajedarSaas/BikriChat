import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "ManyChat Alternative in Nepal (Romanized Nepali + NPR Billing)",
  description:
    "Looking for a ManyChat alternative in Nepal? BikriChat Nepal supports Romanized Nepali replies, Facebook, Instagram, and WhatsApp flows with local NPR billing.",
  alternates: { canonical: "/manychat-alternative-nepal" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BikriChat Nepal — Facebook, Instagram & WhatsApp Automation" }],
    type: "website",
    url: "https://bikrichat.sajedar.com/manychat-alternative-nepal",
    title: "ManyChat Alternative in Nepal (Romanized Nepali + NPR Billing) | BikriChat Nepal",
    description:
      "Looking for a ManyChat alternative in Nepal? BikriChat Nepal supports Romanized Nepali replies, Facebook, Instagram, and WhatsApp flows with local NPR billing.",
  },
  twitter: {
    images: ["/twitter-image"],
    card: "summary_large_image",
    title: "ManyChat Alternative in Nepal | BikriChat Nepal",
    description:
      "Romanized Nepali triggers, Facebook, Instagram, and WhatsApp flows with local NPR billing.",
  },
};

const FAQS = [
  {
    q: "Why switch from ManyChat to BikriChat Nepal?",
    a: "BikriChat Nepal removes the hassle of USD international cards by offering local NPR-friendly billing alongside built-in triggers for Romanized Nepali comments like 'PP', 'kati ho', and 'available cha'.",
  },
  {
    q: "Does BikriChat Nepal cover Facebook, Instagram, and WhatsApp together?",
    a: "Yes. You can automate Facebook Messenger, Instagram DM comment replies, and WhatsApp order/cart workflows from a single self-serve workspace without complex per-channel add-ons.",
  },
  {
    q: "Can I test BikriChat Nepal before paying?",
    a: "Every messaging automation module comes with a 14-day free trial tracked directly in your Billing dashboard.",
  },
];

export default function ManychatAlternativePage() {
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
            name: "ManyChat Alternative in Nepal",
            item: "https://bikrichat.sajedar.com/manychat-alternative-nepal",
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
          Comparison · Nepal
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          The Practical ManyChat Alternative for Nepali Sellers
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Most global chatbot tools bill in USD, require international cards, and struggle with
          Romanized Nepali comments. BikriChat Nepal is built as a straightforward, self-serve
          alternative for small shops handling 5–50+ daily DMs across Facebook, Instagram, and
          WhatsApp.
        </p>

        <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Feature</th>
                <th className="px-4 py-3">BikriChat Nepal</th>
                <th className="px-4 py-3">Global Tools (ManyChat)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="px-4 py-3 font-medium">Billing currency</td>
                <td className="px-4 py-3">NPR (local friendly)</td>
                <td className="px-4 py-3">USD card required</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Romanized Nepali triggers</td>
                <td className="px-4 py-3">Built for &ldquo;PP&rdquo;, &ldquo;kati ho&rdquo;, &ldquo;available cha&rdquo;</td>
                <td className="px-4 py-3">Manual English rules</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Channels</td>
                <td className="px-4 py-3">Facebook, Instagram &amp; WhatsApp</td>
                <td className="px-4 py-3">Add-on pricing per channel</td>
              </tr>
            </tbody>
          </table>
        </div>

        <Link
          href="/register"
          className="mt-8 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          Try BikriChat Nepal Free
        </Link>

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
