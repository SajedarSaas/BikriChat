"use client";

import React, { useEffect, useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import { ONSITE_MODULES } from "@/lib/catalog";
import { SurveyResponse, WidgetConfig } from "@/lib/types";

const DEFAULT_PRIZES = [
  { label: "10% OFF", probability: 40, code: "SPIN10" },
  { label: "Free Ship", probability: 30, code: "FREESHIP" },
  { label: "15% OFF", probability: 20, code: "SPIN15" },
  { label: "5% OFF", probability: 10, code: "SPIN5" },
];

const DEFAULT_SURVEY_OPTIONS = [
  "Shipping cost is too high",
  "Just browsing today",
  "Comparing prices",
  "Couldn't find my size or item",
];

const DEFAULT_ANNOUNCEMENTS = [
  { title: "Free Express Shipping", detail: "On all orders over $75 today." },
];

export default function WidgetsAppPage() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [surveyResponses, setSurveyResponses] = useState<SurveyResponse[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>(ONSITE_MODULES[0].slug);
  const [saving, setSaving] = useState(false);

  // Interactive preview states
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinWinner, setSpinWinner] = useState<string | null>(null);
  const [tickerOpen, setTickerOpen] = useState(true);
  const [bellOpen, setBellOpen] = useState(true);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);

  const [builder, setBuilder] = useState({
    enabled: true,
    primaryColor: "#16a34a",
    backgroundColor: "#ffffff",
    textColor: "#0f172a",
    position: "bottom-right" as "bottom-right" | "bottom-left" | "top-bar" | "center-modal" | "side-tab",
    pagePattern: "*",
    device: "all" as "all" | "desktop" | "mobile",
    visitorType: "all" as "all" | "new" | "returning",
    triggerType: "delay" as "immediate" | "delay" | "scroll" | "exit_intent",
    triggerValue: 3,
    abTestEnabled: false,
    variantBHeadline: "",
    headline: ONSITE_MODULES[0].name,
    subtext: ONSITE_MODULES[0].shortDesc,
    ctaText: "Spin the Wheel",
    couponCode: "",
    prizes: DEFAULT_PRIZES,
    surveyOptions: DEFAULT_SURVEY_OPTIONS,
    announcements: DEFAULT_ANNOUNCEMENTS,
  });

  async function loadWidgets() {
    const res = await fetch("/api/widgets");
    const data = await res.json();
    setWidgets(data.widgets || []);
    setSurveyResponses(data.surveyResponses || []);
  }

  useEffect(() => {
    loadWidgets();
  }, []);

  function selectWidget(slug: string) {
    setSelectedSlug(slug);
    setSpinWinner(null);
    const catalog = ONSITE_MODULES.find((m) => m.slug === slug)!;
    const existing = widgets.find((w) => w.widgetSlug === slug);
    setBuilder({
      enabled: existing?.enabled ?? false,
      primaryColor: existing?.theme.primaryColor ?? "#16a34a",
      backgroundColor: existing?.theme.backgroundColor ?? "#ffffff",
      textColor: existing?.theme.textColor ?? "#0f172a",
      position: existing?.theme.position ?? (slug === "discount-ticker" ? "side-tab" : "bottom-right"),
      pagePattern: existing?.targeting.pagePattern ?? "*",
      device: existing?.targeting.device ?? "all",
      visitorType: existing?.targeting.visitorType ?? "all",
      triggerType: existing?.trigger.type ?? (slug === "exit-intent-survey" ? "exit_intent" : "delay"),
      triggerValue: existing?.trigger.value ?? 3,
      abTestEnabled: existing?.abTestEnabled ?? false,
      variantBHeadline: existing?.variantBHeadline ?? "",
      headline: existing?.content.headline ?? catalog.name,
      subtext: existing?.content.subtext ?? catalog.shortDesc,
      ctaText:
        existing?.content.ctaText ??
        (slug === "spin-to-win"
          ? "Spin the Wheel"
          : slug === "cookie-consent"
          ? "Accept All"
          : slug === "exit-intent-survey"
          ? "Submit Feedback"
          : "Claim Offer"),
      couponCode: existing?.content.couponCode ?? "",
      prizes: existing?.content.prizes?.length ? existing.content.prizes : DEFAULT_PRIZES,
      surveyOptions: existing?.content.surveyOptions?.length
        ? existing.content.surveyOptions
        : DEFAULT_SURVEY_OPTIONS,
      announcements: existing?.content.announcements?.length
        ? existing.content.announcements
        : DEFAULT_ANNOUNCEMENTS,
    });
  }

  async function saveWidget(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/widgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widgetSlug: selectedSlug,
          enabled: builder.enabled,
          theme: {
            primaryColor: builder.primaryColor,
            backgroundColor: builder.backgroundColor,
            textColor: builder.textColor,
            position: builder.position,
          },
          targeting: {
            pagePattern: builder.pagePattern,
            device: builder.device,
            visitorType: builder.visitorType,
          },
          trigger: {
            type: builder.triggerType,
            value: builder.triggerValue,
          },
          abTestEnabled: builder.abTestEnabled,
          variantBHeadline: builder.variantBHeadline,
          content: {
            headline: builder.headline,
            subtext: builder.subtext,
            ctaText: builder.ctaText,
            couponCode: builder.couponCode,
            prizes: selectedSlug === "spin-to-win" ? builder.prizes : undefined,
            surveyOptions: selectedSlug === "exit-intent-survey" ? builder.surveyOptions : undefined,
            announcements: selectedSlug === "campaign-alerts" ? builder.announcements : undefined,
          },
        }),
      });
      await loadWidgets();
    } finally {
      setSaving(false);
    }
  }

  function testSpin() {
    const prizes = builder.prizes.length >= 2 ? builder.prizes : DEFAULT_PRIZES;
    const total = prizes.reduce((s, p) => s + (Number(p.probability) || 1), 0);
    let r = Math.random() * total;
    let idx = 0;
    for (let i = 0; i < prizes.length; i++) {
      r -= Number(prizes[i].probability) || 1;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    const segDeg = 360 / prizes.length;
    const nextAngle = wheelAngle + 360 * 4 + (360 - (idx * segDeg + segDeg / 2));
    setWheelAngle(nextAngle);
    setSpinWinner(null);
    setTimeout(() => {
      setSpinWinner(`${prizes[idx].label} — Code: ${prizes[idx].code}`);
    }, 1600);
  }

  const activeWidgetRecord = widgets.find((w) => w.widgetSlug === selectedSlug);
  const wheelColors = [builder.primaryColor, "#0f172a", "#10b981", "#334155", "#059669", "#475569"];
  const segDeg = 360 / Math.max(1, builder.prizes.length);
  const conicStops = builder.prizes
    .map((_, i) => `${wheelColors[i % wheelColors.length]} ${i * segDeg}deg ${(i + 1) * segDeg}deg`)
    .join(", ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">On-Site Widget Builder</h1>
        <p className="mt-1 text-sm text-slate-600">
          Customize specialized interactive widgets, theming, targeting rules, triggers, and A/B tests. Enabled widgets are served automatically via your store&apos;s async JavaScript snippet.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Widget Catalog */}
        <div className="space-y-2 lg:col-span-4">
          {ONSITE_MODULES.map((mod) => {
            const saved = widgets.find((w) => w.widgetSlug === mod.slug);
            const active = selectedSlug === mod.slug;
            return (
              <button
                key={mod.slug}
                type="button"
                onClick={() => selectWidget(mod.slug)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold transition ${
                  active
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{mod.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    saved?.enabled ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {saved?.enabled ? "Live" : "Off"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Specialized Live Preview + Form */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-100 p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase text-slate-500">
              <span>Interactive Storefront Preview ({selectedSlug})</span>
              <span>
                Impressions: {activeWidgetRecord?.metrics.impressions ?? 0} · Clicks:{" "}
                {activeWidgetRecord?.metrics.clicks ?? 0} · Conversions:{" "}
                {activeWidgetRecord?.metrics.conversions ?? 0}
              </span>
            </div>

            <div className="flex justify-center py-3">
              {/* SPIN TO WIN PREVIEW */}
              {selectedSlug === "spin-to-win" ? (
                <div
                  style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                  className="w-full max-w-sm rounded-2xl border border-slate-200 p-5 text-center shadow-xl"
                >
                  <div className="text-base font-bold">{builder.headline}</div>
                  <p className="mt-1 text-xs opacity-80">{builder.subtext}</p>
                  <div className="relative mx-auto my-4 h-40 w-40">
                    <div className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[7px] border-t-[12px] border-x-transparent border-t-red-500" />
                    <div
                      style={{
                        background: `conic-gradient(${conicStops})`,
                        transform: `rotate(${wheelAngle}deg)`,
                        transition: "transform 1.6s cubic-bezier(0.17, 0.67, 0.12, 0.99)",
                      }}
                      className="h-full w-full rounded-full border-4 border-white shadow-md"
                    />
                  </div>
                  <div className="mb-3 flex flex-wrap justify-center gap-2 text-[10px] font-semibold">
                    {builder.prizes.map((p, i) => (
                      <span key={`${p.label}-${i}`} className="inline-flex items-center gap-1">
                        <span
                          style={{ backgroundColor: wheelColors[i % wheelColors.length] }}
                          className="inline-block h-2 w-2 rounded-full"
                        />
                        {p.label} ({p.probability}%)
                      </span>
                    ))}
                  </div>
                  {spinWinner && (
                    <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      Won: {spinWinner}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={testSpin}
                    style={{ backgroundColor: builder.primaryColor }}
                    className="w-full rounded-xl py-2.5 text-xs font-bold text-white"
                  >
                    {builder.ctaText || "Test Spin"}
                  </button>
                </div>
              ) : selectedSlug === "lead-capture-popups" ? (
                /* LEAD CAPTURE PREVIEW */
                <div
                  style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                  className="w-full max-w-sm rounded-2xl border border-slate-200 p-5 shadow-xl"
                >
                  <div className="text-base font-bold">{builder.headline}</div>
                  <p className="mt-1 text-xs opacity-80">{builder.subtext}</p>
                  <div className="mt-3 space-y-2">
                    <input
                      disabled
                      placeholder="Email address"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                    <input
                      disabled
                      placeholder="WhatsApp phone (optional)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                    <div className="text-[10px] opacity-75">
                      ☑ I agree to receive offers and can opt out anytime.
                    </div>
                    <button
                      type="button"
                      style={{ backgroundColor: builder.primaryColor }}
                      className="w-full rounded-xl py-2.5 text-xs font-bold text-white"
                    >
                      {builder.ctaText}
                    </button>
                  </div>
                </div>
              ) : selectedSlug === "cookie-consent" ? (
                /* COOKIE CONSENT PREVIEW */
                <div
                  style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                  className="w-full rounded-2xl border border-slate-200 p-5 shadow-xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1">
                      <div className="text-sm font-bold">{builder.headline}</div>
                      <p className="mt-0.5 text-xs opacity-80">{builder.subtext}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setCookiePrefsOpen(!cookiePrefsOpen)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                      >
                        Preferences
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                      >
                        Essential Only
                      </button>
                      <button
                        type="button"
                        style={{ backgroundColor: builder.primaryColor }}
                        className="rounded-lg px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        {builder.ctaText || "Accept All"}
                      </button>
                    </div>
                  </div>
                  {cookiePrefsOpen && (
                    <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-200 pt-3 text-xs">
                      <label><input type="checkbox" checked disabled /> Essential</label>
                      <label><input type="checkbox" defaultChecked /> Analytics</label>
                      <label><input type="checkbox" defaultChecked /> Marketing</label>
                    </div>
                  )}
                </div>
              ) : selectedSlug === "exit-intent-survey" ? (
                /* EXIT INTENT SURVEY PREVIEW */
                <div
                  style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                  className="w-full max-w-sm rounded-2xl border border-slate-200 p-5 shadow-xl"
                >
                  <div className="text-base font-bold">{builder.headline}</div>
                  <p className="mt-1 text-xs opacity-80">{builder.subtext}</p>
                  <div className="mt-3 space-y-1.5">
                    {builder.surveyOptions.map((opt, idx) => (
                      <div
                        key={`${opt}-${idx}`}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                      >
                        <input type="radio" name="preview_srv" defaultChecked={idx === 0} />
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    style={{ backgroundColor: builder.primaryColor }}
                    className="mt-3 w-full rounded-xl py-2 text-xs font-bold text-white"
                  >
                    {builder.ctaText || "Submit Feedback"}
                  </button>
                </div>
              ) : selectedSlug === "discount-ticker" ? (
                /* DISCOUNT TICKER SIDE TAB PREVIEW */
                <div className="flex w-full items-center justify-end">
                  <div className="flex items-center overflow-hidden rounded-l-2xl shadow-xl">
                    <button
                      type="button"
                      onClick={() => setTickerOpen(!tickerOpen)}
                      style={{ backgroundColor: builder.primaryColor, writingMode: "vertical-rl" }}
                      className="px-2.5 py-4 text-xs font-bold text-white"
                    >
                      {builder.headline}
                    </button>
                    {tickerOpen && (
                      <div
                        style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                        className="w-60 border-y border-r border-slate-200 p-4"
                      >
                        <div className="text-xs font-bold">{builder.headline}</div>
                        <p className="mt-1 text-[11px] opacity-80">{builder.subtext}</p>
                        <div className="mt-2.5 rounded-lg border border-dashed border-emerald-500 bg-emerald-50 py-1.5 text-center font-mono text-xs font-bold text-emerald-700">
                          {builder.couponCode || "SAVE10"}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : selectedSlug === "campaign-alerts" ? (
                /* CAMPAIGN ALERTS BELL PREVIEW */
                <div className="flex flex-col items-end gap-2">
                  {bellOpen && (
                    <div
                      style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                      className="w-72 rounded-2xl border border-slate-200 p-4 shadow-xl"
                    >
                      <div className="text-xs font-bold">Store Announcements</div>
                      <div className="mt-2 space-y-2">
                        {builder.announcements.map((a, idx) => (
                          <div key={idx} className="rounded-lg bg-slate-100 p-2.5 text-xs">
                            <div className="font-bold text-slate-900">{a.title}</div>
                            <div className="text-[11px] text-slate-600">{a.detail}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setBellOpen(!bellOpen)}
                    style={{ backgroundColor: builder.primaryColor }}
                    className="relative flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg"
                  >
                    <Bell className="h-5 w-5" />
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold">
                      {builder.announcements.length}
                    </span>
                  </button>
                </div>
              ) : (
                /* DEFAULT CARD PREVIEW */
                <div
                  style={{ backgroundColor: builder.backgroundColor, color: builder.textColor }}
                  className="w-full max-w-sm rounded-2xl border border-slate-200 p-5 shadow-xl"
                >
                  <div className="text-base font-bold">{builder.headline}</div>
                  <p className="mt-1 text-xs opacity-80">{builder.subtext}</p>
                  {builder.couponCode && (
                    <div className="mt-3 inline-block rounded-lg bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
                      {builder.couponCode}
                    </div>
                  )}
                  <button
                    type="button"
                    style={{ backgroundColor: builder.primaryColor }}
                    className="mt-4 w-full rounded-xl py-2.5 text-xs font-bold text-white"
                  >
                    {builder.ctaText}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Configuration Form */}
          <form onSubmit={saveWidget} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-bold text-slate-950">
                {ONSITE_MODULES.find((m) => m.slug === selectedSlug)?.name} Settings
              </span>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={builder.enabled}
                  onChange={(e) => setBuilder({ ...builder, enabled: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                Enable on Storefront (14-day trial)
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Headline</label>
                <input
                  value={builder.headline}
                  onChange={(e) => setBuilder({ ...builder, headline: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">CTA Button Text</label>
                <input
                  value={builder.ctaText}
                  onChange={(e) => setBuilder({ ...builder, ctaText: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Subtext</label>
              <input
                value={builder.subtext}
                onChange={(e) => setBuilder({ ...builder, subtext: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {/* Widget-Specific Editor: Spin to Win Prizes */}
            {selectedSlug === "spin-to-win" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Wheel Prizes &amp; Probabilities</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBuilder({
                        ...builder,
                        prizes: [...builder.prizes, { label: "20% OFF", probability: 10, code: "SPIN20" }],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> Add Slice
                  </button>
                </div>
                {builder.prizes.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      value={p.label}
                      onChange={(e) => {
                        const next = [...builder.prizes];
                        next[idx] = { ...p, label: e.target.value };
                        setBuilder({ ...builder, prizes: next });
                      }}
                      placeholder="Label"
                      className="col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      value={p.probability}
                      onChange={(e) => {
                        const next = [...builder.prizes];
                        next[idx] = { ...p, probability: Number(e.target.value) };
                        setBuilder({ ...builder, prizes: next });
                      }}
                      placeholder="Weight %"
                      className="col-span-3 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={p.code}
                      onChange={(e) => {
                        const next = [...builder.prizes];
                        next[idx] = { ...p, code: e.target.value };
                        setBuilder({ ...builder, prizes: next });
                      }}
                      placeholder="Coupon"
                      className="col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBuilder({
                          ...builder,
                          prizes: builder.prizes.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Widget-Specific Editor: Exit Intent Survey Options */}
            {selectedSlug === "exit-intent-survey" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Survey Choices</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBuilder({ ...builder, surveyOptions: [...builder.surveyOptions, "New option"] })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> Add Option
                  </button>
                </div>
                {builder.surveyOptions.map((opt, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={opt}
                      onChange={(e) => {
                        const next = [...builder.surveyOptions];
                        next[idx] = e.target.value;
                        setBuilder({ ...builder, surveyOptions: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBuilder({
                          ...builder,
                          surveyOptions: builder.surveyOptions.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Widget-Specific Editor: Campaign Alerts */}
            {selectedSlug === "campaign-alerts" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Announcements</span>
                  <button
                    type="button"
                    onClick={() =>
                      setBuilder({
                        ...builder,
                        announcements: [
                          ...builder.announcements,
                          { title: "Flash Sale", detail: "Limited time storewide offer." },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> Add Alert
                  </button>
                </div>
                {builder.announcements.map((a, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      value={a.title}
                      onChange={(e) => {
                        const next = [...builder.announcements];
                        next[idx] = { ...a, title: e.target.value };
                        setBuilder({ ...builder, announcements: next });
                      }}
                      placeholder="Title"
                      className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={a.detail}
                      onChange={(e) => {
                        const next = [...builder.announcements];
                        next[idx] = { ...a, detail: e.target.value };
                        setBuilder({ ...builder, announcements: next });
                      }}
                      placeholder="Detail"
                      className="col-span-6 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBuilder({
                          ...builder,
                          announcements: builder.announcements.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Accent Color</label>
                <input
                  type="color"
                  value={builder.primaryColor}
                  onChange={(e) => setBuilder({ ...builder, primaryColor: e.target.value })}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Position</label>
                <select
                  value={builder.position}
                  onChange={(e) => setBuilder({ ...builder, position: e.target.value as typeof builder.position })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-bar">Top Bar</option>
                  <option value="side-tab">Side Tab</option>
                  <option value="center-modal">Center Modal</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Optional Coupon</label>
                <input
                  value={builder.couponCode}
                  onChange={(e) => setBuilder({ ...builder, couponCode: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  placeholder="WELCOME10"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Page Pattern</label>
                <input
                  value={builder.pagePattern}
                  onChange={(e) => setBuilder({ ...builder, pagePattern: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Device</label>
                <select
                  value={builder.device}
                  onChange={(e) => setBuilder({ ...builder, device: e.target.value as typeof builder.device })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="all">All Devices</option>
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Visitor</label>
                <select
                  value={builder.visitorType}
                  onChange={(e) => setBuilder({ ...builder, visitorType: e.target.value as typeof builder.visitorType })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="all">All Visitors</option>
                  <option value="new">New Only</option>
                  <option value="returning">Returning</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Trigger</label>
                <select
                  value={builder.triggerType}
                  onChange={(e) => setBuilder({ ...builder, triggerType: e.target.value as typeof builder.triggerType })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="immediate">Immediate</option>
                  <option value="delay">Time Delay</option>
                  <option value="scroll">Scroll %</option>
                  <option value="exit_intent">Exit Intent</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={builder.abTestEnabled}
                  onChange={(e) => setBuilder({ ...builder, abTestEnabled: e.target.checked })}
                  className="accent-emerald-600"
                />
                Enable A/B Test (50/50 split)
              </label>
              {builder.abTestEnabled && (
                <input
                  value={builder.variantBHeadline}
                  onChange={(e) => setBuilder({ ...builder, variantBHeadline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  placeholder="Variant B Headline..."
                />
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Widget Configuration"}
            </button>
          </form>

          {/* Collected Exit Intent Survey Responses */}
          {selectedSlug === "exit-intent-survey" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-bold text-slate-900">
                Collected Exit Survey Responses ({surveyResponses.length})
              </h2>
              {surveyResponses.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No survey responses submitted yet.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {surveyResponses.map((r) => (
                    <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                      <div className="font-bold text-slate-900">{r.choice}</div>
                      {r.comment && <div className="mt-0.5 text-slate-600">{r.comment}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
