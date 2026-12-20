"use client";

import React, { useState } from "react";
import { CheckCheck, ExternalLink, MessageCircle } from "lucide-react";
import { CUSTOMER_JOURNEY_STEPS } from "@/lib/catalog";

export function CustomerJourneyDemo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = CUSTOMER_JOURNEY_STEPS[activeIndex];

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12">
      {/* Left: 6 interactive journey steps */}
      <div className="space-y-2.5 lg:col-span-7">
        {CUSTOMER_JOURNEY_STEPS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-start transition ${
                isActive
                  ? "border-emerald-500 bg-emerald-50/70 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isActive ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.step}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">{item.title}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {item.tag}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-slate-600">{item.message}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: WhatsApp Phone Mockup */}
      <div className="lg:col-span-5">
        <div className="mx-auto max-w-sm overflow-hidden rounded-[2rem] border-[6px] border-slate-900 bg-[#ECE5DD] shadow-2xl">
          {/* WhatsApp Header */}
          <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Your Store</div>
              <div className="text-[11px] text-emerald-200">Automated WhatsApp Journey</div>
            </div>
          </div>

          {/* Chat Canvas */}
          <div className="min-h-[300px] space-y-3 p-4">
            <div className="mx-auto w-fit rounded-full bg-white/80 px-3 py-0.5 text-[10px] font-semibold text-slate-600 shadow-xs">
              {current.time}
            </div>

            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-3.5 shadow-sm">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                Step {current.step} · {current.title}
              </div>
              <p className="text-sm leading-relaxed text-slate-800">{current.message}</p>
              <div className="mt-3 border-t border-slate-100 pt-2.5">
                <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-xs font-bold text-emerald-700">
                  <ExternalLink className="h-3.5 w-3.5" />
                  {current.cta}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                <span>Delivered</span>
                <CheckCheck className="h-3.5 w-3.5 text-sky-500" />
              </div>
            </div>
          </div>

          {/* Footer bar */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] text-slate-500">
            <span>Reply STOP to opt out</span>
            <span className="font-semibold text-emerald-700">Step {current.step}/6</span>
          </div>
        </div>
      </div>
    </div>
  );
}
