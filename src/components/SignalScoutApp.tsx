"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Building2,
  Clock,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Monitor,
  Plus,
  Search,
  Send,
  Settings,
  Shield,
  Target,
  Users,
  X,
} from "lucide-react";
import type { PLAN_CATALOG } from "@/lib/config";
import type { SecuritySettings } from "@/lib/store";
import type {
  AppNotification,
  BusinessProfile,
  Campaign,
  CloudSession,
  IntegrationStatus,
  InvoiceRecord,
  JobExecutionRecord,
  Lead,
  LeadStatus,
  OutreachTemplate,
  OutreachTone,
  Platform,
  SavedLeadList,
  ScheduledJob,
  TeamMember,
  UsageState,
  WorkspaceUser,
} from "@/lib/types";
import { ProspectPilotLogo } from "./ProspectPilotLogo";
import { OverviewDashboardView } from "./modules/OverviewDashboardView";
import { IntelligenceModuleView } from "./modules/IntelligenceModuleView";
import { CampaignsModuleView } from "./modules/CampaignsModuleView";
import { LeadsModuleView } from "./modules/LeadsModuleView";
import { OutreachModuleView } from "./modules/OutreachModuleView";
import { CloudBrowserModuleView } from "./modules/CloudBrowserModuleView";
import { AutomationModuleView } from "./modules/AutomationModuleView";
import {
  AnalyticsModuleView,
  NotificationsModuleView,
} from "./modules/AnalyticsAndNotificationsView";
import {
  AdminModuleView,
  BillingModuleView,
  SettingsModuleView,
} from "./modules/BillingSettingsAdminView";

type ModuleId =
  | "overview"
  | "intelligence"
  | "campaigns"
  | "leads"
  | "outreach"
  | "cloud"
  | "automation"
  | "analytics"
  | "notifications"
  | "billing"
  | "settings"
  | "admin";

const MODULE_LABELS: Record<ModuleId, string> = {
  overview: "Dashboard",
  intelligence: "Business intelligence",
  campaigns: "Campaigns",
  leads: "Leads and CRM",
  outreach: "Outreach studio",
  cloud: "Cloud browser",
  automation: "Automation",
  analytics: "Analytics",
  notifications: "Notifications",
  billing: "Billing",
  settings: "Settings",
  admin: "Super admin",
};

interface SignalScoutAppProps {
  initialData: {
    user: WorkspaceUser;
    usage: UsageState;
    businesses: BusinessProfile[];
    campaigns: Campaign[];
    leads: Lead[];
    savedLists: SavedLeadList[];
    templates: OutreachTemplate[];
    sessions: CloudSession[];
    jobs: ScheduledJob[];
    jobHistory: JobExecutionRecord[];
    notifications: AppNotification[];
    teamMembers: TeamMember[];
    invoices: InvoiceRecord[];
    security: SecuritySettings;
    integrations: IntegrationStatus[];
    plans: typeof PLAN_CATALOG;
  };
}

