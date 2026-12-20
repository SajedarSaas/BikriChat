"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Globe,
  Handshake,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { LOCALES } from "@/lib/i18n";
import { LocaleCode, UserRole } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

interface AppShellProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
  };
  tenantName: string;
  children: React.ReactNode;
}

export function AppShell({ user, tenantName, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, dict } = useLocale();

  const navItems = [
    { href: "/app", label: dict.appNav.dashboard, icon: LayoutDashboard },
    { href: "/app/onboarding", label: dict.appNav.stores, icon: Store },
    { href: "/app/whatsapp", label: dict.appNav.whatsapp, icon: MessageCircle },
    { href: "/app/widgets", label: dict.appNav.widgets, icon: Sparkles },
    { href: "/app/customers", label: dict.appNav.customers, icon: Users },
    { href: "/app/consent", label: dict.appNav.consent, icon: ShieldCheck },
    { href: "/app/billing", label: dict.appNav.billing, icon: CreditCard },
    { href: "/app/settings", label: dict.appNav.settings, icon: Settings },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-e border-slate-200 bg-slate-950 text-slate-300 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <MessageCircle className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-white">
              Bikri<span className="text-emerald-400">Chat</span>
            </span>
          </Link>
        </div>

        <div className="border-b border-slate-800 px-5 py-3.5">
          <div className="truncate text-xs font-bold text-white">{tenantName}</div>
          <div className="mt-0.5 text-[11px] capitalize text-emerald-400">
            {user.role.replace("_", " ")}
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          {(user.role === "partner" || user.role === "super_admin") && (
            <Link
              href="/app/partner"
              className={`mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                pathname === "/app/partner"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-emerald-300 hover:bg-slate-800"
              }`}
            >
              <Handshake className="h-4 w-4" />
              {dict.appNav.partner}
            </Link>
          )}

          {user.role === "super_admin" && (
            <Link
              href="/app/admin"
              className={`mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                pathname === "/app/admin"
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-300 hover:bg-slate-800"
              }`}
            >
              <Shield className="h-4 w-4" />
              {dict.appNav.admin}
            </Link>
          )}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as LocaleCode)}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-200 outline-none"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.label})
                </option>
              ))}
            </select>
          </div>
          <div className="truncate text-xs font-semibold text-white">
            {user.firstName} {user.lastName}
          </div>
          <div className="truncate text-[11px] text-slate-400">{user.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {dict.appNav.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Nav Bar */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <Link href="/app" className="font-bold text-slate-900">
            Bikri<span className="text-emerald-600">Chat</span>
          </Link>
          <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
            <Link href="/app" className="rounded-lg px-2 py-1 text-slate-700">Dashboard</Link>
            <Link href="/app/whatsapp" className="rounded-lg px-2 py-1 text-slate-700">WhatsApp</Link>
            <Link href="/app/widgets" className="rounded-lg px-2 py-1 text-slate-700">Widgets</Link>
            <Link href="/app/customers" className="rounded-lg px-2 py-1 text-slate-700">Customers</Link>
            <button type="button" onClick={handleLogout} className="rounded-lg px-2 py-1 text-red-600">
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
