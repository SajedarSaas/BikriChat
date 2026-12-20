"use client";

import React, { useEffect, useState } from "react";
import { Plus, Shield } from "lucide-react";
import { AuditLog, Tenant } from "@/lib/types";

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function SettingsAppPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [retentionDays, setRetentionDays] = useState(365);
  const [memberForm, setMemberForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "merchant_member",
  });
  const [statusMsg, setStatusMsg] = useState("");

  async function loadData() {
    const res = await fetch("/api/team");
    const data = await res.json();
    setMembers(data.members || []);
    setAuditLogs(data.auditLogs || []);
    setTenant(data.tenant || null);
    if (data.tenant?.dataRetentionDays) setRetentionDays(data.tenant.dataRetentionDays);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memberForm),
    });
    const data = await res.json();
    if (!res.ok) setStatusMsg(data.error || "Failed to add member.");
    else {
      setStatusMsg("Team member added.");
      setMemberForm({ firstName: "", lastName: "", email: "", password: "", role: "merchant_member" });
      await loadData();
    }
  }

  async function saveRetention(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_retention", dataRetentionDays: retentionDays }),
    });
    setStatusMsg("Data retention policy updated.");
    await loadData();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">Settings, Team RBAC &amp; Audit Logs</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage workspace members, role-based access control, data retention policy, and security audit logs.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* Team Members */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="text-sm font-bold text-slate-900">Workspace Team ({members.length})</h2>

        <form onSubmit={addMember} className="grid gap-3 sm:grid-cols-6">
          <input
            required
            value={memberForm.firstName}
            onChange={(e) => setMemberForm({ ...memberForm, firstName: e.target.value })}
            placeholder="First Name *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            value={memberForm.lastName}
            onChange={(e) => setMemberForm({ ...memberForm, lastName: e.target.value })}
            placeholder="Last Name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            type="email"
            value={memberForm.email}
            onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
            placeholder="Email *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            minLength={6}
            type="password"
            value={memberForm.password}
            onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })}
            placeholder="Temp Password *"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={memberForm.role}
            onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="merchant_member">Team Member</option>
            <option value="merchant_admin">Merchant Admin</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add User
          </button>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {members.map((m) => (
            <div key={m.id} className="flex items-center justify-between py-2.5">
              <div>
                <div className="font-bold text-slate-900">
                  {m.firstName} {m.lastName}
                </div>
                <div className="text-slate-500">{m.email}</div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                {m.role.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Retention */}
      <form onSubmit={saveRetention} className="flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-800">
            Data Retention Window (Days) — {tenant?.name}
          </label>
          <input
            type="number"
            min={30}
            max={3650}
            value={retentionDays}
            onChange={(e) => setRetentionDays(Number(e.target.value))}
            className="w-40 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
        >
          Save Retention Policy
        </button>
      </form>

      {/* Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Shield className="h-4 w-4 text-emerald-600" />
          Security Audit Logs ({auditLogs.length})
        </div>
        <div className="mt-4 space-y-2">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <div>
                <span className="font-mono font-bold text-emerald-700">{log.action}</span>
                <span className="ms-2 text-slate-700">{log.details}</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {log.userEmail} · {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
