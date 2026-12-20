"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Inbox } from "lucide-react";
import { MessageJob, Store } from "@/lib/types";

interface DashboardData {
  summary: {
    revenueGenerated: number;
    messagesSent: number;
    activeStores: number;
    totalCustomers: number;
    activeWhatsappModules: number;
    activeWidgets: number;
    widgetImpressions: number;
    widgetConversions: number;
  };
  attribution: { moduleSlug: string; messages: number; clicks: number; revenue: number }[];
  recentJobs: MessageJob[];
  stores: Store[];
}

export default function DashboardHomePage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  function exportCsv() {
    if (!data) return;
    const rows = [
      ["Module", "Messages", "Clicks", "AttributedRevenueUSD"],
      ...data.attribution.map((a) => [a.moduleSlug, String(a.messages), String(a.clicks), String(a.revenue)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bikrichat-attribution-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const s = data?.summary;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time attribution, messaging throughput, and active storefront metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <Link
            href="/app/onboarding"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Connect Store
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Revenue Generated</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-950">
            ${(s?.revenueGenerated ?? 0).toFixed(2)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Message-attributed sales</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Messages Sent</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-950">{s?.messagesSent ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {s?.activeWhatsappModules ?? 0} WhatsApp modules active
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">Active Stores</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-950">{s?.activeStores ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">{s?.totalCustomers ?? 0} customers synced</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-semibold text-slate-500">On-Site Widgets</div>
          <div className="mt-2 text-2xl font-extrabold text-slate-950">{s?.activeWidgets ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {s?.widgetImpressions ?? 0} impressions · {s?.widgetConversions ?? 0} conversions
          </div>
        </div>
      </div>

      {/* Attribution & Recent Jobs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900">Message-Level Attribution</h2>
          {!data || data.attribution.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <Inbox className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-xs font-medium text-slate-500">
                No attributed messages yet. Enable a WhatsApp module and send messages to see attribution.
              </p>
            </div>
          ) : (
            <table className="mt-4 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-2">Module</th>
                  <th className="pb-2">Messages</th>
                  <th className="pb-2">Clicks</th>
                  <th className="pb-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.attribution.map((row) => (
                  <tr key={row.moduleSlug}>
                    <td className="py-2.5 font-semibold text-slate-900">{row.moduleSlug}</td>
                    <td className="py-2.5 text-slate-600">{row.messages}</td>
                    <td className="py-2.5 text-slate-600">{row.clicks}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-700">
                      ${row.revenue.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900">Recent Outbound Jobs</h2>
          {!data || data.recentJobs.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <Inbox className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-xs font-medium text-slate-500">
                No outbound jobs queued yet.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {data.recentJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900">{job.recipientPhone}</div>
                    <div className="truncate text-slate-500">{job.moduleSlug} · {job.body}</div>
                  </div>
                  <span className="ms-3 shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
