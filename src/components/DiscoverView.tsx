"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe,
  Hash,
  Loader2,
  Monitor,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import type { Campaign, Platform } from "@/lib/types";

interface DiscoverViewProps {
  activeCampaign: Campaign | null;
  onAnalyzeUrl: (url: string) => Promise<void>;
  onLaunchDiscovery: (campaignId: string, platforms: Platform[]) => Promise<void>;
  isAnalyzing: boolean;
  isDiscovering: boolean;
  onViewLeads: () => void;
}

const EXAMPLE_URLS = [
  "https://linear.app",
  "https://posthog.com",
  "https://cal.com",
  "https://attio.com",
];

export function DiscoverView({
  activeCampaign,
  onAnalyzeUrl,
  onLaunchDiscovery,
  isAnalyzing,
  isDiscovering,
  onViewLeads,
}: DiscoverViewProps) {
  const [urlInput, setUrlInput] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([
    "REDDIT",
    "X",
  ]);

  const togglePlatform = (p: Platform) => {
    setSelectedPlatforms((prev) => {
      if (prev.includes(p)) {
        return prev.length > 1 ? prev.filter((item) => item !== p) : prev;
      }
      return [...prev, p];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isAnalyzing) return;
    await onAnalyzeUrl(urlInput.trim());
    setUrlInput("");
  };

  return (
    <div className="space-y-6">
      {/* URL Ingestion Hero Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Bot className="h-3.5 w-3.5" />
              Claude Customer Discovery Agent
            </div>
            <h1 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
              Analyze a business website to uncover high-intent buyers
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter your product URL. Claude extracts your ICP, core pain points,
              and search queries—then deploys isolated cloud browsers to scan
              Reddit and X.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://yourproduct.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
          <button
            type="submit"
            disabled={isAnalyzing || !urlInput.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing with Claude...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Website
              </>
            )}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try an example:</span>
          {EXAMPLE_URLS.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setUrlInput(ex)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
            >
              {ex.replace("https://", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Active Campaign Analysis */}
      {activeCampaign && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 cols: Product & Pain Points */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {activeCampaign.analysis.productName}
                    </h2>
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {activeCampaign.analysis.industry}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        activeCampaign.analysis.analyzedBy === "claude-live"
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {activeCampaign.analysis.analyzedBy === "claude-live"
                        ? "Claude Sonnet Live"
                        : "Phase 1 Agent Simulator"}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {activeCampaign.analysis.websiteUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onViewLeads}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  View Leads
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Product Summary
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {activeCampaign.analysis.productSummary}
                  </p>
                </div>
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                    Core Value Proposition
                  </h3>
                  <p className="mt-1 text-sm text-slate-800">
                    {activeCampaign.analysis.valueProposition}
                  </p>
                </div>
              </div>
            </div>

            {/* Extracted Pain Points */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Extracted Customer Pain Points
                </h3>
                <span className="text-xs text-slate-500">
                  {activeCampaign.analysis.painPoints.length} signals mapped
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {activeCampaign.analysis.painPoints.map((pain) => (
                  <div
                    key={pain.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-sm font-medium text-slate-900">
                        {pain.title}
                      </h4>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          pain.severity === "HIGH"
                            ? "border border-rose-200 bg-rose-50 text-rose-700"
                            : "border border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {pain.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {pain.description}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {pain.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Col: Target Audiences + Launch Cloud Browser */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Target className="h-4 w-4 text-emerald-600" />
                Target Audiences (ICP)
              </h3>
              <ul className="mt-3 space-y-2">
                {activeCampaign.analysis.targetAudiences.map((aud) => (
                  <li
                    key={aud}
                    className="flex items-start gap-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Search className="h-3.5 w-3.5" />
                  Target Communities
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeCampaign.analysis.subreddits.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] text-orange-700"
                    >
                      {sub}
                    </span>
                  ))}
                  {activeCampaign.analysis.xHashtags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-0.5 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] text-sky-700"
                    >
                      <Hash className="h-2.5 w-2.5" />
                      {tag.replace(/^#/, "")}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Cloud Browser Launch Panel */}
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/80 to-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Monitor className="h-4 w-4 text-emerald-600" />
                Cloud Browser Discovery
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Spin up an isolated cloud computer with a secured private browser
                session to search selected platforms, score leads, and draft
                personalized outreach.
              </p>

              <div className="mt-4 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Select Platforms
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["REDDIT", "X"] as Platform[]).map((platform) => {
                    const active = selectedPlatforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => togglePlatform(platform)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                          active
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        {platform === "REDDIT" ? "Reddit" : "X (Twitter)"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={isDiscovering}
                onClick={() =>
                  onLaunchDiscovery(activeCampaign.id, selectedPlatforms)
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDiscovering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running Cloud Session...
                  </>
                ) : (
                  <>
                    <Monitor className="h-4 w-4" />
                    Launch Cloud Discovery
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
