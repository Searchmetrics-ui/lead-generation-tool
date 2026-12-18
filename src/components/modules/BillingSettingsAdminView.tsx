"use client";

import { useState } from "react";
import {
  Activity,
  Check,
  CreditCard,
  KeyRound,
  Lock,
  Plus,
  Receipt,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { PLAN_CATALOG } from "@/lib/config";
import type { SecuritySettings } from "@/lib/store";
import type {
  IntegrationStatus,
  InvoiceRecord,
  PlanTier,
  TeamMember,
  UsageState,
  WorkspaceUser,
} from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

/* -------------------------------------------------------------------------- */
/* Module 12: Subscription & Billing (Screens 40-42)                          */
/* -------------------------------------------------------------------------- */
export function BillingModuleView({
  usage,
  plans,
  invoices,
  onSwitchPlan,
}: {
  usage: UsageState;
  plans: typeof PLAN_CATALOG;
  invoices: InvoiceRecord[];
  onSwitchPlan: (plan: PlanTier) => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<"plans" | "usage" | "invoices">("plans");
  const tiers: PlanTier[] = ["FREE", "PRO", "SCALE"];

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "plans", label: "40. Subscription Plans" },
          { id: "usage", label: "41. Usage & Credits" },
          { id: "invoices", label: "42. Billing Management", count: invoices.length },
        ]}
      />

      {subTab === "plans" && (
        <div className="space-y-4">
          {usage.isOwnerFree && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
              Owner Free Access is active for{" "}
              <strong>{usage.ownerEmail || "your ID"}</strong> ($0/mo with
              unlimited Phase 1 &amp; Phase 2 access).
            </div>
          )}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {tiers.map((tier) => {
              const plan = plans[tier];
              const isCurrent = usage.plan === tier;
              return (
                <div
                  key={tier}
                  className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm ${
                    isCurrent
                      ? "border-indigo-400 bg-indigo-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      {plan.name}
                    </h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">
                        ${usage.isOwnerFree && tier === "FREE" ? 0 : plan.priceMonthly}
                      </span>
                      <span className="text-xs text-slate-500">/ month</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{plan.tagline}</p>
                    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent || usage.isOwnerFree}
                    onClick={() => onSwitchPlan(tier)}
                    className={`mt-6 w-full rounded-xl py-2.5 text-xs font-semibold ${
                      isCurrent
                        ? "border border-indigo-200 bg-indigo-50 text-indigo-700"
                        : "bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
                    }`}
                  >
                    {isCurrent
                      ? usage.isOwnerFree
                        ? "Free Owner Plan Active"
                        : "Current Plan"
                      : `Switch to ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "usage" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Scored Leads", used: usage.leadsUsed, limit: usage.leadsLimit },
            { label: "Cloud Sessions", used: usage.sessionsUsed, limit: usage.sessionsLimit },
            { label: "Active Campaigns", used: usage.campaignsUsed, limit: usage.campaignsLimit },
            { label: "Claude AI Tokens", used: usage.tokensUsed, limit: usage.tokensLimit },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="text-xs font-medium text-slate-500">{m.label}</div>
              <div className="mt-2 font-mono text-lg font-bold text-slate-900">
                {m.used.toLocaleString()} / {m.limit.toLocaleString()}
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{
                    width: `${Math.min(100, (m.used / Math.max(1, m.limit)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === "invoices" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {usage.isOwnerFree
                    ? "No Payment Method Required (Owner Free ID)"
                    : "Stripe Checkout Ready (Phase 2)"}
                </div>
                <div className="text-xs text-slate-500">
                  Invoices and receipts appear below automatically.
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Invoice ID</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-mono text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Receipt className="h-3.5 w-3.5 text-slate-400" />
                        {inv.id}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{inv.date}</td>
                    <td className="px-4 py-3 text-slate-800">{inv.planName}</td>
                    <td className="px-4 py-3 font-mono text-slate-900">
                      {inv.amount}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Module 13: Settings (Screens 43-46)                                        */
/* -------------------------------------------------------------------------- */
export function SettingsModuleView({
  user,
  teamMembers,
  integrations,
  security,
  onUpdateProfile,
  onInviteMember,
  onUpdateSecurity,
}: {
  user: WorkspaceUser;
  teamMembers: TeamMember[];
  integrations: IntegrationStatus[];
  security: SecuritySettings;
  onUpdateProfile: (profile: Partial<WorkspaceUser>) => Promise<void>;
  onInviteMember: (name: string, email: string, role: "ADMIN" | "MEMBER") => Promise<void>;
  onUpdateSecurity: (sec: Partial<SecuritySettings>) => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<"account" | "team" | "api" | "security">(
    "account"
  );
  const [name, setName] = useState(user.name);
  const [company, setCompany] = useState(user.company);
  const [roleTitle, setRoleTitle] = useState(user.roleTitle || "");
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "MEMBER">("MEMBER");

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "account", label: "43. Account Settings" },
          { id: "team", label: "44. Workspace & Team", count: teamMembers.length },
          { id: "api", label: "45. API & Integrations" },
          { id: "security", label: "46. Security & Privacy" },
        ]}
      />

      {subTab === "account" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({ name, company, roleTitle });
          }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 max-w-xl"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Personal Profile &amp; Preferences
          </h3>
          <div>
            <label className="block text-xs font-medium text-slate-700">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Company / Workspace
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Role</label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Save Profile
          </button>
        </form>
      )}

      {subTab === "team" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!inviteEmail.trim()) return;
              onInviteMember(inviteName.trim() || "Member", inviteEmail.trim(), inviteRole);
              setInviteName("");
              setInviteEmail("");
            }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 lg:col-span-4"
          >
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Plus className="h-4 w-4 text-indigo-600" />
              Invite Team Member
            </h3>
            <input
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as "ADMIN" | "MEMBER")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Send Invite
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {teamMembers.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {m.name}
                  </div>
                  <div className="text-xs text-slate-500">{m.email}</div>
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  {m.role} • {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "api" && (
        <div className="space-y-3">
          {integrations.map((item) => (
            <div
              key={item.key}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-3.5 w-3.5 text-amber-600" />
                  <span className="text-sm font-semibold text-slate-900">
                    {item.name}
                  </span>
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {item.key}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{item.phase2Purpose}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                  item.configured
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {item.configured ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Connected
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" /> Phase 1 Simulation
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      )}

      {subTab === "security" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 max-w-xl">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Lock className="h-4 w-4 text-emerald-600" />
            Session Security &amp; Data Retention
          </h3>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <span className="font-medium text-slate-800">
              Enforce Residential Proxy Isolation
            </span>
            <input
              type="checkbox"
              checked={security.residentialProxyOnly}
              onChange={(e) =>
                onUpdateSecurity({ residentialProxyOnly: e.target.checked })
              }
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <span className="font-medium text-slate-800">
              Require Two-Factor Authentication (Phase 2)
            </span>
            <input
              type="checkbox"
              checked={security.twoFactorEnabled}
              onChange={(e) =>
                onUpdateSecurity({ twoFactorEnabled: e.target.checked })
              }
            />
          </label>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Module 14: Super Admin Panel (Screens 47-48)                               */
/* -------------------------------------------------------------------------- */
export function AdminModuleView({
  usage,
  user,
  sessionsCount,
  leadsCount,
}: {
  usage: UsageState;
  user: WorkspaceUser;
  sessionsCount: number;
  leadsCount: number;
}) {
  const [subTab, setSubTab] = useState<"platform" | "health">("platform");

  if (!usage.isOwnerFree) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-xs font-medium text-rose-700">
        Super Admin access is restricted to the platform Owner ID.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "platform", label: "47. Platform Administration" },
          { id: "health", label: "48. System Health & Monitoring" },
        ]}
      />

      {subTab === "platform" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Active Workspaces", value: 1, icon: Users },
            { label: "Owner Free Account", value: user.email, icon: ShieldCheck },
            { label: "Total Leads Indexed", value: leadsCount, icon: Activity },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {c.label}
                  </span>
                  <Icon className="h-4 w-4 text-indigo-600" />
                </div>
                <div className="mt-2 truncate text-lg font-bold text-slate-900">
                  {c.value}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === "health" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Claude API Latency", value: "310ms (Sim)", status: "Healthy" },
            { label: "Cloud Browser Pool", value: `${sessionsCount} completed`, status: "Healthy" },
            { label: "Error Rate (24h)", value: "0.00%", status: "Nominal" },
          ].map((h) => (
            <div
              key={h.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {h.label}
                </span>
                <Server className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 text-lg font-bold text-slate-900">
                {h.value}
              </div>
              <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                {h.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
