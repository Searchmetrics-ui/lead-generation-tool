"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  MessageSquareText,
  Plus,
  RefreshCw,
  Send,
} from "lucide-react";
import type {
  Lead,
  OutreachTemplate,
  OutreachTone,
  Platform,
} from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type OutreachTab = "dashboard" | "generator" | "templates" | "queue";

interface OutreachModuleViewProps {
  leads: Lead[];
  templates: OutreachTemplate[];
  onRegenerateDraft: (leadId: string, tone: OutreachTone) => Promise<void>;
  onApproveDraft: (leadId: string, editedBody?: string) => Promise<void>;
  onCreateTemplate: (params: {
    name: string;
    tone: OutreachTone;
    platform: Platform | "ALL";
    body: string;
  }) => Promise<void>;
}

export function OutreachModuleView({
  leads,
  templates,
  onRegenerateDraft,
  onApproveDraft,
  onCreateTemplate,
}: OutreachModuleViewProps) {
  const [subTab, setSubTab] = useState<OutreachTab>("dashboard");
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id || "");
  const [tone, setTone] = useState<OutreachTone>("consultative");
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [tplName, setTplName] = useState("");
  const [tplTone, setTplTone] = useState<OutreachTone>("consultative");
  const [tplPlatform, setTplPlatform] = useState<Platform | "ALL">("ALL");
  const [tplBody, setTplBody] = useState("");

  const [editedBodies, setEditedBodies] = useState<Record<string, string>>({});

  const pendingQueue = leads.filter(
    (l) => l.outreachDrafts[0] && !l.outreachDrafts[0].approved
  );
  const approvedCount = leads.filter(
    (l) => l.outreachDrafts[0]?.approved
  ).length;
  const activeLead = leads.find((l) => l.id === selectedLeadId) || leads[0];

  const handleGenerate = async () => {
    if (!activeLead) return;
    setGenerating(true);
    try {
      await onRegenerateDraft(activeLead.id, tone);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleAddTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplBody.trim()) return;
    await onCreateTemplate({
      name: tplName.trim(),
      tone: tplTone,
      platform: tplPlatform,
      body: tplBody.trim(),
    });
    setTplName("");
    setTplBody("");
  };

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "dashboard", label: "26. Outreach Dashboard" },
          { id: "generator", label: "27. AI Message Generator" },
          { id: "templates", label: "28. Templates", count: templates.length },
          { id: "queue", label: "29. Approval Queue", count: pendingQueue.length },
        ]}
      />

      {/* 26. Outreach Dashboard */}
      {subTab === "dashboard" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Total Drafts Ready", value: leads.length },
            { label: "Pending Approval", value: pendingQueue.length },
            { label: "Approved & Contacted", value: approvedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="text-xs font-medium text-slate-500">
                {stat.label}
              </div>
              <div className="mt-1.5 text-2xl font-bold text-slate-900">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 27. AI Message Generator */}
      {subTab === "generator" && activeLead && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquareText className="h-4 w-4 text-indigo-600" />
              Claude Personalized Message Generator
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activeLead.id}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
              >
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.authorName} ({l.platform})
                  </option>
                ))}
              </select>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as OutreachTone)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
              >
                <option value="consultative">Consultative</option>
                <option value="direct">Direct</option>
                <option value="casual">Casual</option>
              </select>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {generating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Generate
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <strong className="text-slate-800">Lead Context:</strong>{" "}
            {activeLead.sourceContent}
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 text-sm leading-relaxed text-slate-900">
            {activeLead.outreachDrafts[0]?.body || "Click Generate to create a draft."}
          </div>

          {activeLead.outreachDrafts[0] && (
            <button
              type="button"
              onClick={() =>
                handleCopy(activeLead.id, activeLead.outreachDrafts[0].body)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copiedId === activeLead.id ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedId === activeLead.id ? "Copied" : "Copy Draft"}
            </button>
          )}
        </div>
      )}

      {/* 28. Message Templates */}
      {subTab === "templates" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Plus className="h-4 w-4 text-indigo-600" />
              New Reusable Template
            </h3>
            <form onSubmit={handleAddTemplate} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template Name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tplTone}
                  onChange={(e) => setTplTone(e.target.value as OutreachTone)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                >
                  <option value="consultative">Consultative</option>
                  <option value="direct">Direct</option>
                  <option value="casual">Casual</option>
                </select>
                <select
                  value={tplPlatform}
                  onChange={(e) =>
                    setTplPlatform(e.target.value as Platform | "ALL")
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
                >
                  <option value="ALL">All Platforms</option>
                  <option value="REDDIT">Reddit</option>
                  <option value="X">X</option>
                </select>
              </div>
              <textarea
                rows={4}
                required
                value={tplBody}
                onChange={(e) => setTplBody(e.target.value)}
                placeholder="Hey {{name}}, noticed your post about {{pain}}..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Save Template
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-semibold text-slate-900">
                      {tpl.name}
                    </span>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {tpl.platform} • {tpl.tone} • {tpl.usageCount} uses
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{tpl.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 29. Approval Queue */}
      {subTab === "queue" && (
        <div className="space-y-4">
          {pendingQueue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
              All outreach drafts have been reviewed and approved.
            </div>
          ) : (
            pendingQueue.map((lead) => {
              const draft = lead.outreachDrafts[0];
              const value = editedBodies[lead.id] ?? draft.body;
              return (
                <div
                  key={lead.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-slate-900">
                        {lead.authorName} ({lead.authorHandle})
                      </span>
                      <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        {lead.platform} • Score {lead.score}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApproveDraft(lead.id, value)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Approve &amp; Mark Contacted
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={value}
                    onChange={(e) =>
                      setEditedBodies((prev) => ({
                        ...prev,
                        [lead.id]: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
