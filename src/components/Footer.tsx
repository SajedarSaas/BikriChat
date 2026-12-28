"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { LEGAL_PAGES } from "@/lib/catalog";
import { LOCALES } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

export function Footer() {
  const { locale, setLocale } = useLocale();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <MessageCircle className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-white">
                Bikri<span className="text-emerald-400">Chat</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Multi-tenant e-commerce messaging platform for Facebook Messenger, Instagram DM, and
              WhatsApp marketing automation.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    locale === l.code
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/#whatsapp-solutions" className="hover:text-emerald-400">Messaging Automation</Link></li>
              <li><Link href="/pp-comment-auto-reply-facebook" className="hover:text-emerald-400">Facebook PP Auto-Reply</Link></li>
              <li><Link href="/manychat-alternative-nepal" className="hover:text-emerald-400">ManyChat Alternative Nepal</Link></li>
              <li><Link href="/#industries" className="hover:text-emerald-400">Industries</Link></li>
              <li><Link href="/tools/whatsapp-button-generator" className="hover:text-emerald-400">WhatsApp Button Generator</Link></li>
              <li><Link href="/tools/cart-recovery-calculator" className="hover:text-emerald-400">Cart Recovery Calculator</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-emerald-400">About</Link></li>
              <li><Link href="/partnership" className="hover:text-emerald-400">Become a Partner</Link></li>
              <li><Link href="/customer-stories" className="hover:text-emerald-400">Customer Stories</Link></li>
              <li><Link href="/blog" className="hover:text-emerald-400">Blog & Articles</Link></li>
              <li><Link href="/faq" className="hover:text-emerald-400">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-emerald-400">Contact</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Legal & Trust</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {LEGAL_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link href={`/legal/${page.slug}`} className="hover:text-emerald-400">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} BikriChat. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/llms.txt" className="hover:text-slate-300">llms.txt</Link>
            <Link href="/sitemap.xml" className="hover:text-slate-300">Sitemap</Link>
            <a href="https://sajedar.com" target="_blank" rel="noopener" className="hover:text-slate-300">
              Part of Sajedar.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
