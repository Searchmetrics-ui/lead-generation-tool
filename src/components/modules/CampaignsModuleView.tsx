"use client";

import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Loader2,
  Monitor,
  Play,
  Plus,
  Terminal,
} from "lucide-react";
import type { Campaign, CloudSession, Lead, Platform } from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type CampTab = "list" | "create" | "details" | "execution" | "results";

interface CampaignsModuleViewProps {
  campaigns: Campaign[];
  activeCampaign: Campaign | null;
  onSelectCampaign: (id: string) => void;
  sessions: CloudSession[];
  leads: Lead[];
  onAnalyzeUrl: (url: string) => Promise<void>;
  onLaunchDiscovery: (campaignId: string, platforms: Platform[]) => Promise<void>;
  isAnalyzing: boolean;
  isDiscovering: boolean;
}

export function CampaignsModuleView({
  campaigns,
  activeCampaign,
  onSelectCampaign,
  sessions,
  leads,
  onAnalyzeUrl,
  onLaunchDiscovery,
  isAnalyzing,
  isDiscovering,
}: CampaignsModuleViewProps) {
  const [subTab, setSubTab] = useState<CampTab>("list");
  const [newUrl, setNewUrl] = useState("");
  const [platforms, setPlatforms] = useState<Platform[]>(["REDDIT", "X"]);

  const campaignSessions = activeCampaign
    ? sessions.filter((s) => s.campaignId === activeCampaign.id)
    : sessions;
  const campaignLeads = activeCampaign
    ? leads.filter((l) => l.campaignId === activeCampaign.id)
    : leads;

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p)
        ? prev.length > 1
          ? prev.filter((x) => x !== p)
          : prev
        : [...prev, p]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    await onAnalyzeUrl(newUrl.trim());
    setNewUrl("");
    setSubTab("details");
  };

  const handleRunAgent = async () => {
    if (!activeCampaign) return;
    setSubTab("execution");
    await onLaunchDiscovery(activeCampaign.id, platforms);
    setSubTab("results");
  };

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "list", label: "16. Campaigns", count: campaigns.length },
          { id: "create", label: "17. Create Campaign" },
          { id: "details", label: "18. Campaign Details" },
          { id: "execution", label: "19. Live Agent Execution" },
          { id: "results", label: "20. Discovery Results", count: campaignLeads.length },
        ]}
      />

      {/* 16. Campaign Management */}
      {subTab === "list" && (
        <div className="space-y-3">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {camp.name || camp.analysis.productName}
                  </h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {camp.analysis.industry}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {camp.analysis.websiteUrl} • {camp.analysis.painPoints.length} pain points
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCampaign(camp.id);
                    setSubTab("details");
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Inspect
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCampaign(camp.id);
                    onLaunchDiscovery(camp.id, ["REDDIT", "X"]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Discovery
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 17. Create Campaign */}
      {subTab === "create" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Plus className="h-4 w-4 text-indigo-600" />
            Create New Discovery Campaign
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Enter a product URL and choose target platforms to spin up a new
            Claude discovery campaign.
          </p>
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <input
              type="text"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://yourproduct.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
            />
            <div className="flex gap-3">
              {(["REDDIT", "X"] as Platform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold ${
                    platforms.includes(p)
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create &amp; Analyze Campaign
            </button>
          </form>
        </div>
      )}

      {/* 18. Campaign Details */}
      {subTab === "details" && activeCampaign && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activeCampaign.analysis.productName}
              </h2>
              <p className="text-xs text-slate-500">
                {activeCampaign.analysis.websiteUrl}
              </p>
            </div>
            <button
              type="button"
              disabled={isDiscovering}
              onClick={handleRunAgent}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Monitor className="h-4 w-4" />
              Launch Cloud Agent
            </button>
          </div>
          <p className="text-sm text-slate-700">
            {activeCampaign.analysis.productSummary}
          </p>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Configured Search Queries
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {activeCampaign.analysis.searchQueries.map((q) => (
                <span
                  key={q}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700"
                >
                  {q}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 19. Live Agent Execution */}
      {subTab === "execution" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Activity className="h-4 w-4 text-emerald-600" />
              Live Claude Agent &amp; Cloud Browser Stream
            </h2>
            {isDiscovering && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Executing...
              </span>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {campaignSessions.slice(0, 2).map((session) => (
              <div
                key={session.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs"
              >
                <div className="mb-2 flex items-center gap-2 text-slate-700">
                  <Terminal className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Session {session.id}</span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-700">
                    {session.status}
                  </span>
                </div>
                {session.logs.map((log, idx) => (
                  <div key={idx} className="mt-1 text-slate-600">
                    <span className="text-indigo-600">[{log.step}]</span> {log.detail}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 20. Discovery Results */}
      {subTab === "results" && (
        <div className="space-y-3">
          {campaignLeads.map((lead) => (
            <div
              key={lead.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-900">
                    {lead.authorName} ({lead.authorHandle})
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                    {lead.platform} • {lead.community}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-slate-600">
                  {lead.sourceTitle || lead.sourceContent}
                </p>
              </div>
              <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
                {lead.score}/100
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
