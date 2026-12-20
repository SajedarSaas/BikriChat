"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Globe,
  Menu,
  MessageCircle,
  Sparkles,
  X,
  ArrowRight,
  Wrench,
  Building2,
} from "lucide-react";
import { INDUSTRIES, ONSITE_MODULES, WHATSAPP_MODULES } from "@/lib/catalog";
import { LOCALES } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

type MenuKey = "whatsapp" | "onsite" | "industries" | "tools" | null;

export function Navbar() {
  const { locale, setLocale, dict } = useLocale();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setSignedIn(Boolean(d.user)))
      .catch(() => {});
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md"
      onMouseLeave={() => {
        setOpenMenu(null);
        setLangOpen(false);
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <MessageCircle className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Bikri<span className="text-emerald-600">Chat</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onMouseEnter={() => setOpenMenu("whatsapp")}
            onClick={() => setOpenMenu(openMenu === "whatsapp" ? null : "whatsapp")}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.whatsapp}
            <ChevronDown className="h-4 w-4 opacity-70" />
          </button>

          <button
            type="button"
            onMouseEnter={() => setOpenMenu("onsite")}
            onClick={() => setOpenMenu(openMenu === "onsite" ? null : "onsite")}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.onsite}
            <ChevronDown className="h-4 w-4 opacity-70" />
          </button>

          <button
            type="button"
            onMouseEnter={() => setOpenMenu("industries")}
            onClick={() => setOpenMenu(openMenu === "industries" ? null : "industries")}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.industries}
            <ChevronDown className="h-4 w-4 opacity-70" />
          </button>

          <button
            type="button"
            onMouseEnter={() => setOpenMenu("tools")}
            onClick={() => setOpenMenu(openMenu === "tools" ? null : "tools")}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.tools}
            <ChevronDown className="h-4 w-4 opacity-70" />
          </button>

          <Link
            href="/partnership"
            onMouseEnter={() => setOpenMenu(null)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.partnership}
          </Link>
          <Link
            href="/contact"
            onMouseEnter={() => setOpenMenu(null)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
          >
            {dict.nav.contact}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 lg:flex">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500" />
              {locale.toUpperCase()}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </button>
            {langOpen && (
              <div className="absolute end-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {LOCALES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLocale(item.code);
                      setLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      locale === item.code
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{item.nativeName}</span>
                    <span className="text-[10px] font-bold opacity-60">{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {signedIn ? (
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              {dict.nav.dashboard}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-emerald-700"
              >
                {dict.nav.login}
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                {dict.nav.register}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Desktop Mega-Menus */}
      {openMenu === "whatsapp" && (
        <div className="hidden border-t border-slate-200 bg-white shadow-xl lg:block">
          <div className="mx-auto max-w-7xl px-6 py-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <MessageCircle className="h-4 w-4" />
                WhatsApp Automation Modules ({WHATSAPP_MODULES.length})
              </div>
              <Link
                href="/#whatsapp-solutions"
                onClick={() => setOpenMenu(null)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View all WhatsApp solutions →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 xl:grid-cols-4">
              {WHATSAPP_MODULES.map((m) => (
                <Link
                  key={m.slug}
                  href={`/solutions/${m.slug}`}
                  onClick={() => setOpenMenu(null)}
                  className="group rounded-xl border border-transparent p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                >
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                    {m.name}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{m.behavior}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {openMenu === "onsite" && (
        <div className="hidden border-t border-slate-200 bg-white shadow-xl lg:block">
          <div className="mx-auto max-w-7xl px-6 py-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-4 w-4" />
                On-Site Conversion Widgets ({ONSITE_MODULES.length})
              </div>
              <Link
                href="/#onsite-solutions"
                onClick={() => setOpenMenu(null)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View all On-site widgets →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 xl:grid-cols-4">
              {ONSITE_MODULES.map((m) => (
                <Link
                  key={m.slug}
                  href={`/solutions/${m.slug}`}
                  onClick={() => setOpenMenu(null)}
                  className="group rounded-xl border border-transparent p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                >
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                    {m.name}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{m.shortDesc}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {openMenu === "industries" && (
        <div className="hidden border-t border-slate-200 bg-white shadow-xl lg:block">
          <div className="mx-auto max-w-7xl px-6 py-6">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Building2 className="h-4 w-4" />
              Industries ({INDUSTRIES.length})
            </div>
            <div className="grid grid-cols-3 gap-2.5 xl:grid-cols-4">
              {INDUSTRIES.map((ind) => (
                <Link
                  key={ind.slug}
                  href={`/industries/${ind.slug}`}
                  onClick={() => setOpenMenu(null)}
                  className="group rounded-xl border border-transparent p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                >
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                    {ind.name}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-slate-500">{ind.shortDesc}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {openMenu === "tools" && (
        <div className="hidden border-t border-slate-200 bg-white shadow-xl lg:block">
          <div className="mx-auto max-w-4xl px-6 py-6">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <Wrench className="h-4 w-4" />
              Free E-Commerce Utilities
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Link
                href="/tools/whatsapp-button-generator"
                onClick={() => setOpenMenu(null)}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div className="text-sm font-bold text-slate-900">WhatsApp Button Generator</div>
                <p className="mt-1 text-xs text-slate-600">
                  Create a custom floating WhatsApp chat widget and wa.me link for your storefront in seconds.
                </p>
              </Link>
              <Link
                href="/tools/cart-recovery-calculator"
                onClick={() => setOpenMenu(null)}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div className="text-sm font-bold text-slate-900">Cart Recovery Calculator</div>
                <p className="mt-1 text-xs text-slate-600">
                  Estimate recoverable monthly and annual revenue from automated WhatsApp cart reminders.
                </p>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/#whatsapp-solutions" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.whatsapp}
            </Link>
            <Link href="/#onsite-solutions" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.onsite}
            </Link>
            <Link href="/#industries" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.industries}
            </Link>
            <Link href="/tools/whatsapp-button-generator" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              WhatsApp Button Generator
            </Link>
            <Link href="/tools/cart-recovery-calculator" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              Cart Recovery Calculator
            </Link>
            <Link href="/partnership" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.partnership}
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.about}
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
              {dict.nav.contact}
            </Link>
            <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
              {LOCALES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    locale === item.code ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-800">
                {dict.nav.login}
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white">
                {dict.nav.register}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
