import { PLAN_CATALOG } from "./config";
import type {
  AppNotification,
  BusinessProfile,
  Campaign,
  CloudSession,
  InvoiceRecord,
  JobExecutionRecord,
  Lead,
  LeadStatus,
  OutreachDraft,
  OutreachTemplate,
  PlanTier,
  SavedLeadList,
  ScheduledJob,
  TeamMember,
  UsageState,
  WorkspaceUser,
} from "./types";

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeoutHours: number;
  dataRetentionDays: number;
  residentialProxyOnly: boolean;
}

interface WorkspaceStore {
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
}

const SEED_CAMPAIGN_ID = "camp-seed-01";
const SEED_BUSINESS_ID = "biz-seed-01";

function createSeedStore(): WorkspaceStore {
  const now = Date.now();
  const iso = (offsetMs = 0) => new Date(now + offsetMs).toISOString();

  const seedBusiness: BusinessProfile = {
    id: SEED_BUSINESS_ID,
    name: "MetricFlow",
    industry: "B2B SaaS Analytics",
    websiteUrl: "https://metricflow.io",
    geography: "North America & Europe",
    platforms: ["REDDIT", "X"],
    customerType: "B2B",
    createdAt: iso(-3600_000 * 6),
  };

  const seedCampaign: Campaign = {
    id: SEED_CAMPAIGN_ID,
    businessId: SEED_BUSINESS_ID,
    name: "MetricFlow Q4 PLG Discovery",
    status: "ACTIVE",
    platforms: ["REDDIT", "X"],
    analysis: {
      websiteUrl: "https://metricflow.io",
      productName: "MetricFlow",
      productSummary:
        "MetricFlow unifies product analytics, billing events, and churn signals into one real-time revenue intelligence workspace for B2B SaaS teams.",
      valueProposition:
        "Spot expansion-ready accounts and prevent silent churn before renewal.",
      industry: "B2B SaaS Analytics",
      targetAudiences: [
        "B2B SaaS Founders & Heads of Growth",
        "Customer Success & RevOps Leads",
        "Product-Led Growth (PLG) Managers",
      ],
      painPoints: [
        {
          id: "pain-seed-1",
          title: "Blind spots between product usage and Stripe billing",
          description:
            "Teams cannot tell which trial users are hitting activation milestones vs silently churning.",
          severity: "HIGH",
          keywords: [
            "product analytics stripe",
            "track trial churn",
            "plg analytics tool",
          ],
        },
        {
          id: "pain-seed-2",
          title: "Expensive & bloated enterprise analytics suites",
          description:
            "Startups are priced out of Amplitude/Mixpanel enterprise tiers and hate complex SQL setups.",
          severity: "HIGH",
          keywords: [
            "amplitude alternative",
            "mixpanel too expensive",
            "simple saas analytics",
          ],
        },
        {
          id: "pain-seed-3",
          title: "Manual weekly revenue reporting in spreadsheets",
          description:
            "Founders spend Monday mornings exporting CSVs from 4 tools to calculate NRR and cohort retention.",
          severity: "MEDIUM",
          keywords: [
            "saas cohort retention",
            "automate nrr report",
            "churn dashboard",
          ],
        },
      ],
      searchQueries: [
        "amplitude alternative",
        "track trial churn",
        "product analytics stripe",
        "simple saas analytics",
      ],
      subreddits: ["r/SaaS", "r/startups", "r/Entrepreneur"],
      xHashtags: ["#SaaS", "#PLG", "#RevOps", "#BuildInPublic"],
      analyzedBy: "phase1-simulator",
      analyzedAt: iso(-3600_000 * 5),
    },
    createdAt: iso(-3600_000 * 5),
    updatedAt: iso(-3600_000 * 2),
  };

  const seedLists: SavedLeadList[] = [
    {
      id: "list-hot-founders",
      name: "Hot SaaS Founders (90+)",
      description: "High-intent founders actively evaluating alternatives",
      createdAt: iso(-3600_000 * 4),
    },
    {
      id: "list-revops",
      name: "RevOps & Churn Signals",
      description: "Teams struggling with manual CSVs and silent churn",
      createdAt: iso(-3600_000 * 3),
    },
  ];

  const seedLeads: Lead[] = [
    {
      id: "lead-seed-1",
      campaignId: SEED_CAMPAIGN_ID,
      platform: "REDDIT",
      authorHandle: "u/jason_plg",
      authorName: "Jason Miller",
      authorBio: "Founder @ StackDesk • 12-person B2B SaaS",
      sourceTitle:
        "Best lightweight Amplitude alternative that connects directly to Stripe?",
      sourceContent:
        "We're at $28k MRR and Amplitude just quoted us way too much for basic cohort + billing correlation. We mainly need to see which trial signups actually hit our core workflow before they churn. Any recommendations?",
      sourceUrl: "https://reddit.com/r/SaaS/comments/seed-101",
      community: "r/SaaS",
      postedAt: "2h ago",
      score: 94,
      scoreBreakdown: {
        intent: 96,
        painMatch: 95,
        urgency: 90,
        authority: 92,
      },
      scoreReason:
        "Founder explicitly seeking an Amplitude alternative with Stripe correlation and trial churn visibility.",
      matchedPain: "Expensive & bloated enterprise analytics suites",
      status: "OUTREACH_READY",
      listIds: ["list-hot-founders"],
      outreachDrafts: [
        {
          id: "draft-seed-1",
          tone: "consultative",
          body: "Hey Jason — saw your post in r/SaaS about Amplitude pricing and connecting product usage to Stripe. We built MetricFlow (metricflow.io) specifically for PLG teams at your stage so you can track trial activation and churn signals without enterprise bloat. Happy to share a 2-min walkthrough if you're still comparing options.",
          approved: false,
          createdAt: iso(-3600_000 * 2),
        },
      ],
      discoveredAt: iso(-3600_000 * 2),
    },
    {
      id: "lead-seed-2",
      campaignId: SEED_CAMPAIGN_ID,
      platform: "X",
      authorHandle: "@priya_revops",
      authorName: "Priya Nair",
      authorBio: "Head of RevOps @ FlowGrid • #SaaS #RevOps",
      sourceContent:
        "Every Monday I spend 2 hours exporting Stripe + PostHog CSVs just to figure out which accounts are silently dropping usage before renewal. There has to be a cleaner way in 2026.",
      sourceUrl: "https://x.com/priya_revops/status/seed-202",
      community: "#RevOps",
      postedAt: "5h ago",
      score: 89,
      scoreBreakdown: {
        intent: 88,
        painMatch: 93,
        urgency: 85,
        authority: 90,
      },
      scoreReason:
        "RevOps leader describing exact manual CSV pain and silent churn blind spots.",
      matchedPain: "Manual weekly revenue reporting in spreadsheets",
      status: "NEW",
      listIds: ["list-revops"],
      outreachDrafts: [
        {
          id: "draft-seed-2",
          tone: "consultative",
          body: "Hi Priya, your post about Monday morning Stripe + PostHog CSV exports hit home. MetricFlow automates that exact join—surfacing accounts with dropping usage before renewal in one live view. Happy to send over a quick sandbox link if helpful!",
          approved: false,
          createdAt: iso(-3600_000 * 4),
        },
      ],
      discoveredAt: iso(-3600_000 * 4),
    },
    {
      id: "lead-seed-3",
      campaignId: SEED_CAMPAIGN_ID,
      platform: "REDDIT",
      authorHandle: "u/theo_devops",
      authorName: "Theo Brooks",
      authorBio: "CTO @ RelayKit • r/startups",
      sourceTitle: "How do you catch silent churn in self-serve B2B?",
      sourceContent:
        "Our self-serve tier has great top-of-funnel signups, but customers quietly stop logging in 3 weeks before canceling. Our billing tool doesn't talk to our app events.",
      sourceUrl: "https://reddit.com/r/startups/comments/seed-303",
      community: "r/startups",
      postedAt: "11h ago",
      score: 83,
      scoreBreakdown: {
        intent: 82,
        painMatch: 89,
        urgency: 76,
        authority: 84,
      },
      scoreReason:
        "CTO experiencing silent churn due to disconnected app events and billing.",
      matchedPain: "Blind spots between product usage and Stripe billing",
      status: "CONTACTED",
      listIds: ["list-revops"],
      outreachDrafts: [
        {
          id: "draft-seed-3",
          tone: "casual",
          body: "Hey Theo! Saw your r/startups thread on silent churn. Connecting app events directly to billing milestones is the exact gap we built MetricFlow to close—takes ~10 mins with a single webhook. Happy to share how other self-serve teams set up their early-warning alerts.",
          approved: true,
          sentAt: iso(-3600_000 * 8),
          createdAt: iso(-3600_000 * 10),
        },
      ],
      discoveredAt: iso(-3600_000 * 10),
    },
  ];

  const seedTemplates: OutreachTemplate[] = [
    {
      id: "tpl-1",
      name: "Reddit Helpful Peer Reply",
      tone: "casual",
      platform: "REDDIT",
      body: "Hey {{name}}! Saw your thread in {{community}} about {{pain}}. We ran into the exact same issue before building {{product}}—happy to share how we solved it if useful.",
      usageCount: 14,
      createdAt: iso(-3600_000 * 24),
    },
    {
      id: "tpl-2",
      name: "X Direct Value Prop DM",
      tone: "direct",
      platform: "X",
      body: "Hi {{name}} — noticed your post on {{pain}}. {{product}} solves this out of the box ({{value_prop}}). Want a quick 2-min sandbox link?",
      usageCount: 9,
      createdAt: iso(-3600_000 * 12),
    },
  ];

  const seedSession: CloudSession = {
    id: "cs-seed-01",
    campaignId: SEED_CAMPAIGN_ID,
    provider: "cloud-vm-simulator",
    region: "us-east-1",
    proxyType: "residential-isolated",
    viewport: "1440x900",
    status: "COMPLETED",
    platforms: ["REDDIT", "X"],
    pagesScanned: 31,
    signalsFound: 3,
    logs: [
      {
        timestamp: iso(-3600_000 * 5),
        step: "PROVISIONING",
        detail:
          "Provisioned isolated Cloud VM browser session (us-east-1, encrypted profile).",
      },
      {
        timestamp: iso(-3600_000 * 5 + 15000),
        step: "BROWSING_REDDIT",
        detail:
          "Scanned r/SaaS, r/startups for 'amplitude alternative' & 'track trial churn'.",
      },
      {
        timestamp: iso(-3600_000 * 5 + 32000),
        step: "BROWSING_X",
        detail: "Scanned #SaaS and #RevOps threads via private browser session.",
      },
      {
        timestamp: iso(-3600_000 * 5 + 45000),
        step: "SCORING_AND_DRAFTING",
        detail:
          "Scored 3 high-intent leads and drafted personalized outreach messages.",
      },
    ],
    startedAt: iso(-3600_000 * 5),
    completedAt: iso(-3600_000 * 5 + 45000),
  };

  const seedJob: ScheduledJob = {
    id: "job-seed-01",
    campaignId: SEED_CAMPAIGN_ID,
    name: "MetricFlow Daily Intent Sweep",
    frequency: "24h",
    platforms: ["REDDIT", "X"],
    maxLeadsPerRun: 25,
    enabled: true,
    lastRunAt: iso(-3600_000 * 5),
    nextRunAt: iso(3600_000 * 19),
    leadsFoundTotal: 3,
  };

  const seedHistory: JobExecutionRecord[] = [
    {
      id: "exec-seed-1",
      jobId: "job-seed-01",
      jobName: "MetricFlow Daily Intent Sweep",
      status: "SUCCESS",
      leadsFound: 3,
      durationSec: 45,
      ranAt: iso(-3600_000 * 5),
    },
    {
      id: "exec-seed-2",
      jobId: "job-seed-01",
      jobName: "MetricFlow Daily Intent Sweep",
      status: "SUCCESS",
      leadsFound: 4,
      durationSec: 39,
      ranAt: iso(-3600_000 * 29),
    },
  ];

  const seedNotifications: AppNotification[] = [
    {
      id: "notif-1",
      type: "LEAD",
      title: "High-Intent Lead Discovered (94/100)",
      message:
        "u/jason_plg in r/SaaS is actively looking for an Amplitude alternative.",
      read: false,
      createdAt: iso(-3600_000 * 2),
    },
    {
      id: "notif-2",
      type: "JOB",
      title: "Scheduled Sweep Completed",
      message:
        "MetricFlow Daily Intent Sweep scanned 31 pages and surfaced 3 leads.",
      read: false,
      createdAt: iso(-3600_000 * 5),
    },
    {
      id: "notif-3",
      type: "SYSTEM",
      title: "Owner Free Access Active",
      message:
        "Your workspace ID has unlimited Phase 1 & Phase 2 Owner Free Access ($0/mo).",
      read: true,
      createdAt: iso(-3600_000 * 12),
    },
  ];

  const seedTeam: TeamMember[] = [
    {
      id: "tm-1",
      name: "Alex Morgan",
      email: "alex@signalscout.ai",
      role: "OWNER",
      status: "ACTIVE",
      joinedAt: iso(-3600_000 * 48),
    },
    {
      id: "tm-2",
      name: "Maya Lin",
      email: "maya@signalscout.ai",
      role: "ADMIN",
      status: "ACTIVE",
      joinedAt: iso(-3600_000 * 24),
    },
  ];

  const seedInvoices: InvoiceRecord[] = [
    {
      id: "INV-2026-001",
      date: "Dec 01, 2026",
      amount: "$0.00",
      planName: "Free (Owner ID)",
      status: "FREE_OWNER",
    },
  ];

  return {
    user: {
      id: "user-demo-01",
      name: "Alex Morgan",
      email: "alex@signalscout.ai",
      company: "SignalScout Workspace",
      roleTitle: "Founder & Head of Growth",
      timezone: "UTC+05:30",
      signedIn: true,
      onboarded: true,
    },
    usage: {
      plan: "FREE",
      leadsUsed: 3,
      leadsLimit: 9999,
      sessionsUsed: 1,
      sessionsLimit: 999,
      campaignsUsed: 1,
      campaignsLimit: 99,
      tokensUsed: 14200,
      tokensLimit: 500000,
      isOwnerFree: true,
      ownerEmail: process.env.OWNER_EMAIL?.trim() || undefined,
    },
    businesses: [seedBusiness],
    campaigns: [seedCampaign],
    leads: seedLeads,
    savedLists: seedLists,
    templates: seedTemplates,
    sessions: [seedSession],
    jobs: [seedJob],
    jobHistory: seedHistory,
    notifications: seedNotifications,
    teamMembers: seedTeam,
    invoices: seedInvoices,
    security: {
      twoFactorEnabled: true,
      sessionTimeoutHours: 168,
      dataRetentionDays: 90,
      residentialProxyOnly: true,
    },
  };
}

