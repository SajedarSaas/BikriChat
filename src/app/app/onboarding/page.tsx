"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Plus, Store as StoreIcon, Trash2 } from "lucide-react";
import { Store } from "@/lib/types";

export default function OnboardingStoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [form, setForm] = useState({
    name: "",
    domain: "",
    currency: "USD",
    timezone: "UTC",
    whatsappNumber: "",
    keepExistingWhatsappApp: true,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadStores() {
    const res = await fetch("/api/stores");
    const data = await res.json();
    setStores(data.stores || []);
  }

  useEffect(() => {
    loadStores();
  }, []);

  async function handleAddStore(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Could not connect store.");
      else {
        setForm({
          name: "",
          domain: "",
          currency: "USD",
          timezone: "UTC",
          whatsappNumber: "",
          keepExistingWhatsappApp: true,
        });
        await loadStores();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/stores?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadStores();
  }

  function copyText(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">Store Connection &amp; Setup Wizard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Connect your online store via our platform-independent async JavaScript snippet and idempotent webhooks, and configure your WhatsApp number settings.
        </p>
      </div>

      {/* Add Store Form */}
      <form onSubmit={handleAddStore} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Connect a New Store</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Store Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
              placeholder="My Online Store"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Store Domain *</label>
            <input
              required
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
              placeholder="mystore.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="TRY">TRY</option>
              <option value="GBP">GBP</option>
              <option value="AED">AED</option>
              <option value="SAR">SAR</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp Number</label>
            <input
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
              placeholder="+15551234567"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={form.keepExistingWhatsappApp}
            onChange={(e) => setForm({ ...form, keepExistingWhatsappApp: e.target.checked })}
            className="h-4 w-4 accent-emerald-600"
          />
          Keep using existing WhatsApp Business app number alongside BikriChat
        </label>

        {error && <div className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Connecting..." : "Connect Store"}
        </button>
      </form>

      {/* Connected Stores */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Connected Stores ({stores.length})</h2>
        {stores.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <StoreIcon className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-600">No stores connected yet.</p>
            <p className="mt-1 text-xs text-slate-400">
              Add your first store above to generate your async JavaScript widget snippet and webhook credentials.
            </p>
          </div>
        ) : (
          stores.map((store) => {
            const snippet = `<script async src="${origin}/api/widget.js?storeId=${store.id}"></script>`;
            return (
              <div key={store.id} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-slate-950">{store.name}</div>
                    <div className="text-xs text-slate-500">
                      {store.domain} · {store.currency} · WhatsApp: {store.whatsappNumber || "Not set"}
                      {store.keepExistingWhatsappApp ? " (Coexistence enabled)" : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(store.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-950 p-4 text-white">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                      <span>Async On-Site Snippet</span>
                      <button
                        type="button"
                        onClick={() => copyText(snippet, `snip-${store.id}`)}
                        className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                      >
                        {copiedId === `snip-${store.id}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedId === `snip-${store.id}` ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-emerald-300">{snippet}</pre>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
                    <div className="font-bold text-slate-800">Idempotent Webhook Endpoint</div>
                    <div className="font-mono text-[11px] text-slate-600">POST {origin}/api/webhooks/store</div>
                    <div className="font-mono text-[11px] text-slate-600">x-bikrichat-store-id: {store.id}</div>
                    <div className="font-mono text-[11px] text-slate-600">x-bikrichat-webhook-secret: {store.webhookSecret}</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
