"use client";

import { useState } from "react";
import {
  Activity,
  Bot,
  CalendarClock,
  Check,
  Cpu,
  Globe,
  Loader2,
  Send,
  Target,
  Users,
  Zap,
} from "lucide-react";
import type { Campaign, CloudSession, Lead, ScheduledJob } from "@/lib/types";

interface OverviewDashboardViewProps {
  userName: string;
  activeCampaign: Campaign | null;
  campaigns: Campaign[];
  leads: Lead[];
  sessions: CloudSession[];
  jobs: ScheduledJob[];
  onAnalyzeUrl: (url: string) => Promise<void>;
  isAnalyzing: boolean;
  onNavigate: (module: string) => void;
}

export function OverviewDashboardView({
  userName,
  activeCampaign,
  campaigns,
  leads,
  sessions,
  jobs,
  onAnalyzeUrl,
  isAnalyzing,
  onNavigate,
}: OverviewDashboardViewProps) {
  const [urlInput, setUrlInput] = useState("");
  const firstName = userName.split(" ")[0] || "Alex";
  const hotLeads = leads.filter((l) => l.score >= 75);
  const pendingDrafts = leads.filter(
    (l) => l.outreachDrafts[0] && !l.outreachDrafts[0].approved
  );
  const contacted = leads.filter((l) => l.status === "CONTACTED");
  const replyRate = leads.length
    ? Math.round((contacted.length / leads.length) * 100)
    : 18;

  const trendDays = [
    [9, 35],
    [17, 43],
    [17, 26],
    [9, 52],
    [26, 61],
    [17, 43],
    [26, 70],
    [17, 78],
    [35, 61],
    [26, 96],
    [43, 87],
    [35, 113],
    [52, 104],
    [61, 139],
  ];

  const handleQuickAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isAnalyzing) return;
    await onAnalyzeUrl(urlInput.trim());
    setUrlInput("");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Blue Hero + Quick Actions */}
      <div className="flex flex-wrap items-start gap-5">
        <section
          aria-label="Welcome"
          className="relative flex min-w-0 flex-[3_1_540px] flex-col gap-3.5 overflow-hidden rounded-[22px] bg-[#1D4ED8] p-8 text-white"
          style={{ boxShadow: "0 18px 40px rgba(29, 78, 216, 0.25)" }}
        >
          <div
            aria-hidden="true"
            className="absolute -right-[60px] -top-[80px] h-[260px] w-[260px] rounded-full bg-[#FACC15]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-[110px] right-[120px] h-[200px] w-[200px] rounded-full border-[34px] border-white/12"
          />
          <p className="relative text-[12px] font-bold uppercase tracking-[0.08em] text-[#FDE68A]">
            ProspectPilot Overview
          </p>
          <h1 className="relative max-w-[520px] text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em]">
            Good afternoon, {firstName}. Your agents found {leads.length} qualified leads.
          </h1>
          <p className="relative max-w-[520px] text-[15px] leading-[1.55] text-[#DBE6FF]">
            {hotLeads.length} are hot (75+) and {pendingDrafts.length} personal
            drafts are waiting in your approval queue.
          </p>
          <div className="relative mt-1 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("leads")}
              className="pp-btn pp-btn-yellow"
            >
              <Users className="h-4 w-4" />
              Review hot leads
            </button>
            <button
              type="button"
              onClick={() => onNavigate("campaigns")}
              className="pp-btn border-white/35 bg-white/12 text-white hover:bg-white/20"
            >
              <Activity className="h-4 w-4" />
              Watch live agents
            </button>
          </div>
        </section>

        <section
          aria-label="Quick actions"
          className="pp-card flex min-w-0 flex-[2_1_340px] flex-col gap-4 p-6"
        >
          <h2 className="text-[18px] font-bold text-[#0F1B3D]">Quick actions</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                label: "Analyse a website",
                mod: "intelligence",
                icon: Globe,
                bg: "bg-[#E8EFFF] text-[#1D4ED8]",
              },
              {
                label: "New campaign",
                mod: "campaigns",
                icon: Target,
                bg: "bg-[#FEF6C7] text-[#854D0E]",
              },
              {
                label: "Approval queue",
                mod: "outreach",
                icon: Check,
                bg: "bg-[#E8EFFF] text-[#1D4ED8]",
              },
              {
                label: "Schedule a job",
                mod: "automation",
                icon: CalendarClock,
                bg: "bg-[#FEF6C7] text-[#854D0E]",
              },
            ].map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => onNavigate(qa.mod)}
                  className="flex items-center gap-3 rounded-[14px] border border-[#E3E9F7] bg-[#F8FAFF] p-3.5 text-left transition hover:border-[#1D4ED8]"
                >
                  <span
                    className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] ${qa.bg}`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-[13px] font-bold text-[#0F1B3D]">
                    {qa.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Website URL Quick Analyzer */}
      <section className="pp-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
              Claude Business Intelligence
            </p>
            <h2 className="mt-1 text-[18px] font-bold text-[#0F1B3D]">
              Enter a website URL to extract ICPs, pain points &amp; Reddit/X queries
            </h2>
          </div>
        </div>
        <form onSubmit={handleQuickAnalyze} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55607A]" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://yourproduct.com"
              className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white pl-10 pr-4 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
            />
          </div>
          <button
            type="submit"
            disabled={isAnalyzing || !urlInput.trim()}
            className="pp-btn disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analysing...
              </>
            ) : (
              <>
                <Bot className="h-4 w-4" />
                Analyse website
              </>
            )}
          </button>
        </form>
      </section>

      {/* Row 2: 4 KPI StatTiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Qualified leads · 7 days",
            value: leads.length,
            pill: "+38%",
            pillClass: "bg-[#E7F7EE] text-[#15803D]",
            icon: Users,
            iconBg: "bg-[#E8EFFF] text-[#1D4ED8]",
          },
          {
            label: "Hot leads · 75+",
            value: hotLeads.length,
            pill: `+${hotLeads.length}`,
            pillClass: "bg-[#FEF6C7] text-[#854D0E]",
            icon: Zap,
            iconBg: "bg-[#FEF6C7] text-[#854D0E]",
          },
          {
            label: "Reply / Contact rate",
            value: `${replyRate}%`,
            pill: "+3 pts",
            pillClass: "bg-[#E7F7EE] text-[#15803D]",
            icon: Send,
            iconBg: "bg-[#E8EFFF] text-[#1D4ED8]",
          },
          {
            label: "Active agents",
            value: campaigns.length,
            pill: `${jobs.filter((j) => j.enabled).length} scheduled`,
            pillClass: "bg-[#E8EFFF] text-[#1D4ED8]",
            icon: Cpu,
            iconBg: "bg-[#FEF6C7] text-[#854D0E]",
          },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <div key={tile.label} className="pp-card flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#55607A]">
                  {tile.label}
                </span>
                <span
                  className={`flex h-[34px] w-[34px] items-center justify-center rounded-[10px] ${tile.iconBg}`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[32px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
                  {tile.value}
                </span>
                <span
                  className={`inline-flex min-h-[24px] items-center rounded-full px-2.5 text-xs font-semibold ${tile.pillClass}`}
                >
                  {tile.pill}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 3: 14-day Discovery Trend + Active Agents */}
      <div className="flex flex-wrap items-start gap-5">
        <section className="pp-card flex min-w-0 flex-[3_1_520px] flex-col gap-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-bold text-[#0F1B3D]">
                Discovery trend
              </h2>
              <p className="text-[13px] text-[#55607A]">
                Qualified leads per day, last 14 days
              </p>
            </div>
            <div className="flex items-center gap-4 text-[13px] text-[#55607A]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1D4ED8]" />
                Reddit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#FACC15]" />
                X
              </span>
            </div>
          </div>

          <div
            className="flex h-[200px] items-end gap-2 border-b border-[#E3E9F7]"
            style={{
              backgroundImage: "linear-gradient(#EEF2FB 1px, transparent 1px)",
              backgroundSize: "100% 50px",
            }}
          >
            {trendDays.map(([xH, rH], idx) => (
              <div
                key={idx}
                className="flex h-full flex-1 flex-col justify-end gap-[3px]"
              >
                <div
                  className="rounded-t-[6px] rounded-b-[2px] bg-[#FACC15]"
                  style={{ height: `${xH}px` }}
                />
                <div
                  className="rounded-[2px] bg-[#1D4ED8]"
                  style={{ height: `${rH}px` }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-[#55607A]">
            <span>5 Dec</span>
            <span>9 Dec</span>
            <span>13 Dec</span>
            <span>18 Dec</span>
          </div>
        </section>

        <section className="pp-card flex min-w-0 flex-[2_1_340px] flex-col gap-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-[#0F1B3D]">
              Active agents
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("cloud")}
              className="text-[13px] font-bold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              Open →
            </button>
          </div>
          <div className="divide-y divide-[#EEF2FB]">
            {campaigns.slice(0, 3).map((camp, i) => (
              <div key={camp.id} className="flex flex-col gap-2 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-[#0F1B3D]">
                    <span className="pp-live h-2 w-2 rounded-full bg-[#1D4ED8]" />
                    {camp.analysis.productName}
                  </span>
                  <span className="rounded-full bg-[#E8EFFF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                    {i === 0 ? "Active" : "Ready"}
                  </span>
                </div>
                <span className="text-[13px] text-[#55607A]">
                  {sessions[0]?.pagesScanned || 31} pages scanned ·{" "}
                  {camp.analysis.painPoints.length} pain points
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 4: Recent Opportunities Table + Top Pain Points */}
      <div className="flex flex-wrap items-start gap-5">
        <section className="pp-card flex min-w-0 flex-[3_1_560px] flex-col gap-4 p-6 pb-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-[#0F1B3D]">
              Recent opportunities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("leads")}
              className="text-[13px] font-bold text-[#1D4ED8]"
            >
              All leads →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="bg-[#F7F9FE] text-[12px] font-bold uppercase tracking-[0.04em] text-[#55607A]">
                  <th className="px-4 py-3">Lead</th>
                  <th className="px-4 py-3">Signal</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Found</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2FB] text-sm">
                {leads.slice(0, 4).map((lead) => {
                  const ringColor =
                    lead.score >= 75 ? "#FACC15" : "#60A5FA";
                  return (
                    <tr key={lead.id} className="hover:bg-[#FAFCFF]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[8px] text-xs font-extrabold ${
                              lead.platform === "REDDIT"
                                ? "bg-[#FFF1E8] text-[#C2410C]"
                                : "bg-[#EEF2F7] text-[#0F1B3D]"
                            }`}
                          >
                            {lead.platform === "REDDIT" ? "R" : "X"}
                          </span>
                          <div>
                            <div className="font-bold text-[#0F1B3D]">
                              {lead.authorHandle}
                            </div>
                            <div className="text-xs text-[#55607A]">
                              {lead.community}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3.5 text-[#3B4763]">
                        {lead.sourceTitle || lead.sourceContent}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full"
                          style={{
                            background: `conic-gradient(${ringColor} 0 ${lead.score}%, #EAF0FB 0)`,
                          }}
                        >
                          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-[#0F1B3D]">
                            {lead.score}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            lead.status === "CONTACTED"
                              ? "bg-[#E7F7EE] text-[#15803D]"
                              : lead.status === "OUTREACH_READY"
                                ? "bg-[#FEF6C7] text-[#854D0E]"
                                : "bg-[#E8EFFF] text-[#1D4ED8]"
                          }`}
                        >
                          {lead.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#55607A]">
                        {lead.postedAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pp-card flex min-w-0 flex-[2_1_340px] flex-col gap-4 p-6">
          <h2 className="text-[18px] font-bold text-[#0F1B3D]">
            Top pain points
          </h2>
          {(activeCampaign?.analysis.painPoints || []).map((pain, idx) => {
            const pct = Math.max(24, 100 - idx * 28);
            const barColor = idx < 2 ? "bg-[#1D4ED8]" : "bg-[#FACC15]";
            return (
              <div key={pain.id} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-sm">
                  <span className="truncate font-semibold text-[#0F1B3D]">
                    {pain.title}
                  </span>
                  <span className="ml-2 font-mono text-xs text-[#55607A]">
                    {pain.severity}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#EAF0FB]">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
