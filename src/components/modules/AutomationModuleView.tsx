"use client";

import { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  History,
  Loader2,
  Play,
  Plus,
  Power,
} from "lucide-react";
import type {
  Campaign,
  JobExecutionRecord,
  Platform,
  ScheduledJob,
} from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type AutoTab = "dashboard" | "create" | "history";

interface AutomationModuleViewProps {
  campaigns: Campaign[];
  jobs: ScheduledJob[];
  jobHistory: JobExecutionRecord[];
  onCreateJob: (params: {
    campaignId: string;
    name: string;
    frequency: "6h" | "24h" | "7d";
    platforms: Platform[];
    maxLeadsPerRun?: number;
  }) => Promise<void>;
  onToggleJob: (jobId: string) => Promise<void>;
  onRunJobNow: (jobId: string) => Promise<void>;
}

export function AutomationModuleView({
  campaigns,
  jobs,
  jobHistory,
  onCreateJob,
  onToggleJob,
  onRunJobNow,
}: AutomationModuleViewProps) {
  const [subTab, setSubTab] = useState<AutoTab>("dashboard");
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || "");
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<"6h" | "24h" | "7d">("24h");
  const [maxLeads, setMaxLeads] = useState(25);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = campaignId || campaigns[0]?.id;
    if (!target) return;
    setCreating(true);
    try {
      await onCreateJob({
        campaignId: target,
        name: name.trim(),
        frequency,
        platforms: ["REDDIT", "X"],
        maxLeadsPerRun: maxLeads,
      });
      setName("");
      setSubTab("dashboard");
    } finally {
      setCreating(false);
    }
  };

  const handleRun = async (jobId: string) => {
    setRunningId(jobId);
    try {
      await onRunJobNow(jobId);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "dashboard", label: "33. Automation Dashboard", count: jobs.length },
          { id: "create", label: "34. Create Scheduled Job" },
          { id: "history", label: "35. Execution History", count: jobHistory.length },
        ]}
      />

      {/* 33. Automation Dashboard */}
      {subTab === "dashboard" && (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {job.name}
                  </h3>
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    Every {job.frequency}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Platforms: {job.platforms.join(", ")} • Max {job.maxLeadsPerRun || 25} leads/run •{" "}
                  {job.leadsFoundTotal} total leads found
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleJob(job.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    job.enabled
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {job.enabled ? "Enabled" : "Paused"}
                </button>
                <button
                  type="button"
                  disabled={runningId === job.id}
                  onClick={() => handleRun(job.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {runningId === job.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  Run Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 34. Create Scheduled Job */}
      {subTab === "create" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Plus className="h-4 w-4 text-indigo-600" />
            Configure Recurring Discovery Job
          </h2>
          <form onSubmit={handleCreate} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Campaign
              </label>
              <select
                value={campaignId || campaigns[0]?.id || ""}
                onChange={(e) => setCampaignId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.analysis.productName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Job Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Daily SaaS Intent Sweep"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as "6h" | "24h" | "7d")
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
              >
                <option value="6h">Every 6 hours</option>
                <option value="24h">Daily (24h)</option>
                <option value="7d">Weekly (7d)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Max Leads Per Run
              </label>
              <input
                type="number"
                min={5}
                max={100}
                value={maxLeads}
                onChange={(e) => setMaxLeads(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Create Scheduled Job
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 35. Execution History */}
      {subTab === "history" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Job</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Leads Found</th>
                <th className="px-4 py-3 font-semibold">Duration</th>
                <th className="px-4 py-3 font-semibold">Executed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobHistory.map((rec) => (
                <tr key={rec.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <History className="h-3.5 w-3.5 text-slate-400" />
                      {rec.jobName}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      {rec.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700">
                    {rec.leadsFound}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-500">
                    {rec.durationSec}s
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(rec.ranAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
