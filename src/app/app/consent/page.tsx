"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { ConsentLog } from "@/lib/types";

export default function ConsentAppPage() {
  const [logs, setLogs] = useState<ConsentLog[]>([]);
  const [identifier, setIdentifier] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "email" | "sms" | "all">("whatsapp");
  const [status, setStatus] = useState<"opted_in" | "opted_out">("opted_out");
  const [evidence, setEvidence] = useState("");

  async function loadLogs() {
    const res = await fetch("/api/consent");
    const data = await res.json();
    setLogs(data.logs || []);
  }

  useEffect(() => {
    loadLogs();
  }, []);

  async function addRecord(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, channel, status, evidence }),
    });
    setIdentifier("");
    setEvidence("");
    await loadLogs();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Consent &amp; Compliance</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track per-customer opt-in evidence, opt-out keywords (STOP / UNSUBSCRIBE), and public preference changes.
          </p>
        </div>
        <Link
          href="/unsubscribe"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          Open Public /unsubscribe
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <form onSubmit={addRecord} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-12">
        <input
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="Phone or Email *"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
        />
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value as typeof channel)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
        >
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
          <option value="sms">SMS</option>
          <option value="all">All</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
        >
          <option value="opted_in">Opted In</option>
          <option value="opted_out">Opted Out</option>
        </select>
        <input
          value={evidence}
          onChange={(e) => setEvidence(e.target.value)}
          placeholder="Evidence / source note"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
        />
        <button
          type="submit"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 sm:col-span-2"
        >
          Record Log
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Consent Ledger ({logs.length})</h2>
        {logs.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <ShieldCheck className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-500">No consent events logged yet.</p>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{log.identifier}</span>
                  <span className="ms-2 text-slate-500">({log.channel} · {log.source})</span>
                  <div className="mt-0.5 text-[11px] text-slate-500">{log.evidence}</div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    log.status === "opted_in"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {log.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
