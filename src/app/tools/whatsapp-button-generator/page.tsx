"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function WhatsAppButtonGeneratorPage() {
  const [phone, setPhone] = useState("15551234567");
  const [message, setMessage] = useState("Hi! I have a question about a product.");
  const [label, setLabel] = useState("Chat with us");
  const [color, setColor] = useState("#16a34a");
  const [position, setPosition] = useState<"right" | "left">("right");
  const [copied, setCopied] = useState<"link" | "code" | null>(null);

  const cleanPhone = phone.replace(/[^0-9]/g, "");
  const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  const embedCode = `<!-- BikriChat Free WhatsApp Button -->
<a href="${waLink}" target="_blank" rel="noopener noreferrer" style="position:fixed;bottom:20px;${position}:20px;z-index:99999;display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border-radius:9999px;background:${color};color:#ffffff;font-family:system-ui,sans-serif;font-size:14px;font-weight:600;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,0.2);">
  <span>${label}</span>
</a>`;

  function copyText(text: string, type: "link" | "code") {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Free Tool
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            WhatsApp Button Generator
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Generate a customizable floating WhatsApp chat button and direct wa.me link for your online store.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Number (with country code, digits only)
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                placeholder="15551234567"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pre-filled Greeting Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Button Label</label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Button Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300"
                  />
                  <input
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Screen Position</label>
              <div className="flex gap-2">
                {(["right", "left"] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setPosition(pos)}
                    className={`flex-1 rounded-xl border px-4 py-2 text-xs font-bold capitalize ${
                      position === pos
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-300 text-slate-700"
                    }`}
                  >
                    Bottom {pos}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preview & Output */}
          <div className="space-y-5 lg:col-span-6">
            <div className="relative h-56 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200/60 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Live Storefront Preview
              </div>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: color }}
                className={`absolute bottom-5 ${
                  position === "right" ? "right-5" : "left-5"
                } inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:opacity-95`}
              >
                <MessageCircle className="h-4 w-4" />
                {label || "Chat"}
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-600">Direct wa.me Link</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(waLink, "link")}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    {copied === "link" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === "link" ? "Copied" : "Copy"}
                  </button>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                  >
                    Test <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <div className="mt-2 truncate rounded-lg bg-slate-50 p-2.5 font-mono text-xs text-slate-700">
                {waLink}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-400">Embeddable HTML Code</span>
                <button
                  type="button"
                  onClick={() => copyText(embedCode, "code")}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  {copied === "code" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === "code" ? "Copied" : "Copy Snippet"}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
                {embedCode}
              </pre>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
