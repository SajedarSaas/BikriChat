import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { LOCALES } from "@/lib/i18n";

const languagesMap: Record<string, string> = {};
for (const l of LOCALES) {
  languagesMap[l.code] = `/?lang=${l.code}`;
}

export const metadata: Metadata = {
  title: {
    default: "BikriChat — WhatsApp Marketing Automation & On-Site E-Commerce Widgets",
    template: "%s | BikriChat",
  },
  description:
    "Multi-tenant SaaS for e-commerce stores combining WhatsApp marketing automation, cart recovery, order tracking, chat flows, and lightweight on-site conversion widgets.",
  openGraph: {
    type: "website",
    siteName: "BikriChat",
    title: "BikriChat — WhatsApp Marketing Automation & On-Site Conversion Suite",
    description:
      "Automate WhatsApp sales journeys and deploy high-converting asynchronous storefront widgets from one platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BikriChat — WhatsApp Marketing Automation & On-Site Widgets",
    description:
      "Turn WhatsApp and storefront visitors into repeat e-commerce sales.",
  },
  alternates: {
    languages: languagesMap,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
