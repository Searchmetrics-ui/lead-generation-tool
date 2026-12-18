"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Globe2,
  Lock,
  Monitor,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { CloudSession } from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type CloudTab = "dashboard" | "viewer" | "sessions";

interface CloudBrowserModuleViewProps {
  sessions: CloudSession[];
}

export function CloudBrowserModuleView({
  sessions,
}: CloudBrowserModuleViewProps) {
  const [subTab, setSubTab] = useState<CloudTab>("dashboard");
  const latest = sessions[0];

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "dashboard", label: "30. Cloud Computers" },
          { id: "viewer", label: "31. Live Browser Viewer" },
          { id: "sessions", label: "32. Session & Security", count: sessions.length },
        ]}
      />

      {/* 30. Cloud Computer Dashboard */}
      {subTab === "dashboard" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Provisioned Cloud VMs",
              value: sessions.length,
              sub: "us-east-1 • Isolated Linux",
              icon: Cpu,
            },
            {
              label: "Pages Scanned",
              value: sessions.reduce((s, x) => s + x.pagesScanned, 0),
              sub: "Zero rate-limit blocks",
              icon: Globe2,
            },
            {
              label: "Proxy Security",
              value: "Residential",
              sub: "Encrypted cookie vaults",
              icon: ShieldCheck,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </span>
                  <Icon className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">
                  {stat.value}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">{stat.sub}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* 31. Live Browser Viewer */}
      {subTab === "viewer" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Monitor className="h-4 w-4 text-indigo-600" />
              Remote Browser Viewport ({latest?.viewport || "1440x900"})
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              {latest?.provider || "cloud-vm-simulator"} • {latest?.region || "us-east-1"}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-mono">
                https://www.reddit.com/r/SaaS/search/?q=amplitude+alternative
              </span>
            </div>
            <div className="p-6 space-y-3">
              <div className="text-xs font-semibold text-slate-700">
                Private Browser Session Telemetry
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs space-y-1.5">
                {latest?.logs.map((log, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-indigo-600">[{log.step}]</span>
                    <span className="text-slate-700">{log.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 32. Browser Session Management */}
      {subTab === "sessions" && (
        <div className="space-y-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {session.status}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    {session.id}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {session.region} • {session.proxyType} • {session.pagesScanned}{" "}
                  pages
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-600">
                <div className="mb-1 flex items-center gap-1 font-semibold text-slate-700">
                  <Terminal className="h-3 w-3" />
                  Audit Log
                </div>
                {session.logs.map((l, idx) => (
                  <div key={idx}>
                    {new Date(l.timestamp).toLocaleTimeString()} [{l.step}]{" "}
                    {l.detail}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
