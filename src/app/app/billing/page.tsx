"use client";

import React, { useEffect, useState } from "react";
import { CreditCard, Receipt } from "lucide-react";
import { ALL_SOLUTIONS } from "@/lib/catalog";
import { Invoice, ModuleSubscription } from "@/lib/types";

export default function BillingAppPage() {
  const [subscriptions, setSubscriptions] = useState<ModuleSubscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  async function loadBilling() {
    const res = await fetch("/api/billing");
    const data = await res.json();
    setSubscriptions(data.subscriptions || []);
    setInvoices(data.invoices || []);
  }

  useEffect(() => {
    loadBilling();
  }, []);

  async function updateModule(moduleSlug: string, action: "start_trial" | "activate" | "cancel") {
    await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleSlug, action }),
    });
    await loadBilling();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">Billing &amp; Per-Module Trials</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every WhatsApp and on-site module includes an independent 14-day trial. Manage active modules and view invoices here.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Active Module Subscriptions ({subscriptions.length})</h2>
        {subscriptions.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <CreditCard className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500">
              No active module trials or subscriptions yet. Enable a module in WhatsApp or Widgets to start its 14-day trial.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {subscriptions.map((sub) => {
              const info = ALL_SOLUTIONS.find((s) => s.slug === sub.moduleSlug);
              return (
                <div key={sub.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{info?.name || sub.moduleSlug}</div>
                    <div className="text-slate-500">
                      ${sub.monthlyPriceUsd}/mo · Trial ends {new Date(sub.trialEndsAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                      {sub.status}
                    </span>
                    {sub.status === "trialing" && (
                      <button
                        type="button"
                        onClick={() => updateModule(sub.moduleSlug, "activate")}
                        className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700"
                      >
                        Activate Plan
                      </button>
                    )}
                    {sub.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => updateModule(sub.moduleSlug, "cancel")}
                        className="rounded-lg border border-slate-300 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Invoices ({invoices.length})</h2>
        {invoices.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <Receipt className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500">No invoices generated yet.</p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-bold text-slate-900">{inv.description}</div>
                  <div className="text-slate-500">{new Date(inv.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="font-bold text-slate-900">
                  ${inv.amountUsd.toFixed(2)} ({inv.status})
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
