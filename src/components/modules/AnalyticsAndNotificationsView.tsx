"use client";

import { useState } from "react";
import { BarChart3, Bell, CheckCheck, TrendingUp } from "lucide-react";
import type { AppNotification, Lead } from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type AnalyticsTab = "performance" | "sources" | "conversions";

export function AnalyticsModuleView({ leads }: { leads: Lead[] }) {
  const [subTab, setSubTab] = useState<AnalyticsTab>("performance");

  const redditLeads = leads.filter((l) => l.platform === "REDDIT");
  const xLeads = leads.filter((l) => l.platform === "X");
  const contacted = leads.filter(
    (l) => l.status === "CONTACTED" || l.status === "CONVERTED"
  );
  const converted = leads.filter((l) => l.status === "CONVERTED");
  const avgScore =
    leads.length > 0
      ? Math.round(leads.reduce((a, b) => a + b.score, 0) / leads.length)
      : 0;

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "performance", label: "36. Performance Overview" },
          { id: "sources", label: "37. Source Analytics" },
          { id: "conversions", label: "38. Conversion Analytics" },
        ]}
      />

      {subTab === "performance" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Total Qualified Leads", value: leads.length },
            { label: "Average Lead Score", value: `${avgScore}/100` },
            {
              label: "Outreach Engagement Rate",
              value: `${leads.length ? Math.round((contacted.length / leads.length) * 100) : 0}%`,
            },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {m.label}
                </span>
                <BarChart3 className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === "sources" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              name: "Reddit",
              count: redditLeads.length,
              avg: redditLeads.length
                ? Math.round(
                    redditLeads.reduce((a, b) => a + b.score, 0) /
                      redditLeads.length
                  )
                : 0,
              badge: "bg-orange-50 text-orange-700 border-orange-200",
            },
            {
              name: "X (Twitter)",
              count: xLeads.length,
              avg: xLeads.length
                ? Math.round(
                    xLeads.reduce((a, b) => a + b.score, 0) / xLeads.length
                  )
                : 0,
              badge: "bg-sky-50 text-sky-700 border-sky-200",
            },
          ].map((src) => (
            <div
              key={src.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
            >
              <span
                className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${src.badge}`}
              >
                {src.name}
              </span>
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold text-slate-900">
                  {src.count} leads
                </div>
                <div className="font-mono text-xs text-slate-500">
                  Avg score: {src.avg}/100
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === "conversions" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Funnel Conversion Breakdown
          </div>
          {[
            { label: "Discovered", count: leads.length, pct: 100 },
            {
              label: "Outreach Ready / Contacted",
              count: contacted.length,
              pct: leads.length ? Math.round((contacted.length / leads.length) * 100) : 0,
            },
            {
              label: "Converted Customers",
              count: converted.length,
              pct: leads.length ? Math.round((converted.length / leads.length) * 100) : 0,
            },
          ].map((stage) => (
            <div key={stage.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">{stage.label}</span>
                <span className="font-mono text-slate-600">
                  {stage.count} ({stage.pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{ width: `${stage.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NotificationsModuleView({
  notifications,
  onMarkAllRead,
}: {
  notifications: AppNotification[];
  onMarkAllRead: () => Promise<void>;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            39. Notification Centre
          </h2>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </div>

      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 shadow-xs ${
              n.read
                ? "border-slate-200 bg-white"
                : "border-indigo-200 bg-indigo-50/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                {n.title}
              </span>
              <span className="text-[11px] text-slate-400">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
