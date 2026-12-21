"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Plus, Shield, Trash2 } from "lucide-react";
import {
  BlogPost,
  ContactSubmission,
  CustomerStory,
  MessageTemplate,
  PartnerApplication,
  Tenant,
} from "@/lib/types";

interface AdminData {
  tenants: Tenant[];
  templates: MessageTemplate[];
  partnerApplications: PartnerApplication[];
  contactSubmissions: ContactSubmission[];
  totalUsers: number;
  totalStores: number;
  totalJobs: number;
}

export default function SuperAdminPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [stories, setStories] = useState<CustomerStory[]>([]);
  const [blogForm, setBlogForm] = useState({ title: "", category: "Guides", excerpt: "", body: "" });
  const [storyForm, setStoryForm] = useState({
    companyName: "",
    industry: "Fashion & Apparel",
    headline: "",
    summary: "",
    body: "",
  });
  const [error, setError] = useState("");

  async function loadAdmin() {
    const [res, contentRes] = await Promise.all([
      fetch("/api/admin"),
      fetch("/api/content?all=1"),
    ]);
    const json = await res.json();
    if (!res.ok) setError(json.error || "Access denied.");
    else setData(json);
    if (contentRes.ok) {
      const cJson = await contentRes.json();
      setBlogPosts(cJson.blogPosts || []);
      setStories(cJson.customerStories || []);
    }
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  async function updateStatus(type: "template" | "partner", id: string, status: string) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, status }),
    });
    await loadAdmin();
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">Platform Super-Admin Console</h1>
          <p className="text-sm text-slate-600">
            Manage tenants, approve WhatsApp templates, review partner applications, and inspect contact inquiries.
          </p>
        </div>
      </div>

      {/* Platform Totals */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Tenants</div>
          <div className="mt-1 text-2xl font-extrabold">{data?.tenants.length ?? 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Total Users</div>
          <div className="mt-1 text-2xl font-extrabold">{data?.totalUsers ?? 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Connected Stores</div>
          <div className="mt-1 text-2xl font-extrabold">{data?.totalStores ?? 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Total Message Jobs</div>
          <div className="mt-1 text-2xl font-extrabold">{data?.totalJobs ?? 0}</div>
        </div>
      </div>

      {/* Template Approval Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-900">Template Approval Queue</h2>
        {!data || data.templates.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">No templates submitted yet.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {data.templates.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5 text-xs">
                <div>
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span>{t.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        t.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : t.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-600">{t.body}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={t.status === "approved"}
                    onClick={() => updateStatus("template", t.id, "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white disabled:opacity-40"
                  >
                    {t.status === "approved" ? "Approved" : "Approve"}
                  </button>
                  <button
                    type="button"
                    disabled={t.status === "rejected"}
                    onClick={() => updateStatus("template", t.id, "rejected")}
                    className="rounded-lg border border-red-200 px-3 py-1 font-bold text-red-600 disabled:opacity-40"
                  >
                    {t.status === "rejected" ? "Rejected" : "Reject"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Partner Applications & Contact Inquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900">Partner Applications</h2>
          {!data || data.partnerApplications.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No partner applications yet.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {data.partnerApplications.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{p.company} — {p.name}</div>
                    <div className="text-slate-500">{p.email} · {p.status}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateStatus("partner", p.id, "approved")}
                      className="rounded bg-emerald-600 px-2.5 py-1 font-bold text-white"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-sm font-bold text-slate-900">Public Contact Submissions</h2>
          {!data || data.contactSubmissions.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No contact inquiries yet.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {data.contactSubmissions.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="font-bold text-slate-900">
                    {c.firstName} {c.lastName} ({c.email})
                  </div>
                  <p className="mt-1 text-slate-600">{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Blog & Customer Stories CMS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-emerald-600" />
            Publish Blog Article ({blogPosts.length})
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch("/api/content", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "blog", ...blogForm }),
              });
              setBlogForm({ title: "", category: "Guides", excerpt: "", body: "" });
              await loadAdmin();
            }}
            className="space-y-2.5"
          >
            <input
              required
              value={blogForm.title}
              onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
              placeholder="Article Title *"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              value={blogForm.category}
              onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
              placeholder="Category"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={3}
              value={blogForm.body}
              onChange={(e) => setBlogForm({ ...blogForm, body: e.target.value })}
              placeholder="Article body *"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Article
            </button>
          </form>
          {blogPosts.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {blogPosts.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-900">{p.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/content?type=blog&id=${encodeURIComponent(p.id)}`, { method: "DELETE" });
                      await loadAdmin();
                    }}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-emerald-600" />
            Publish Customer Story ({stories.length})
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch("/api/content", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "story", ...storyForm }),
              });
              setStoryForm({
                companyName: "",
                industry: "Fashion & Apparel",
                headline: "",
                summary: "",
                body: "",
              });
              await loadAdmin();
            }}
            className="space-y-2.5"
          >
            <input
              required
              value={storyForm.companyName}
              onChange={(e) => setStoryForm({ ...storyForm, companyName: e.target.value })}
              placeholder="Merchant / Store Name *"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              required
              value={storyForm.headline}
              onChange={(e) => setStoryForm({ ...storyForm, headline: e.target.value })}
              placeholder="Story Headline *"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={storyForm.body}
              onChange={(e) => setStoryForm({ ...storyForm, body: e.target.value })}
              placeholder="Case study details"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Story
            </button>
          </form>
          {stories.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {stories.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-900">
                    {s.companyName}: {s.headline}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/content?type=story&id=${encodeURIComponent(s.id)}`, { method: "DELETE" });
                      await loadAdmin();
                    }}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
