"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Handshake, Users } from "lucide-react";

interface ReferredTenant {
  id: string;
  name: string;
  createdAt: string;
  stores: number;
  activeModules: number;
  monthlyRevenue: number;
  estimatedCommission: number;
}

interface PartnerData {
  partnerId: string;
  commissionRatePercent: number;
  referredTenants: ReferredTenant[];
  totalCommission: number;
}

export default function PartnerPortalPage() {
  const [data, setData] = useState<PartnerData | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/partner")
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) setError(json.error || "Partner access required.");
        else setData(json);
      })
      .catch(() => setError("Failed to load partner portal."));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm font-semibold text-amber-800">
        {error}
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const referralLink = data ? `${origin}/register?ref=${data.partnerId}` : "";

  function copyLink() {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Handshake className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Partner &amp; Reseller Portal</h1>
          <p className="text-sm text-slate-600">
            Share your unique partner referral link to onboard merchant workspaces and track recurring commissions.
          </p>
        </div>
      </div>

      {/* Referral Link Box */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
          Your Partner Referral Link ({data?.commissionRatePercent ?? 30}% Commission)
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            readOnly
            value={referralLink}
            className="min-w-0 flex-1 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-800"
          />
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Link"}
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Referred Workspaces</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-950">
            {data?.referredTenants.length ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Commission Rate</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-950">
            {data?.commissionRatePercent ?? 30}%
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Estimated Monthly Commission</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
            ${(data?.totalCommission ?? 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Referred Tenants Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Referred Merchant Workspaces</h2>
        {!data || data.referredTenants.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <Users className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500">
              No referred merchants yet. Share your link above to start tracking client workspaces.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2">Workspace</th>
                  <th className="pb-2">Stores</th>
                  <th className="pb-2">Active Modules</th>
                  <th className="pb-2">MRR</th>
                  <th className="pb-2 text-right">Est. Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.referredTenants.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 font-bold text-slate-900">{t.name}</td>
                    <td className="py-3 text-slate-600">{t.stores}</td>
                    <td className="py-3 text-slate-600">{t.activeModules}</td>
                    <td className="py-3 text-slate-600">${t.monthlyRevenue.toFixed(2)}</td>
                    <td className="py-3 text-right font-bold text-emerald-700">
                      ${t.estimatedCommission.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