export function SignalScoutApp({ initialData }: SignalScoutAppProps) {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [user, setUser] = useState<WorkspaceUser>(initialData.user);
  const [usage, setUsage] = useState<UsageState>(initialData.usage);
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(
    initialData.businesses
  );
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialData.campaigns);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(
    initialData.campaigns[0]?.id || ""
  );
  const [leads, setLeads] = useState<Lead[]>(initialData.leads);
  const [savedLists, setSavedLists] = useState<SavedLeadList[]>(
    initialData.savedLists
  );
  const [templates, setTemplates] = useState<OutreachTemplate[]>(
    initialData.templates
  );
  const [sessions, setSessions] = useState<CloudSession[]>(
    initialData.sessions
  );
  const [jobs, setJobs] = useState<ScheduledJob[]>(initialData.jobs);
  const [jobHistory, setJobHistory] = useState<JobExecutionRecord[]>(
    initialData.jobHistory
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    initialData.notifications
  );
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(
    initialData.teamMembers
  );
  const [security, setSecurity] = useState<SecuritySettings>(
    initialData.security
  );
  const [globalSearch, setGlobalSearch] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const activeCampaign =
    campaigns.find((c) => c.id === activeCampaignId) || campaigns[0] || null;
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const pendingDrafts = leads.filter(
    (l) => l.outreachDrafts[0] && !l.outreachDrafts[0].approved
  ).length;

  const initials =
    user.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "PP";

  const postWorkspace = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.json();
  };

  const handleAnalyzeUrl = async (websiteUrl: string) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Failed to analyze website.");
        return;
      }
      setCampaigns((prev) => [data.campaign, ...prev]);
      setActiveCampaignId(data.campaign.id);
      if (data.usage) setUsage(data.usage);
      showToast(
        "success",
        `Analysed ${data.campaign.analysis.productName} with Claude.`
      );
      setActiveModule("intelligence");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLaunchDiscovery = async (
    campaignId: string,
    platforms: Platform[]
  ) => {
    setIsDiscovering(true);
    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId, platforms }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Discovery failed.");
        return;
      }
      setSessions((prev) => [data.session, ...prev]);
      setLeads((prev) => [...data.leads, ...prev]);
      if (data.usage) setUsage(data.usage);
      showToast(
        "success",
        `Discovered and scored ${data.leads.length} new leads.`
      );
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: LeadStatus) => {
    const res = await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok && data.lead) {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
    }
  };

  const handleRegenerateDraft = async (leadId: string, tone: OutreachTone) => {
    const res = await fetch(`/api/leads/${leadId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone }),
    });
    const data = await res.json();
    if (res.ok && data.lead) {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
      showToast("success", `Generated ${tone} outreach draft.`);
    }
  };

  const handleCreateJob = async (params: {
    campaignId: string;
    name: string;
    frequency: "6h" | "24h" | "7d";
    platforms: Platform[];
    maxLeadsPerRun?: number;
  }) => {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", ...params }),
    });
    const data = await res.json();
    if (res.ok && data.jobs) {
      setJobs(data.jobs);
      showToast("success", "Scheduled job created.");
    }
  };

  const handleToggleJob = async (jobId: string) => {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", jobId }),
    });
    const data = await res.json();
    if (res.ok && data.jobs) setJobs(data.jobs);
  };

  const handleRunJobNow = async (jobId: string) => {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run_now", jobId }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Job execution failed.");
      return;
    }
    if (data.jobs) setJobs(data.jobs);
    if (data.jobHistory) setJobHistory(data.jobHistory);
    if (data.session) setSessions((prev) => [data.session, ...prev]);
    if (data.leads) setLeads((prev) => [...data.leads, ...prev]);
    if (data.usage) setUsage(data.usage);
    showToast("success", `Job finished: ${data.leads?.length || 0} leads found.`);
  };

  const handleSignOut = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  };

  const navGroups: {
    group: string;
    items: {
      id: ModuleId;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }[];
  }[] = [
    {
      group: "Overview",
      items: [{ id: "overview", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      group: "Discover",
      items: [
        { id: "intelligence", label: "Business intelligence", icon: Building2 },
        {
          id: "campaigns",
          label: "Campaigns",
          icon: Target,
          badge: campaigns.length,
        },
        { id: "cloud", label: "Cloud browser", icon: Monitor },
        { id: "automation", label: "Automation", icon: Clock },
      ],
    },
    {
      group: "Engage",
      items: [
        { id: "leads", label: "Leads and CRM", icon: Users, badge: leads.length },
        {
          id: "outreach",
          label: "Outreach studio",
          icon: Send,
          badge: pendingDrafts || undefined,
        },
      ],
    },
    {
      group: "Insights",
      items: [
        { id: "analytics", label: "Analytics", icon: BarChart3 },
        {
          id: "notifications",
          label: "Notifications",
          icon: Bell,
          badge: unreadNotifs || undefined,
        },
      ],
    },
    {
      group: "Account",
      items: [
        { id: "billing", label: "Billing", icon: CreditCard },
        { id: "settings", label: "Settings", icon: Settings },
        ...(usage.isOwnerFree
          ? [{ id: "admin" as ModuleId, label: "Super admin", icon: Shield }]
          : []),
      ],
    },
  ];

  const usagePct = Math.min(
    100,
    Math.round((usage.leadsUsed / Math.max(1, usage.leadsLimit)) * 100)
  );

  return (
    <div className="flex min-h-screen flex-wrap bg-[#F5F8FF] text-[#0F1B3D]">
      {/* 248px White Sidebar */}
      <aside className="flex w-full flex-[1_1_248px] flex-col border-b border-[#E3E9F7] bg-white lg:max-w-[248px] lg:border-b-0 lg:border-r">
        <nav
          aria-label="Main"
          className="flex min-h-full w-full flex-col gap-[22px] px-[14px] py-[22px]"
        >
          <button
            type="button"
            onClick={() => setActiveModule("overview")}
            className="w-fit px-2 text-left"
          >
            <ProspectPilotLogo size={34} />
          </button>

          <div className="flex flex-col gap-[18px]">
            {navGroups.map((grp) => (
              <div key={grp.group} className="flex flex-col gap-0.5">
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7591]">
                  {grp.group}
                </p>
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveModule(item.id)}
                      className={`flex min-h-[40px] items-center gap-[11px] rounded-[10px] px-3 text-left text-[14px] font-semibold transition ${
                        active
                          ? "bg-[#1D4ED8] text-white"
                          : "text-[#3B4763] hover:bg-[#F1F5FF] hover:text-[#1D4ED8]"
                      }`}
                      style={
                        active
                          ? { boxShadow: "0 6px 16px rgba(29, 78, 216, 0.25)" }
                          : undefined
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="min-w-[22px] rounded-full bg-[#FEF6C7] px-[7px] py-[2px] text-center text-[11px] font-bold text-[#854D0E]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Yellow Plan Card at Bottom */}
          <div className="mt-auto flex flex-col gap-2.5 rounded-[16px] border border-[#F8E58C] bg-[#FEF9DB] p-4">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-bold text-[#0F1B3D]">
                {usage.isOwnerFree
                  ? "Free (Owner ID)"
                  : `${initialData.plans[usage.plan].name} plan`}
              </span>
              <span className="text-[12px] font-semibold text-[#854D0E]">
                {usage.isOwnerFree ? "$0/mo" : `${usagePct}% used`}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#1D4ED8]"
                style={{ width: `${usage.isOwnerFree ? 100 : usagePct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("billing")}
              className="text-left text-[13px] font-bold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              {usage.isOwnerFree ? "View usage & credits →" : "Upgrade plan →"}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        {/* 72px Topbar */}
        <header className="flex min-h-[72px] w-full flex-wrap items-center justify-between gap-4 border-b border-[#E3E9F7] bg-white px-9 py-3">
          <p className="text-[14px] font-semibold text-[#55607A]">
            Workspace /{" "}
            <span className="text-[#0F1B3D]">{MODULE_LABELS[activeModule]}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex min-h-[44px] w-[300px] max-w-full items-center gap-2.5 rounded-[12px] border border-[#E3E9F7] bg-[#F5F8FF] px-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#6B7591]" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && globalSearch.trim()) {
                    setActiveModule("leads");
                  }
                }}
                placeholder="Search leads, campaigns, businesses"
                className="min-w-0 flex-1 border-none bg-transparent text-[14px] text-[#0F1B3D] outline-none placeholder:text-[#6B7591]"
              />
              <span className="rounded-[6px] border border-[#E3E9F7] bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#6B7591]">
                ⌘K
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveModule("notifications")}
              aria-label="Notifications"
              className="relative flex h-[44px] w-[44px] items-center justify-center rounded-[12px] border border-[#E3E9F7] bg-white text-[#3B4763] hover:border-[#1D4ED8]"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadNotifs > 0 && (
                <span className="absolute right-[10px] top-[9px] h-[9px] w-[9px] rounded-full border-2 border-white bg-[#FACC15]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveModule("campaigns")}
              className="pp-btn"
            >
              <Plus className="h-4 w-4" />
              New campaign
            </button>

            <div className="flex items-center gap-2.5 rounded-[12px] py-1 pl-1 pr-2">
              <span className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[13px] font-bold text-[#0F1B3D]">
                {initials}
              </span>
              <div className="hidden flex-col leading-tight sm:flex">
                <span className="text-[13px] font-bold text-[#0F1B3D]">
                  {user.name}
                </span>
                <span className="text-[12px] text-[#55607A]">
                  {activeCampaign?.analysis.productName || user.company}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="ml-1 rounded-lg p-1.5 text-[#55607A] hover:bg-[#F5F8FF] hover:text-[#1D4ED8]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {toast && (
          <div className="px-9 pt-4">
            <div
              className={`flex items-center justify-between rounded-[12px] border px-4 py-2.5 text-xs font-semibold ${
                toast.type === "success"
                  ? "border-[#A7F3D0] bg-[#E7F7EE] text-[#15803D]"
                  : "border-[#F8B4B4] bg-[#FDECEC] text-[#B91C1C]"
              }`}
            >
              <span>{toast.text}</span>
              <button type="button" onClick={() => setToast(null)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-9 pb-14 pt-7">
          <div className="mx-auto max-w-[1200px]">
            {activeModule === "overview" && (
              <OverviewDashboardView
                userName={user.name}
                activeCampaign={activeCampaign}
                campaigns={campaigns}
                leads={leads}
                sessions={sessions}
                jobs={jobs}
                onAnalyzeUrl={handleAnalyzeUrl}
                isAnalyzing={isAnalyzing}
                onNavigate={(mod) => {
                  if (mod === "onboarding") {
                    router.push("/onboarding");
                  } else {
                    setActiveModule(mod as ModuleId);
                  }
                }}
              />
            )}
            {activeModule === "intelligence" && (
              <IntelligenceModuleView
                businesses={businesses}
                activeCampaign={activeCampaign}
                onAddBusiness={async (biz) => {
                  const data = await postWorkspace({
                    action: "add_business",
                    ...biz,
                  });
                  if (data.businesses) {
                    setBusinesses(data.businesses);
                    showToast("success", `Added business ${biz.name}.`);
                  }
                }}
                onAnalyzeUrl={handleAnalyzeUrl}
                isAnalyzing={isAnalyzing}
              />
            )}
            {activeModule === "campaigns" && (
              <CampaignsModuleView
                campaigns={campaigns}
                activeCampaign={activeCampaign}
                onSelectCampaign={setActiveCampaignId}
                sessions={sessions}
                leads={leads}
                onAnalyzeUrl={handleAnalyzeUrl}
                onLaunchDiscovery={handleLaunchDiscovery}
                isAnalyzing={isAnalyzing}
                isDiscovering={isDiscovering}
              />
            )}
            {activeModule === "leads" && (
              <LeadsModuleView
                leads={leads}
                savedLists={savedLists}
                onUpdateStatus={handleUpdateLeadStatus}
                onCreateList={async (name, description) => {
                  const data = await postWorkspace({
                    action: "create_list",
                    name,
                    description,
                  });
                  if (data.savedLists) setSavedLists(data.savedLists);
                }}
                onToggleLeadList={async (leadId, listId) => {
                  const data = await postWorkspace({
                    action: "toggle_lead_list",
                    leadId,
                    listId,
                  });
                  if (data.leads) setLeads(data.leads);
                }}
              />
            )}
            {activeModule === "outreach" && (
              <OutreachModuleView
                leads={leads}
                templates={templates}
                onRegenerateDraft={handleRegenerateDraft}
                onApproveDraft={async (leadId, editedBody) => {
                  const data = await postWorkspace({
                    action: "approve_draft",
                    leadId,
                    editedBody,
                  });
                  if (data.leads) {
                    setLeads(data.leads);
                    showToast("success", "Outreach approved and marked contacted.");
                  }
                }}
                onCreateTemplate={async (tpl) => {
                  const data = await postWorkspace({
                    action: "create_template",
                    ...tpl,
                  });
                  if (data.templates) {
                    setTemplates(data.templates);
                    showToast("success", "Template saved.");
                  }
                }}
              />
            )}
            {activeModule === "cloud" && (
              <CloudBrowserModuleView sessions={sessions} />
            )}
            {activeModule === "automation" && (
              <AutomationModuleView
                campaigns={campaigns}
                jobs={jobs}
                jobHistory={jobHistory}
                onCreateJob={handleCreateJob}
                onToggleJob={handleToggleJob}
                onRunJobNow={handleRunJobNow}
              />
            )}
            {activeModule === "analytics" && (
              <AnalyticsModuleView leads={leads} />
            )}
            {activeModule === "notifications" && (
              <NotificationsModuleView
                notifications={notifications}
                onMarkAllRead={async () => {
                  const data = await postWorkspace({
                    action: "mark_notifications_read",
                  });
                  if (data.notifications) setNotifications(data.notifications);
                }}
              />
            )}
            {activeModule === "billing" && (
              <BillingModuleView
                usage={usage}
                plans={initialData.plans}
                invoices={initialData.invoices}
                onSwitchPlan={async (plan) => {
                  const data = await postWorkspace({
                    action: "switch_plan",
                    plan,
                  });
                  if (data.usage) setUsage(data.usage);
                }}
              />
            )}
            {activeModule === "settings" && (
              <SettingsModuleView
                user={user}
                teamMembers={teamMembers}
                integrations={initialData.integrations}
                security={security}
                onUpdateProfile={async (profile) => {
                  const data = await postWorkspace({
                    action: "update_profile",
                    ...profile,
                  });
                  if (data.user) {
                    setUser(data.user);
                    showToast("success", "Profile updated.");
                  }
                }}
                onInviteMember={async (name, email, role) => {
                  const data = await postWorkspace({
                    action: "invite_member",
                    name,
                    email,
                    role,
                  });
                  if (data.teamMembers) {
                    setTeamMembers(data.teamMembers);
                    showToast("success", `Invited ${email}.`);
                  }
                }}
                onUpdateSecurity={async (sec) => {
                  const data = await postWorkspace({
                    action: "update_security",
                    security: sec,
                  });
                  if (data.security) {
                    setSecurity(data.security);
                    showToast("success", "Security settings updated.");
                  }
                }}
              />
            )}
            {activeModule === "admin" && (
              <AdminModuleView
                usage={usage}
                user={user}
                sessionsCount={sessions.length}
                leadsCount={leads.length}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
