"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Globe,
  Hash,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Target,
} from "lucide-react";
import type { BusinessProfile, Campaign, Platform } from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type IntelTab = "businesses" | "analyser" | "product" | "audience" | "pains";

interface IntelligenceModuleViewProps {
  businesses: BusinessProfile[];
  activeCampaign: Campaign | null;
  onAddBusiness: (biz: {
    name: string;
    industry: string;
    websiteUrl: string;
    geography: string;
    platforms: Platform[];
    customerType: "B2B" | "B2C" | "Both";
  }) => Promise<void>;
  onAnalyzeUrl: (url: string) => Promise<void>;
  isAnalyzing: boolean;
}

export function IntelligenceModuleView({
  businesses,
  activeCampaign,
  onAddBusiness,
  onAnalyzeUrl,
  isAnalyzing,
}: IntelligenceModuleViewProps) {
  const [subTab, setSubTab] = useState<IntelTab>("analyser");
  const [urlInput, setUrlInput] = useState("");
  const [bizName, setBizName] = useState("");
  const [bizIndustry, setBizIndustry] = useState("B2B SaaS");
  const [bizUrl, setBizUrl] = useState("");
  const [addingBiz, setAddingBiz] = useState(false);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isAnalyzing) return;
    await onAnalyzeUrl(urlInput.trim());
    setUrlInput("");
  };

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !bizUrl.trim()) return;
    setAddingBiz(true);
    try {
      await onAddBusiness({
        name: bizName.trim(),
        industry: bizIndustry,
        websiteUrl: bizUrl.trim(),
        geography: "Global",
        platforms: ["REDDIT", "X"],
        customerType: "B2B",
      });
      setBizName("");
      setBizUrl("");
    } finally {
      setAddingBiz(false);
    }
  };

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "businesses", label: "11. Businesses", count: businesses.length },
          { id: "analyser", label: "12. Website Analyser" },
          { id: "product", label: "13. Product & USP" },
          { id: "audience", label: "14. Target Audience" },
          {
            id: "pains",
            label: "15. Pain Points & Signals",
            count: activeCampaign?.analysis.painPoints.length,
          },
        ]}
      />

      {/* 11. Business Management */}
      {subTab === "businesses" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Building2 className="h-4 w-4 text-indigo-600" />
              Add New Business
            </h2>
            <form onSubmit={handleCreateBusiness} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                placeholder="Business Name (e.g. StackDesk)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
              />
              <input
                type="text"
                required
                value={bizUrl}
                onChange={(e) => setBizUrl(e.target.value)}
                placeholder="https://stackdesk.io"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
              />
              <select
                value={bizIndustry}
                onChange={(e) => setBizIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none"
              >
                <option>B2B SaaS</option>
                <option>Developer Tools</option>
                <option>AI &amp; Automation</option>
                <option>FinTech</option>
              </select>
              <button
                type="submit"
                disabled={addingBiz}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Business Profile
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {businesses.map((biz) => (
              <div
                key={biz.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {biz.name}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {biz.industry}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {biz.websiteUrl} • {biz.geography} • {biz.customerType}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAnalyzeUrl(biz.websiteUrl)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  Re-analyze URL
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12. Website Analyser */}
      {subTab === "analyser" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Claude Website Analyser
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Paste any business URL. Claude scrapes page metadata, extracts core
            products, identifies ICPs, and generates search queries.
          </p>
          <form onSubmit={handleAnalyze} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://linear.app"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={isAnalyzing || !urlInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Analyse Website
            </button>
          </form>
        </div>
      )}

      {/* 13. Product & Service Intelligence */}
      {subTab === "product" && activeCampaign && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activeCampaign.analysis.productName}
              </h2>
              <p className="font-mono text-xs text-slate-500">
                {activeCampaign.analysis.websiteUrl}
              </p>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              {activeCampaign.analysis.industry}
            </span>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Product Summary
            </h3>
            <p className="mt-1 text-sm text-slate-700">
              {activeCampaign.analysis.productSummary}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Unique Selling Proposition
            </h3>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {activeCampaign.analysis.valueProposition}
            </p>
          </div>
        </div>
      )}

      {/* 14. Target Audience Intelligence */}
      {subTab === "audience" && activeCampaign && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Target className="h-4 w-4 text-emerald-600" />
              Ideal Customer Profiles (ICPs)
            </h2>
            <ul className="mt-4 space-y-2.5">
              {activeCampaign.analysis.targetAudiences.map((aud) => (
                <li
                  key={aud}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{aud}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Search className="h-4 w-4 text-indigo-600" />
              Target Subreddits &amp; X Communities
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {activeCampaign.analysis.subreddits.map((sub) => (
                <span
                  key={sub}
                  className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-xs text-orange-700"
                >
                  {sub}
                </span>
              ))}
              {activeCampaign.analysis.xHashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-xs text-sky-700"
                >
                  <Hash className="h-3 w-3" />
                  {tag.replace(/^#/, "")}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 15. Pain Points & Intent Signals */}
      {subTab === "pains" && activeCampaign && (
        <div className="space-y-4">
          {activeCampaign.analysis.painPoints.map((pain) => (
            <div
              key={pain.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    {pain.title}
                  </h3>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    pain.severity === "HIGH"
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {pain.severity}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{pain.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {pain.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] text-slate-700"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
