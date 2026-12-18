"use client";

import { useState } from "react";
import {
  Bookmark,
  ExternalLink,
  FolderPlus,
  Search,
} from "lucide-react";
import type { Lead, LeadStatus, SavedLeadList } from "@/lib/types";
import { ModuleTabs } from "../ModuleTabs";

type LeadsTab = "all" | "details" | "scoring" | "pipeline" | "lists";

interface LeadsModuleViewProps {
  leads: Lead[];
  savedLists: SavedLeadList[];
  onUpdateStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  onCreateList: (name: string, description: string) => Promise<void>;
  onToggleLeadList: (leadId: string, listId: string) => Promise<void>;
}

const PIPELINE_COLS: { status: LeadStatus; label: string }[] = [
  { status: "NEW", label: "New" },
  { status: "REVIEWED", label: "Reviewed" },
  { status: "OUTREACH_READY", label: "Outreach Ready" },
  { status: "CONTACTED", label: "Contacted" },
  { status: "CONVERTED", label: "Converted" },
];

export function LeadsModuleView({
  leads,
  savedLists,
  onUpdateStatus,
  onCreateList,
  onToggleLeadList,
}: LeadsModuleViewProps) {
  const [subTab, setSubTab] = useState<LeadsTab>("all");
  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    leads[0]?.id || ""
  );
  const [search, setSearch] = useState("");
  const [listName, setListName] = useState("");
  const [listDesc, setListDesc] = useState("");

  const filtered = leads.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${l.authorName} ${l.authorHandle} ${l.sourceContent} ${l.matchedPain}`
      .toLowerCase()
      .includes(q);
  });

  const selectedLead =
    leads.find((l) => l.id === selectedLeadId) || leads[0] || null;

  const handleAddList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listName.trim()) return;
    await onCreateList(listName.trim(), listDesc.trim());
    setListName("");
    setListDesc("");
  };

  return (
    <div className="space-y-5">
      <ModuleTabs
        active={subTab}
        onChange={setSubTab}
        tabs={[
          { id: "all", label: "21. All Leads", count: leads.length },
          { id: "details", label: "22. Lead Details" },
          { id: "scoring", label: "23. Lead Scoring" },
          { id: "pipeline", label: "24. Lead Pipeline" },
          { id: "lists", label: "25. Saved Lists", count: savedLists.length },
        ]}
      />

      {/* 21. All Leads */}
      {subTab === "all" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads by name, handle, or pain point..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <span className="text-xs text-slate-500">
              Showing {filtered.length} of {leads.length} leads
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Prospect</th>
                  <th className="px-4 py-3 font-semibold">Platform</th>
                  <th className="px-4 py-3 font-semibold">Matched Pain</th>
                  <th className="px-4 py-3 font-semibold">Score</th>
                  <th className="px-4 py-3 font-semibold">Stage</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {lead.authorName}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {lead.authorHandle}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          lead.platform === "REDDIT"
                            ? "bg-orange-50 text-orange-700"
                            : "bg-sky-50 text-sky-700"
                        }`}
                      >
                        {lead.platform} • {lead.community}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                      {lead.matchedPain}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700">
                      {lead.score}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value as LeadStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800"
                      >
                        {PIPELINE_COLS.map((c) => (
                          <option key={c.status} value={c.status}>
                            {c.label}
                          </option>
                        ))}
                        <option value="ARCHIVED">Archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLeadId(lead.id);
                          setSubTab("details");
                        }}
                        className="font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 22. Lead Details */}
      {subTab === "details" && selectedLead && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedLead.authorName}
                </h2>
                <span className="font-mono text-xs text-slate-500">
                  {selectedLead.authorHandle}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {selectedLead.authorBio} • {selectedLead.community} •{" "}
                {selectedLead.postedAt}
              </p>
            </div>
            <a
              href={selectedLead.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Open Source Post
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {selectedLead.sourceTitle && (
            <h3 className="text-sm font-semibold text-slate-900">
              {selectedLead.sourceTitle}
            </h3>
          )}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
            &ldquo;{selectedLead.sourceContent}&rdquo;
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-900">
                Evidence &amp; Qualification Reason
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                {selectedLead.scoreReason}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-900">
                Assign to Saved Lists
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {savedLists.map((list) => {
                  const active = selectedLead.listIds.includes(list.id);
                  return (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => onToggleLeadList(selectedLead.id, list.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        active
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      <Bookmark className="h-3 w-3" />
                      {list.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 23. Lead Scoring */}
      {subTab === "scoring" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {lead.authorName} ({lead.authorHandle})
                  </div>
                  <div className="text-xs text-slate-500">{lead.matchedPain}</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-base font-bold text-emerald-700">
                  {lead.score}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    ["Intent (35%)", lead.scoreBreakdown.intent],
                    ["Pain (30%)", lead.scoreBreakdown.painMatch],
                    ["Urgency (20%)", lead.scoreBreakdown.urgency],
                    ["Auth (15%)", lead.scoreBreakdown.authority],
                  ] as const
                ).map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2"
                  >
                    <div className="text-[10px] text-slate-500">{label}</div>
                    <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
                      {val}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600">{lead.scoreReason}</p>
            </div>
          ))}
        </div>
      )}

      {/* 24. Lead Pipeline (Kanban) */}
      {subTab === "pipeline" && (
        <div className="grid grid-cols-1 gap-4 overflow-x-auto md:grid-cols-5">
          {PIPELINE_COLS.map((col) => {
            const colLeads = leads.filter((l) => l.status === col.status);
            return (
              <div
                key={col.status}
                className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-slate-800">
                    {col.label}
                  </span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                    {colLeads.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          {lead.authorName}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-emerald-700">
                          {lead.score}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                        {lead.matchedPain}
                      </p>
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateStatus(lead.id, e.target.value as LeadStatus)
                        }
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] text-slate-700"
                      >
                        {PIPELINE_COLS.map((opt) => (
                          <option key={opt.status} value={opt.status}>
                            Move to {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 25. Saved Lead Lists */}
      {subTab === "lists" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FolderPlus className="h-4 w-4 text-indigo-600" />
              Create Lead Segment
            </h3>
            <form onSubmit={handleAddList} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                placeholder="List Name (e.g. High-Intent Founders)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none"
              />
              <input
                type="text"
                value={listDesc}
                onChange={(e) => setListDesc(e.target.value)}
                placeholder="Short description..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Create List
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {savedLists.map((list) => {
              const members = leads.filter((l) => l.listIds.includes(list.id));
              return (
                <div
                  key={list.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">
                        {list.name}
                      </h4>
                      <p className="text-xs text-slate-500">{list.description}</p>
                    </div>
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
                      {members.length} leads
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
