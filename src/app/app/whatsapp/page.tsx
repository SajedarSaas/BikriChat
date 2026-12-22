"use client";

import React, { useEffect, useState } from "react";
import { Inbox, MessageCircle, Plus, RefreshCw, Send, Sparkles, Trash2 } from "lucide-react";
import { WHATSAPP_MODULES } from "@/lib/catalog";
import {
  ConversationMessage,
  MessageJob,
  MessageTemplate,
  MessagingChannel,
  Segment,
  WhatsAppModuleConfig,
} from "@/lib/types";

interface InboxThread {
  key: string;
  channel: MessagingChannel;
  senderId: string;
  senderName: string;
  customerId?: string;
  lastMessage: string;
  lastAt: string;
  messages: ConversationMessage[];
}

export default function WhatsAppAppPage() {
  const [tab, setTab] = useState<"inbox" | "modules" | "flows" | "templates" | "queue">("inbox");
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [selectedThreadKey, setSelectedThreadKey] = useState<string>("");
  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replyStatus, setReplyStatus] = useState("");
  const [configs, setConfigs] = useState<WhatsAppModuleConfig[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [jobs, setJobs] = useState<MessageJob[]>([]);
  const [segments, setSegments] = useState<(Segment & { matchCount?: number })[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editState, setEditState] = useState({
    delayMinutes: 15,
    frequencyCapPerWeek: 3,
    quietHoursEnabled: true,
    quietHoursStart: "22:00",
    quietHoursEnd: "08:00",
    couponCode: "",
  });

  // Chat Flows builder state
  const [flowRules, setFlowRules] = useState<{ keyword: string; reply: string; routeTo?: string }[]>([]);
  const [newRule, setNewRule] = useState({ keyword: "", reply: "", routeTo: "Sales Team" });
  const [flowTestInput, setFlowTestInput] = useState("");
  const [flowTestResult, setFlowTestResult] = useState<string | null>(null);
  const [flowSavedMsg, setFlowSavedMsg] = useState("");

  // Template form
  const [tplForm, setTplForm] = useState({
    name: "",
    category: "marketing",
    language: "en",
    headerImageUrl: "",
    body: "Hi {{name}}, you left {{cart_items}} in your cart! Use {{coupon}} to complete your order.",
    urlButtonLabel: "View Cart",
    urlButtonLink: "",
    quickReplies: "Need help, Unsubscribe",
    submitForApproval: true,
  });

  // Bulk / queue composer
  const [sendForm, setSendForm] = useState({
    channel: "auto",
    moduleSlug: "bulk-messaging",
    segmentId: "",
    recipientPhone: "",
    body: "",
  });
  const [channelsStatus, setChannelsStatus] = useState({
    messenger: false,
    instagram: false,
    whatsapp: false,
  });
  const [sendStatus, setSendStatus] = useState("");

  async function loadAll() {
    const [mRes, tRes, qRes, sRes, iRes] = await Promise.all([
      fetch("/api/whatsapp/modules").then((r) => r.json()),
      fetch("/api/whatsapp/templates").then((r) => r.json()),
      fetch("/api/whatsapp/queue").then((r) => r.json()),
      fetch("/api/segments").then((r) => r.json()),
      fetch("/api/inbox").then((r) => r.json()),
    ]);
    setConfigs(mRes.configs || []);
    const cf = (mRes.configs || []).find((c: WhatsAppModuleConfig) => c.moduleSlug === "chat-flows");
    setFlowRules(cf?.chatFlowRules || []);
    setTemplates(tRes.templates || []);
    setJobs(qRes.jobs || []);
    if (qRes.channels) setChannelsStatus(qRes.channels);
    setSegments(sRes.segments || []);
    const loadedThreads: InboxThread[] = iRes.threads || [];
    setThreads(loadedThreads);
    if (loadedThreads.length > 0) {
      setSelectedThreadKey((prev) =>
        prev && loadedThreads.some((t) => t.key === prev) ? prev : loadedThreads[0].key
      );
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function toggleModule(slug: string, currentEnabled: boolean) {
    await fetch("/api/whatsapp/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleSlug: slug, enabled: !currentEnabled }),
    });
    await loadAll();
  }

  function openConfig(slug: string) {
    const existing = configs.find((c) => c.moduleSlug === slug);
    setEditState({
      delayMinutes: existing?.delayMinutes ?? 15,
      frequencyCapPerWeek: existing?.frequencyCapPerWeek ?? 3,
      quietHoursEnabled: existing?.quietHoursEnabled ?? true,
      quietHoursStart: existing?.quietHoursStart ?? "22:00",
      quietHoursEnd: existing?.quietHoursEnd ?? "08:00",
      couponCode: existing?.couponCode ?? "",
    });
    setEditingSlug(slug);
  }

  async function saveConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSlug) return;
    await fetch("/api/whatsapp/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleSlug: editingSlug, enabled: true, ...editState }),
    });
    setEditingSlug(null);
    await loadAll();
  }

  async function createTemplate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/whatsapp/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tplForm),
    });
    setTplForm({ ...tplForm, name: "", headerImageUrl: "", urlButtonLink: "" });
    await loadAll();
  }

  async function deleteTemplate(id: string) {
    await fetch(`/api/whatsapp/templates?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
  }

  async function enqueueMessage(e: React.FormEvent) {
    e.preventDefault();
    setSendStatus("");
    const res = await fetch("/api/whatsapp/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sendForm),
    });
    const data = await res.json();
    if (!res.ok) setSendStatus(data.error || "Failed to queue.");
    else {
      setSendStatus(`Queued ${data.queuedCount} message(s) cleanly.`);
      setSendForm({ ...sendForm, body: "" });
      await loadAll();
    }
  }

  async function markAttributed(jobId: string) {
    const val = window.prompt("Enter attributed order revenue (USD):", "49.90");
    if (!val) return;
    await fetch("/api/whatsapp/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "attribute_revenue", jobId, revenue: Number(val) }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">
            Messaging Automation (Messenger, Instagram &amp; WhatsApp)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Channel priority: <strong>1. Facebook Messenger</strong> → <strong>2. Instagram DM</strong> → <strong>3. WhatsApp</strong>.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          {(["inbox", "modules", "flows", "templates", "queue"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                tab === t ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t === "inbox"
                ? `Live Inbox (${threads.length})`
                : t === "modules"
                ? "13 Modules"
                : t === "flows"
                ? `Chat Flows (${flowRules.length})`
                : t === "templates"
                ? `Templates (${templates.length})`
                : `Queue & Bulk (${jobs.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Channel Priority Status Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            rank: "Priority #1",
            name: "Facebook Messenger",
            ok: channelsStatus.messenger,
            hint: "Webhook: /api/webhooks/meta",
          },
          {
            rank: "Priority #2",
            name: "Instagram DM",
            ok: channelsStatus.instagram,
            hint: "Webhook: /api/webhooks/meta",
          },
          {
            rank: "Priority #3",
            name: "WhatsApp Cloud API",
            ok: channelsStatus.whatsapp,
            hint: "Webhook: /api/webhooks/whatsapp",
          },
        ].map((ch) => (
          <div key={ch.name} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {ch.rank}
              </div>
              <div className="text-xs font-bold text-slate-900">{ch.name}</div>
              <div className="text-[10px] text-slate-500">{ch.hint}</div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                ch.ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}
            >
              {ch.ok ? "Connected" : "Needs Env Keys"}
            </span>
          </div>
        ))}
      </div>

      {/* TAB 0: LIVE INBOX & REPLY */}
      {tab === "inbox" && (() => {
        const activeThread = threads.find((t) => t.key === selectedThreadKey) || threads[0] || null;
        return (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Conversations List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Conversations ({threads.length})</h2>
                <button
                  type="button"
                  onClick={loadAll}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh
                </button>
              </div>
              {threads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                  No conversations yet. Inbound Messenger/IG DMs and CRM contacts appear here automatically.
                </div>
              ) : (
                <div className="space-y-2">
                  {threads.map((t) => {
                    const isSelected = activeThread?.key === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          setSelectedThreadKey(t.key);
                          setReplyStatus("");
                        }}
                        className={`w-full rounded-xl border p-3 text-start transition ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/70"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-slate-900">{t.senderName}</span>
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            {t.channel}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[10px] font-mono text-slate-400">
                          {t.senderId}
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-600">
                          {t.lastMessage || "No messages yet — click to send first reply"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Thread & Reply Box */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-8">
              {!activeThread ? (
                <div className="py-16 text-center text-sm text-slate-500">
                  Select a conversation on the left to view messages and reply.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-950">{activeThread.senderName}</span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                          {activeThread.channel}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">{activeThread.senderId}</div>
                    </div>
                  </div>

                  {/* Message History */}
                  <div className="my-4 max-h-96 min-h-[220px] space-y-2.5 overflow-y-auto rounded-xl bg-slate-50 p-4">
                    {activeThread.messages.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400">
                        No messages recorded in this thread yet. Send a reply below!
                      </div>
                    ) : (
                      activeThread.messages.map((m) => {
                        const isOut = m.direction === "outbound";
                        return (
                          <div key={m.id} className={`flex ${isOut ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs shadow-xs ${
                                isOut
                                  ? "rounded-br-sm bg-emerald-600 text-white"
                                  : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                              }`}
                            >
                              <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                              <div
                                className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                                  isOut ? "text-emerald-100" : "text-slate-400"
                                }`}
                              >
                                {m.replySource && <span>{m.replySource.replace("_", " ")}</span>}
                                <span>· {m.status}</span>
                              </div>
                              {m.error && (
                                <div className="mt-1 rounded bg-red-900/40 px-2 py-0.5 text-[10px] text-red-100">
                                  {m.error}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Reply Composer (Manual + AI-Ready Draft Hook) */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!replyText.trim()) return;
                      setReplySending(true);
                      setReplyStatus("");
                      try {
                        const res = await fetch("/api/inbox", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            channel: activeThread.channel,
                            senderId: activeThread.senderId,
                            senderName: activeThread.senderName,
                            body: replyText,
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          setReplyStatus(data.error || "Failed to send reply.");
                        } else if (data.message?.status === "failed") {
                          setReplyStatus(`Failed: ${data.message.error || "Meta rejected send"}`);
                        } else {
                          setReplyText("");
                          setReplyStatus("Reply sent!");
                        }
                        await loadAll();
                      } finally {
                        setReplySending(false);
                      }
                    }}
                    className="space-y-2.5 border-t border-slate-100 pt-3"
                  >
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Reply to ${activeThread.senderName} on ${activeThread.channel}...`}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
                    />
                    {replyStatus && (
                      <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                        {replyStatus}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const lastInbound = [...activeThread.messages]
                            .reverse()
                            .find((m) => m.direction === "inbound");
                          const res = await fetch("/api/inbox", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "suggest_reply",
                              lastMessage: lastInbound?.body || activeThread.lastMessage || "Hello",
                            }),
                          });
                          const data = await res.json();
                          if (data.draft) setReplyText(data.draft);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                        Draft Reply (AI-Ready)
                      </button>

                      <button
                        type="submit"
                        disabled={replySending || !replyText.trim()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {replySending ? "Sending..." : "Send Reply"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* TAB 1: MODULES */}
      {tab === "modules" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHATSAPP_MODULES.map((mod) => {
            const cfg = configs.find((c) => c.moduleSlug === mod.slug);
            const enabled = Boolean(cfg?.enabled);
            return (
              <div key={mod.slug} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-950">{mod.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.slug, enabled)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        enabled ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {enabled ? "Active" : "Enable"}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{mod.behavior}</p>
                  {cfg && (
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold text-slate-500">
                      <span className="rounded bg-slate-100 px-2 py-0.5">Delay: {cfg.delayMinutes}m</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5">Cap: {cfg.frequencyCapPerWeek}/wk</span>
                      {cfg.quietHoursEnabled && (
                        <span className="rounded bg-slate-100 px-2 py-0.5">
                          Quiet: {cfg.quietHoursStart}–{cfg.quietHoursEnd}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-semibold text-slate-500">${mod.monthlyPriceUsd}/mo · 14d trial</span>
                  <button
                    type="button"
                    onClick={() => openConfig(mod.slug)}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Configure rules
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Config Modal */}
      {editingSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form onSubmit={saveConfig} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-950">
              Configure {WHATSAPP_MODULES.find((m) => m.slug === editingSlug)?.name}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Trigger Delay (min)</label>
                <input
                  type="number"
                  min={0}
                  value={editState.delayMinutes}
                  onChange={(e) => setEditState({ ...editState, delayMinutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Frequency Cap / Week</label>
                <input
                  type="number"
                  min={1}
                  value={editState.frequencyCapPerWeek}
                  onChange={(e) => setEditState({ ...editState, frequencyCapPerWeek: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={editState.quietHoursEnabled}
                onChange={(e) => setEditState({ ...editState, quietHoursEnabled: e.target.checked })}
                className="accent-emerald-600"
              />
              Enforce Quiet Hours
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Quiet Start</label>
                <input
                  type="time"
                  value={editState.quietHoursStart}
                  onChange={(e) => setEditState({ ...editState, quietHoursStart: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Quiet End</label>
                <input
                  type="time"
                  value={editState.quietHoursEnd}
                  onChange={(e) => setEditState({ ...editState, quietHoursEnd: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Optional Coupon Code</label>
              <input
                value={editState.couponCode}
                onChange={(e) => setEditState({ ...editState, couponCode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="SAVE10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlug(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Save &amp; Enable
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 1.5: CHAT FLOWS BUILDER */}
      {tab === "flows" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-sm font-bold text-slate-900">Add Chat Flow Routing Rule</h2>
            <p className="text-xs text-slate-500">
              Automatically reply to and route incoming WhatsApp messages based on keywords or shopper questions.
            </p>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Trigger Keyword / Question *</label>
                <input
                  value={newRule.keyword}
                  onChange={(e) => setNewRule({ ...newRule, keyword: e.target.value })}
                  placeholder='e.g. hi, hello, hey  (or "*" for all messages)'
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Automated Reply *</label>
                <textarea
                  rows={3}
                  value={newRule.reply}
                  onChange={(e) => setNewRule({ ...newRule, reply: e.target.value })}
                  placeholder="Hi! You can track your order anytime using the link in your shipping confirmation."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Route / Escalate To</label>
                <select
                  value={newRule.routeTo}
                  onChange={(e) => setNewRule({ ...newRule, routeTo: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Automated Bot">Automated Bot</option>
                  <option value="Sales Team">Sales Team</option>
                  <option value="Order Support">Order Support</option>
                  <option value="Returns Desk">Returns Desk</option>
                </select>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!newRule.keyword.trim() || !newRule.reply.trim()) return;
                  const updated = [...flowRules, { ...newRule }];
                  setFlowRules(updated);
                  setNewRule({ keyword: "", reply: "", routeTo: "Sales Team" });
                  await fetch("/api/whatsapp/modules", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ moduleSlug: "chat-flows", enabled: true, chatFlowRules: updated }),
                  });
                  setFlowSavedMsg("Rule saved & Chat Flows enabled.");
                  await loadAll();
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Save Routing Rule
              </button>
              {flowSavedMsg && (
                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  {flowSavedMsg}
                </div>
              )}
            </div>

            {/* Live Rule Tester */}
            <div className="border-t border-slate-100 pt-4">
              <label className="mb-1 block text-xs font-bold text-slate-800">Test Inbound Message</label>
              <div className="flex gap-2">
                <input
                  value={flowTestInput}
                  onChange={(e) => setFlowTestInput(e.target.value)}
                  placeholder="Type a sample customer message..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const lower = flowTestInput.trim().toLowerCase();
                    if (!lower) return;
                    if (["stop", "unsubscribe"].includes(lower)) {
                      setFlowTestResult("Compliance Match: Customer opted out immediately.");
                      return;
                    }
                    const hit =
                      flowRules.find((r) => {
                        const kw = r.keyword.trim();
                        if (!kw || kw === "*") return false;
                        return kw
                          .split(",")
                          .map((k) => k.trim().toLowerCase())
                          .filter(Boolean)
                          .some((k) => lower.includes(k));
                      }) || flowRules.find((r) => r.keyword.trim() === "*");
                    setFlowTestResult(
                      hit
                        ? `Matched "${hit.keyword}" → Routed to ${hit.routeTo || "Bot"}: "${hit.reply}"`
                        : "No rule matched (would route to default human inbox)."
                    );
                  }}
                  className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
                >
                  Test
                </button>
              </div>
              {flowTestResult && (
                <div className="mt-2 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700">
                  {flowTestResult}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-sm font-bold text-slate-900">Active Routing Rules ({flowRules.length})</h2>
            {flowRules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <MessageCircle className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-600">No chat flow rules configured yet.</p>
              </div>
            ) : (
              flowRules.map((rule, idx) => (
                <div key={`${rule.keyword}-${idx}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700">
                        {rule.keyword}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                        → {rule.routeTo || "Automated Bot"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = flowRules.filter((_, i) => i !== idx);
                        setFlowRules(updated);
                        await fetch("/api/whatsapp/modules", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ moduleSlug: "chat-flows", chatFlowRules: updated }),
                        });
                        await loadAll();
                      }}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-700">{rule.reply}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEMPLATES */}
      {tab === "templates" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={createTemplate} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-sm font-bold text-slate-900">Create Rich Message Template</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Template Name *</label>
              <input
                required
                value={tplForm.name}
                onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="cart_recovery_v1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={tplForm.category}
                  onChange={(e) => setTplForm({ ...tplForm, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="marketing">Marketing</option>
                  <option value="utility">Utility</option>
                  <option value="authentication">Authentication</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Language</label>
                <select
                  value={tplForm.language}
                  onChange={(e) => setTplForm({ ...tplForm, language: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="en">EN</option>
                  <option value="tr">TR</option>
                  <option value="ar">AR</option>
                  <option value="de">DE</option>
                  <option value="es">ES</option>
                  <option value="fr">FR</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Body (supports {"{{name}}"}, {"{{cart_items}}"}, {"{{coupon}}"}, {"{{tracking_url}}"}) *
              </label>
              <textarea
                required
                rows={4}
                value={tplForm.body}
                onChange={(e) => setTplForm({ ...tplForm, body: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">URL Button Label</label>
                <input
                  value={tplForm.urlButtonLabel}
                  onChange={(e) => setTplForm({ ...tplForm, urlButtonLabel: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Quick Replies (comma)</label>
                <input
                  value={tplForm.quickReplies}
                  onChange={(e) => setTplForm({ ...tplForm, quickReplies: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Save &amp; Submit for Approval
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {templates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <MessageCircle className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-600">No message templates created yet.</p>
              </div>
            ) : (
              templates.map((tpl) => (
                <div key={tpl.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-950">{tpl.name}</span>
                      <span className="ms-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {tpl.category} · {tpl.language}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                        {tpl.status.replace("_", " ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteTemplate(tpl.id)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-700">{tpl.body}</p>
                  {tpl.quickReplies.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {tpl.quickReplies.map((qr) => (
                        <span key={qr} className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {qr}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: QUEUE & BULK */}
      {tab === "queue" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={enqueueMessage} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-sm font-bold text-slate-900">Enqueue Campaign / Test Message</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Channel Priority</label>
              <select
                value={sendForm.channel}
                onChange={(e) => setSendForm({ ...sendForm, channel: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="auto">Auto (1. Messenger → 2. Instagram → 3. WhatsApp)</option>
                <option value="messenger">Facebook Messenger (Priority #1)</option>
                <option value="instagram">Instagram DM (Priority #2)</option>
                <option value="whatsapp">WhatsApp (Priority #3)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Module</label>
              <select
                value={sendForm.moduleSlug}
                onChange={(e) => setSendForm({ ...sendForm, moduleSlug: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {WHATSAPP_MODULES.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Target Segment (optional)</label>
              <select
                value={sendForm.segmentId}
                onChange={(e) => setSendForm({ ...sendForm, segmentId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All opted-in customers (or enter single phone below)</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.matchCount ?? 0} matches)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Single Recipient ID (Messenger PSID, Instagram ID, or Phone)
              </label>
              <input
                value={sendForm.recipientPhone}
                onChange={(e) => setSendForm({ ...sendForm, recipientPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="PSID / IGSID / +9779816384670"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Message Body *</label>
              <textarea
                required
                rows={4}
                value={sendForm.body}
                onChange={(e) => setSendForm({ ...sendForm, body: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="Hi {{name}}, check out our latest arrivals!"
              />
            </div>
            {sendStatus && (
              <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
                {sendStatus}
              </div>
            )}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Send className="h-4 w-4" />
              Enqueue Message Job
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-sm font-bold text-slate-900">Message Queue &amp; Delivery Logs</h2>
            {jobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Inbox className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-600">No message jobs queued yet.</p>
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900">
                      <span className="me-1.5 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] uppercase text-white">
                        {job.channel || "whatsapp"}
                      </span>
                      {job.recipientPhone} · <span className="text-emerald-700">{job.moduleSlug}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {job.status} (att {job.attempts}/{job.maxAttempts})
                      </span>
                      <button
                        type="button"
                        onClick={() => markAttributed(job.id)}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        {job.attributedRevenue > 0 ? `$${job.attributedRevenue.toFixed(2)}` : "+ Attribute Sale"}
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{job.body}</p>
                  {job.lastError && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{job.lastError}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
