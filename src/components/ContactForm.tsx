"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+1", label: "US / CA (+1)" },
  { code: "+90", label: "TR (+90)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+966", label: "SA (+966)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+49", label: "DE (+49)" },
  { code: "+33", label: "FR (+33)" },
  { code: "+34", label: "ES (+34)" },
  { code: "+39", label: "IT (+39)" },
  { code: "+55", label: "BR (+55)" },
  { code: "+62", label: "ID (+62)" },
  { code: "+91", label: "IN (+91)" },
  { code: "+977", label: "NP (+977)" },
];

export function ContactForm() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneCountryCode: "+1",
    phone: "",
    website: "",
    company: "",
    referralSource: "",
    message: "",
    privacyAccepted: false,
    marketingConsent: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit form.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error while submitting form.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Message Received</h3>
        <p className="mt-1 text-sm text-slate-600">
          Thank you for reaching out. Your inquiry has been logged and our team will follow up shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">First Name *</label>
          <input
            required
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            placeholder="First name"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name *</label>
          <input
            required
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            placeholder="Last name"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Work Email *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            placeholder="you@store.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
          <div className="flex gap-2">
            <select
              value={form.phoneCountryCode}
              onChange={(e) => setForm({ ...form, phoneCountryCode: e.target.value })}
              className="w-28 rounded-xl border border-slate-300 bg-white px-2 py-2.5 text-xs font-medium outline-none focus:border-emerald-600"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              placeholder="555 000 0000"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Store Website</label>
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            placeholder="https://yourstore.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Company</label>
          <input
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            placeholder="Company name"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">How did you hear about us?</label>
        <select
          value={form.referralSource}
          onChange={(e) => setForm({ ...form, referralSource: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
        >
          <option value="">Select an option</option>
          <option value="search">Search Engine</option>
          <option value="social">Social Media</option>
          <option value="partner">Agency / Partner Referral</option>
          <option value="colleague">Colleague / Word of Mouth</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
        <textarea
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
          placeholder="Tell us about your store and which modules you are interested in..."
        />
      </div>

      <div className="space-y-2.5 pt-1 text-xs text-slate-600">
        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            required
            checked={form.privacyAccepted}
            onChange={(e) => setForm({ ...form, privacyAccepted: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
          />
          <span>
            I have read and acknowledge the{" "}
            <Link href="/legal/privacy-policy" className="font-semibold text-emerald-700 underline">
              Privacy Notice
            </Link>{" "}
            and{" "}
            <Link href="/legal/data-protection" className="font-semibold text-emerald-700 underline">
              Data Protection
            </Link>{" "}
            terms. *
          </span>
        </label>

        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            checked={form.marketingConsent}
            onChange={(e) => setForm({ ...form, marketingConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
          />
          <span>
            (Optional) I consent to receive product updates and commercial communications from BikriChat.
            You can opt out anytime at{" "}
            <Link href="/unsubscribe" className="font-semibold text-emerald-700 underline">
              /unsubscribe
            </Link>
            .
          </span>
        </label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