const globalForStore = globalThis as unknown as {
  __signalScoutStoreV2?: WorkspaceStore;
};

export function getStore(): WorkspaceStore {
  if (!globalForStore.__signalScoutStoreV2) {
    globalForStore.__signalScoutStoreV2 = createSeedStore();
  }
  return globalForStore.__signalScoutStoreV2;
}

export function addCampaign(campaign: Campaign): { ok: boolean; error?: string } {
  const store = getStore();
  if (store.usage.campaignsUsed >= store.usage.campaignsLimit) {
    return {
      ok: false,
      error: `Campaign limit reached (${store.usage.campaignsLimit} on ${store.usage.plan} plan). Upgrade in Billing to add more.`,
    };
  }
  store.campaigns.unshift(campaign);
  store.usage.campaignsUsed += 1;
  store.usage.tokensUsed += 3200;
  return { ok: true };
}

export function recordDiscoveryRun(
  session: CloudSession,
  newLeads: Lead[]
): { ok: boolean; error?: string } {
  const store = getStore();
  if (store.usage.sessionsUsed >= store.usage.sessionsLimit) {
    return {
      ok: false,
      error: `Monthly cloud session limit reached (${store.usage.sessionsLimit} on ${store.usage.plan} plan). Upgrade your plan to run more sessions.`,
    };
  }
  const availableLeads = store.usage.leadsLimit - store.usage.leadsUsed;
  const acceptedLeads = newLeads.slice(0, Math.max(0, availableLeads));

  store.sessions.unshift(session);
  store.leads.unshift(...acceptedLeads);
  store.usage.sessionsUsed += 1;
  store.usage.leadsUsed += acceptedLeads.length;
  store.usage.tokensUsed += acceptedLeads.length * 950;

  if (acceptedLeads.length > 0) {
    store.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: "LEAD",
      title: `${acceptedLeads.length} New Leads Discovered`,
      message: `Cloud session ${session.id} finished scanning ${session.platforms.join(" & ")}.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  return { ok: true };
}

export function updateLeadStatus(leadId: string, status: LeadStatus): Lead | null {
  const store = getStore();
  const lead = store.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  lead.status = status;
  return lead;
}

export function addOutreachDraft(
  leadId: string,
  draft: OutreachDraft
): Lead | null {
  const store = getStore();
  const lead = store.leads.find((l) => l.id === leadId);
  if (!lead) return null;
  lead.outreachDrafts.unshift(draft);
  if (lead.status === "NEW") {
    lead.status = "OUTREACH_READY";
  }
  return lead;
}

export function switchPlan(plan: PlanTier): UsageState {
  const store = getStore();
  if (store.usage.isOwnerFree) {
    return store.usage;
  }
  const catalog = PLAN_CATALOG[plan];
  store.usage.plan = plan;
  store.usage.leadsLimit = catalog.leadsLimit;
  store.usage.sessionsLimit = catalog.sessionsLimit;
  store.usage.campaignsLimit = catalog.campaignsLimit;
  return store.usage;
}

export function applyOwnerFreeAccess(email: string): UsageState {
  const store = getStore();
  const envOwner = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const normalized = email.trim().toLowerCase();

  if (!store.usage.ownerEmail && !envOwner && normalized) {
    store.usage.ownerEmail = normalized;
  }

  const targetOwner = envOwner || store.usage.ownerEmail;
  const isOwner = Boolean(targetOwner && normalized === targetOwner);

  store.usage.isOwnerFree = isOwner;
  if (isOwner) {
    store.usage.plan = "FREE";
    store.usage.leadsLimit = 9999;
    store.usage.sessionsLimit = 999;
    store.usage.campaignsLimit = 99;
  } else {
    const catalog = PLAN_CATALOG[store.usage.plan];
    store.usage.leadsLimit = catalog.leadsLimit;
    store.usage.sessionsLimit = catalog.sessionsLimit;
    store.usage.campaignsLimit = catalog.campaignsLimit;
  }
  return store.usage;
}

export function toggleUserAuth(params: {
  signedIn: boolean;
  name?: string;
  email?: string;
  company?: string;
}): WorkspaceUser {
  const store = getStore();
  store.user = {
    ...store.user,
    signedIn: params.signedIn,
    name: params.name ?? store.user.name,
    email: params.email ?? store.user.email,
    company: params.company ?? store.user.company,
  };
  if (params.signedIn && params.email) {
    applyOwnerFreeAccess(params.email);
  }
  return store.user;
}
