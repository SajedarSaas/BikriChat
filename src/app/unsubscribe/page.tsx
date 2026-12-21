"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function UnsubscribePage() {
  const [identifier, setIdentifier] = useState("");
  const [channel, setChannel] = useState<
    "messenger" | "instagram" | "whatsapp" | "email" | "sms" | "all"
  >("messenger");
  const [status, setStatus] = useState<"opted_out" | "opted_in">("opted_out");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, channel, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update preferences.");
      } else {
        setSaved(true);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-950">
            Communication Preferences
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Manage your channel-specific consent or unsubscribe from automated WhatsApp, email, or SMS messages.
          </p>

          {saved ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-5 w-5" />
                Preferences Updated
              </div>
              <p className="mt-1 text-xs text-emerald-700">
                Your preference ({channel}: {status === "opted_out" ? "Unsubscribed" : "Subscribed"}) for{" "}
                <strong>{identifier}</strong> has been recorded in the consent ledger.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number or Email Address *
                </label>
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                  placeholder="+15551234567 or you@example.com"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Channel</label>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(
                      e.target.value as
                        | "messenger"
                        | "instagram"
                        | "whatsapp"
                        | "email"
                        | "sms"
                        | "all"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="messenger">Facebook Messenger</option>
                  <option value="instagram">Instagram DM</option>
                  <option value="whatsapp">WhatsApp Messages</option>
                  <option value="email">Email Messages</option>
                  <option value="sms">SMS Messages</option>
                  <option value="all">All Channels</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus("opted_out")}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
                      status === "opted_out"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-300 text-slate-700"
                    }`}
                  >
                    Unsubscribe / Opt Out
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("opted_in")}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
                      status === "opted_in"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-300 text-slate-700"
                    }`}
                  >
                    Re-Subscribe / Opt In
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Preference"}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
