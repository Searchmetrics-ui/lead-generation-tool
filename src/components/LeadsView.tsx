"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Filter,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import type { Lead, LeadStatus, OutreachTone, Platform } from "@/lib/types";

interface LeadsViewProps {
  leads: Lead[];
  onUpdateStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  onRegenerateDraft: (leadId: string, tone: OutreachTone) => Promise<void>;
}

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "REVIEWED", label: "Reviewed" },
  { value: "OUTREACH_READY", label: "Outreach Ready" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "CONVERTED", label: "Converted" },
  { value: "ARCHIVED", label: "Archived" },
];

export function LeadsView({
  leads,
  onUpdateStatus,
  onRegenerateDraft,
}: LeadsViewProps) {
  const [platformFilter, setPlatformFilter] = useState<"ALL" | Platform>("ALL");
  const [minScore, setMinScore] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [selectedTones, setSelectedTones] = useState<Record<string, OutreachTone>>({});

  const filtered = leads.filter((lead) => {
    if (platformFilter !== "ALL" && lead.platform !== platformFilter) return false;
    if (lead.score < minScore) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${lead.authorName} ${lead.authorHandle} ${lead.sourceTitle || ""} ${lead.sourceContent} ${lead.matchedPain}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const handleRegenerate = async (leadId: string) => {
    const tone = selectedTones[leadId] || "consultative";
    setDraftingId(leadId);
    try {
      await onRegenerateDraft(leadId, tone);
    } finally {
      setDraftingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Filter:
          </div>
          {(["ALL", "REDDIT", "X"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatformFilter(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                platformFilter === p
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {p === "ALL" ? "All Platforms" : p === "REDDIT" ? "Reddit" : "X"}
            </button>
          ))}
          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 outline-none"
          >
            <option value={0}>Any Score</option>
            <option value={80}>Score 80+</option>
            <option value={90}>Score 90+ (Hot)</option>
          </select>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search leads, handles, pain points..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white sm:w-64"
        />
      </div>

      {/* Lead Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">
            No leads match your current filters. Launch a Cloud Browser Discovery
            run or clear filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => {
            const latestDraft = lead.outreachDrafts[0];
            const activeTone = selectedTones[lead.id] || latestDraft?.tone || "consultative";
            const scoreColor =
              lead.score >= 90
                ? "text-emerald-700 border-emerald-200 bg-emerald-50"
                : lead.score >= 80
                  ? "text-indigo-700 border-indigo-200 bg-indigo-50"
                  : "text-amber-700 border-amber-200 bg-amber-50";

            return (
              <div
                key={lead.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Signal & Score (7 cols) */}
                  <div className="space-y-3 lg:col-span-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border font-mono ${scoreColor}`}
                        >
                          <span className="text-base font-bold leading-none">
                            {lead.score}
                          </span>
                          <span className="mt-0.5 text-[9px] uppercase tracking-wider opacity-80">
                            Score
                          </span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {lead.authorName}
                            </span>
                            <span className="font-mono text-xs text-slate-500">
                              {lead.authorHandle}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                lead.platform === "REDDIT"
                                  ? "border border-orange-200 bg-orange-50 text-orange-700"
                                  : "border border-sky-200 bg-sky-50 text-sky-700"
                              }`}
                            >
                              {lead.platform} • {lead.community}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {lead.authorBio} • {lead.postedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            onUpdateStatus(lead.id, e.target.value as LeadStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-800 outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <a
                          href={lead.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                          title="Open source post"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    {lead.sourceTitle && (
                      <h4 className="text-sm font-medium text-slate-900">
                        {lead.sourceTitle}
                      </h4>
                    )}
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                      &ldquo;{lead.sourceContent}&rdquo;
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-600">
                      <span>
                        <strong className="text-slate-800">Matched Pain:</strong>{" "}
                        {lead.matchedPain}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      <strong className="text-slate-700">Claude Reasoning:</strong>{" "}
                      {lead.scoreReason}
                    </p>

                    {/* Mini Score Breakdown */}
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {(
                        [
                          ["Intent", lead.scoreBreakdown.intent],
                          ["Pain Fit", lead.scoreBreakdown.painMatch],
                          ["Urgency", lead.scoreBreakdown.urgency],
                          ["Authority", lead.scoreBreakdown.authority],
                        ] as const
                      ).map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>{label}</span>
                            <span className="font-mono font-semibold text-slate-800">
                              {val}
                            </span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{ width: `${val}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personalized Outreach Draft (5 cols) */}
                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                          <MessageSquareText className="h-3.5 w-3.5" />
                          Personalized Outreach
                        </div>
                        <div className="flex items-center gap-1">
                          {(["consultative", "direct", "casual"] as OutreachTone[]).map(
                            (tone) => (
                              <button
                                key={tone}
                                type="button"
                                onClick={() =>
                                  setSelectedTones((prev) => ({
                                    ...prev,
                                    [lead.id]: tone,
                                  }))
                                }
                                className={`rounded-md px-2 py-0.5 text-[10px] font-medium capitalize transition ${
                                  activeTone === tone
                                    ? "bg-indigo-600 text-white"
                                    : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                                }`}
                              >
                                {tone}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800">
                        {latestDraft?.body || "No draft generated yet."}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        disabled={draftingId === lead.id}
                        onClick={() => handleRegenerate(lead.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                      >
                        {draftingId === lead.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        Regenerate ({activeTone})
                      </button>

                      {latestDraft && (
                        <button
                          type="button"
                          onClick={() => handleCopy(lead.id, latestDraft.body)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
                        >
                          {copiedId === lead.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy Message
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
        <span>
          Outreach drafts are tailored to each prospect&apos;s exact post and
          pain point.
        </span>
      </div>
    </div>
  );
}
