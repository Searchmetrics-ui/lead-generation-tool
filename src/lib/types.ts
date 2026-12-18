export type Platform = "REDDIT" | "X";

export type LeadStatus =
  | "NEW"
  | "REVIEWED"
  | "OUTREACH_READY"
  | "CONTACTED"
  | "CONVERTED"
  | "ARCHIVED";

export type OutreachTone = "consultative" | "direct" | "casual";

export type PlanTier = "FREE" | "PRO" | "SCALE";

export interface PainPoint {
  id: string;
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  keywords: string[];
}

export interface ProductAnalysis {
  websiteUrl: string;
  productName: string;
  productSummary: string;
  valueProposition: string;
  industry: string;
  targetAudiences: string[];
  painPoints: PainPoint[];
  searchQueries: string[];
  subreddits: string[];
  xHashtags: string[];
  analyzedBy: "claude-live" | "phase1-simulator";
  analyzedAt: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  industry: string;
  websiteUrl: string;
  geography: string;
  platforms: Platform[];
  customerType: "B2B" | "B2C" | "Both";
  createdAt: string;
}

export interface OutreachDraft {
  id: string;
  tone: OutreachTone;
  body: string;
  approved?: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface OutreachTemplate {
  id: string;
  name: string;
  tone: OutreachTone;
  platform: Platform | "ALL";
  body: string;
  usageCount: number;
  createdAt: string;
}

export interface Lead {
  id: string;
  campaignId: string;
  platform: Platform;
  authorHandle: string;
  authorName: string;
  authorBio: string;
  sourceTitle?: string;
  sourceContent: string;
  sourceUrl: string;
  community: string;
  postedAt: string;
  score: number;
  scoreBreakdown: {
    intent: number;
    painMatch: number;
    urgency: number;
    authority: number;
  };
  scoreReason: string;
  matchedPain: string;
  status: LeadStatus;
  listIds: string[];
  outreachDrafts: OutreachDraft[];
  discoveredAt: string;
}

export interface SavedLeadList {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface CloudSessionLog {
  timestamp: string;
  step: string;
  detail: string;
}

export interface CloudSession {
  id: string;
  campaignId: string;
  provider: "browserbase" | "cloud-vm-simulator";
  region: string;
  proxyType: string;
  viewport: string;
  status: "PROVISIONING" | "BROWSING" | "EXTRACTING" | "COMPLETED" | "FAILED";
  platforms: Platform[];
  pagesScanned: number;
  signalsFound: number;
  logs: CloudSessionLog[];
  startedAt: string;
  completedAt?: string;
}

export interface ScheduledJob {
  id: string;
  campaignId: string;
  name: string;
  frequency: "6h" | "24h" | "7d";
  platforms: Platform[];
  maxLeadsPerRun: number;
  enabled: boolean;
  lastRunAt: string | null;
  nextRunAt: string;
  leadsFoundTotal: number;
}

export interface JobExecutionRecord {
  id: string;
  jobId: string;
  jobName: string;
  status: "SUCCESS" | "FAILED" | "RETRYING";
  leadsFound: number;
  durationSec: number;
  errorMessage?: string;
  ranAt: string;
}

export interface AppNotification {
  id: string;
  type: "LEAD" | "JOB" | "USAGE" | "SYSTEM";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  status: "ACTIVE" | "INVITED";
  joinedAt: string;
}

export interface InvoiceRecord {
  id: string;
  date: string;
  amount: string;
  planName: string;
  status: "PAID" | "FREE_OWNER";
}

export interface Campaign {
  id: string;
  businessId?: string;
  name?: string;
  status?: "ACTIVE" | "PAUSED" | "COMPLETED";
  platforms?: Platform[];
  analysis: ProductAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface UsageState {
  plan: PlanTier;
  leadsUsed: number;
  leadsLimit: number;
  sessionsUsed: number;
  sessionsLimit: number;
  campaignsUsed: number;
  campaignsLimit: number;
  tokensUsed: number;
  tokensLimit: number;
  isOwnerFree?: boolean;
  ownerEmail?: string;
}

export interface IntegrationStatus {
  key: string;
  name: string;
  category:
    | "AI"
    | "Database"
    | "Auth"
    | "Cloud Browser"
    | "Social"
    | "Billing"
    | "Cron";
  configured: boolean;
  phase1Fallback: string;
  phase2Purpose: string;
}

export interface WorkspaceUser {
  id: string;
  name: string;
  email: string;
  company: string;
  roleTitle?: string;
  timezone?: string;
  signedIn: boolean;
  onboarded?: boolean;
}
