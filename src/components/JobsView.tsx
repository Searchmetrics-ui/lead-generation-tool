"use client";

import { useState } from "react";
import { CalendarClock, Loader2, Play, Plus, Power } from "lucide-react";
import type { Campaign, Platform, ScheduledJob } from "@/lib/types";

interface JobsViewProps {
  campaigns: Campaign[];
  jobs: ScheduledJob[];
  onCreateJob: (params: {
    campaignId: string;
    name: string;
    frequency: "6h" | "24h" | "7d";
    platforms: Platform[];
  }) => Promise<void>;
  onToggleJob: (jobId: string) => Promise<void>;
  onRunJobNow: (jobId: string) => Promise<void>;
}

export function JobsView({
  campaigns,
  jobs,
  onCreateJob,
  onToggleJob,
  onRunJobNow,
}: JobsViewProps) {
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || "");
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<"6h" | "24h" | "7d">("24h");
  const [runningId, setRunningId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCampaign = campaignId || campaigns[0]?.id;
    if (!targetCampaign) return;
    setCreating(true);
    try {
      await onCreateJob({
        campaignId: targetCampaign,
        name: name.trim(),
        frequency,
        platforms: ["REDDIT", "X"],
      });
      setName("");
    } finally {
      setCreating(false);
    }
  };

  const handleRunNow = async (jobId: string) => {
    setRunningId(jobId);
    try {
      await onRunJobNow(jobId);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <CalendarClock className="h-4 w-4 text-indigo-600" />
              Background Discovery Jobs
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Automate recurring Reddit &amp; X sweeps. Configured with{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
                vercel.json
              </code>{" "}
              cron at{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
                /api/cron/discover
              </code>
              .
            </p>
          </div>
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          <select
            value={campaignId || campaigns[0]?.id || ""}
            onChange={(e) => setCampaignId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.analysis.productName}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Job name (e.g. Daily SaaS Sweep)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white"
          />

          <select
            value={frequency}
            onChange={(e) =>
              setFrequency(e.target.value as "6h" | "24h" | "7d")
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none"
          >
            <option value="6h">Every 6 hours</option>
            <option value="24h">Daily (24h)</option>
            <option value="7d">Weekly (7d)</option>
          </select>

          <button
            type="submit"
            disabled={creating || campaigns.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {creating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Create Schedule
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2 w-2 rounded-full ${
                    job.enabled ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />
                <h3 className="text-sm font-semibold text-slate-900">
                  {job.name}
                </h3>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                  Every {job.frequency}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Platforms: {job.platforms.join(", ")} • Total leads found:{" "}
                <span className="font-medium text-slate-800">
                  {job.leadsFoundTotal}
                </span>{" "}
                • Last run:{" "}
                {job.lastRunAt
                  ? new Date(job.lastRunAt).toLocaleString()
                  : "Never"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleJob(job.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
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
                onClick={() => handleRunNow(job.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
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
    </div>
  );
}
