"use client";

import {
  CheckCircle2,
  Globe2,
  Lock,
  Monitor,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { CloudSession } from "@/lib/types";

interface CloudSessionsViewProps {
  sessions: CloudSession[];
}

export function CloudSessionsView({ sessions }: CloudSessionsViewProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Monitor className="h-4 w-4 text-emerald-600" />
              Cloud Computer &amp; Private Browser Sessions
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Each discovery run provisions an isolated cloud browser with
              dedicated residential proxy routing and encrypted session cookies.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Isolated Profiles Active
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {session.status}
                </span>
                <span className="font-mono text-xs font-medium text-slate-800">
                  {session.id}
                </span>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                  {session.provider}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Globe2 className="h-3.5 w-3.5 text-slate-400" />
                  {session.region}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  {session.proxyType}
                </span>
                <span className="font-mono font-medium text-slate-700">
                  {session.pagesScanned} pages • {session.signalsFound} leads
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Terminal className="h-3.5 w-3.5" />
                Session Execution Log
              </div>
              <div className="space-y-2 font-mono text-xs">
                {session.logs.map((log, i) => (
                  <div key={i} className="flex flex-col gap-1 sm:flex-row sm:gap-3">
                    <span className="shrink-0 text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="shrink-0 font-semibold text-indigo-600">
                      [{log.step}]
                    </span>
                    <span className="text-slate-700">{log.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
