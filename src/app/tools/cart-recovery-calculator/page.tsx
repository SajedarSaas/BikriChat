"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function CartRecoveryCalculatorPage() {
  const [abandonedCarts, setAbandonedCarts] = useState(500);
  const [aov, setAov] = useState(75);
  const [recoveryRate, setRecoveryRate] = useState(15);
  const [currency, setCurrency] = useState("$");

  const recoveredOrders = Math.round((abandonedCarts * recoveryRate) / 100);
  const monthlyRevenue = recoveredOrders * aov;
  const annualRevenue = monthlyRevenue * 12;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <Calculator className="h-3.5 w-3.5" />
            Free Tool
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Cart Recovery Calculator
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Estimate how many abandoned carts and how much revenue automated WhatsApp reminders could recover for your store.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label>Monthly Abandoned Carts</label>
                <span className="font-bold text-emerald-700">{abandonedCarts.toLocaleString()}</span>
              </div>
              <input
                type="number"
                min={0}
                value={abandonedCarts}
                onChange={(e) => setAbandonedCarts(Math.max(0, Number(e.target.value)))}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="$">USD ($)</option>
                  <option value="NPR ">NPR (Rs.)</option>
                  <option value="€">EUR (€)</option>
                  <option value="₺">TRY (₺)</option>
                  <option value="£">GBP (£)</option>
                  <option value="AED ">AED</option>
                  <option value="SAR ">SAR</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Average Order Value (AOV)
                </label>
                <input
                  type="number"
                  min={0}
                  value={aov}
                  onChange={(e) => setAov(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label>Conservative Recovery Rate</label>
                <span className="font-bold text-emerald-700">{recoveryRate}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={45}
                value={recoveryRate}
                onChange={(e) => setRecoveryRate(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>1%</span>
                <span>15% typical</span>
                <span>45%</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-900 bg-slate-950 p-7 text-white lg:col-span-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Estimated Recovery Potential
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <div className="text-xs text-slate-400">Recovered Orders / mo</div>
                  <div className="mt-1 text-2xl font-extrabold">{recoveredOrders.toLocaleString()}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <div className="text-xs text-slate-400">Recovered Revenue / mo</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-400">
                    {currency}
                    {monthlyRevenue.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-emerald-800/70 bg-emerald-950/60 p-5">
                <div className="text-xs text-emerald-200">Estimated Annual Recovered Revenue</div>
                <div className="mt-1 text-3xl font-extrabold text-white">
                  {currency}
                  {annualRevenue.toLocaleString()}
                </div>
              </div>
            </div>

            <Link
              href="/register"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              Start 14-Day Cart Recovery Trial
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
