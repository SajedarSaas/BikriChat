"use client";

import React, { useEffect, useState } from "react";
import { Download, Plus, Sparkles, Trash2, Users } from "lucide-react";
import { Customer, Segment } from "@/lib/types";

export default function CustomersAppPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [segments, setSegments] = useState<(Segment & { matchCount?: number })[]>([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    messengerId: "",
    instagramId: "",
    birthday: "",
    tags: "",
    messengerConsent: true,
    instagramConsent: true,
    whatsappConsent: true,
    emailConsent: false,
  });
  const [segSentence, setSegSentence] = useState("");
  const [segName, setSegName] = useState("");

  async function loadAll() {
    const [cRes, sRes] = await Promise.all([
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/segments").then((r) => r.json()),
    ]);
    setCustomers(cRes.customers || []);
    setSegments(sRes.segments || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function addCustomer(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      messengerId: "",
      instagramId: "",
      birthday: "",
      tags: "",
      messengerConsent: true,
      instagramConsent: true,
      whatsappConsent: true,
      emailConsent: false,
    });
    await loadAll();
  }

  async function addOrder(customerId: string) {
    const amount = window.prompt("Order amount (USD):", "65.00");
    if (!amount) return;
    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_order", customerId, amount: Number(amount), itemName: "Order Item" }),
    });
    await loadAll();
  }

  async function deleteCustomer(id: string) {
    if (!window.confirm("Permanently delete this customer profile (GDPR/KVKK right to erasure)?")) return;
    await fetch(`/api/customers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
  }

  function exportCustomerJson(customer: Customer) {
    const blob = new Blob([JSON.stringify(customer, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customer-${customer.id}-gdpr-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function createSegment(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/segments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: segName, naturalLanguageQuery: segSentence }),
    });
    setSegName("");
    setSegSentence("");
    await loadAll();
  }

  async function deleteSegment(id: string) {
    await fetch(`/api/segments?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">Customers &amp; AI Segmentation</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage customer profiles, order history, GDPR/KVKK exports, and build segments from a single sentence.
        </p>
      </div>

      {/* Natural-Language Segment Builder */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
          <Sparkles className="h-4 w-4" />
          Natural-Language Audience Segmentation
        </div>
        <form onSubmit={createSegment} className="mt-3 grid gap-3 sm:grid-cols-12">
          <input
            value={segName}
            onChange={(e) => setSegName(e.target.value)}
            placeholder="Segment Name (e.g. Hot Audience)"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm sm:col-span-4"
          />
          <input
            required
            value={segSentence}
            onChange={(e) => setSegSentence(e.target.value)}
            placeholder='Try: "Hot Audience: ordered in the last 7 days" or "spent over 100"'
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm sm:col-span-6"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 sm:col-span-2"
          >
            Create Segment
          </button>
        </form>

        {segments.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {segments.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs"
              >
                <span className="font-bold text-slate-900">{s.name}</span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  {s.matchCount ?? 0} customers
                </span>
                <button type="button" onClick={() => deleteSegment(s.id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Customer Form */}
      <form onSubmit={addCustomer} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Add Customer Profile</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <input
            required
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            placeholder="First Name *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            placeholder="Last Name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="WhatsApp Phone"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={form.messengerId}
            onChange={(e) => setForm({ ...form, messengerId: e.target.value })}
            placeholder="Messenger PSID"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={form.instagramId}
            onChange={(e) => setForm({ ...form, instagramId: e.target.value })}
            placeholder="Instagram IGSID"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-5 text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.whatsappConsent}
                onChange={(e) => setForm({ ...form, whatsappConsent: e.target.checked })}
                className="accent-emerald-600"
              />
              WhatsApp Opt-In
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.emailConsent}
                onChange={(e) => setForm({ ...form, emailConsent: e.target.checked })}
                className="accent-emerald-600"
              />
              Email Opt-In
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      </form>

      {/* Customer Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Customer Directory ({customers.length})</h2>
        {customers.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-12 text-center">
            <Users className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-600">No customers in your database yet.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Phone / Email</th>
                  <th className="pb-2">Consent</th>
                  <th className="pb-2">Orders</th>
                  <th className="pb-2 text-right">GDPR / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-bold text-slate-900">
                      {c.firstName} {c.lastName}
                      {c.birthday && <div className="text-[10px] font-normal text-slate-500">DOB: {c.birthday}</div>}
                    </td>
                    <td className="py-3 text-slate-600">
                      {c.messengerId && <div className="font-semibold text-blue-700">FB: {c.messengerId}</div>}
                      {c.instagramId && <div className="font-semibold text-pink-700">IG: {c.instagramId}</div>}
                      <div>{c.phone || "—"}</div>
                      <div className="text-[10px] text-slate-400">{c.email || "—"}</div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          c.whatsappConsent ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
                        }`}
                      >
                        WA: {c.whatsappConsent ? "Opted In" : "Opted Out"}
                      </span>
                    </td>
                    <td className="py-3 text-slate-700">
                      {c.orders.length} (${c.orders.reduce((s, o) => s + o.amount, 0).toFixed(2)})
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addOrder(c.id)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          + Order
                        </button>
                        <button
                          type="button"
                          onClick={() => exportCustomerJson(c)}
                          title="Export GDPR Data"
                          className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCustomer(c.id)}
                          title="Delete Profile"
                          className="rounded-lg border border-red-200 p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
