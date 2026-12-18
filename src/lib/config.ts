import type { IntegrationStatus, PlanTier } from "./types";

export const PLAN_CATALOG: Record<
  PlanTier,
  {
    name: string;
    priceMonthly: number;
    tagline: string;
    leadsLimit: number;
    sessionsLimit: number;
    campaignsLimit: number;
    features: string[];
  }
> = {
  FREE: {
    name: "Starter",
    priceMonthly: 0,
    tagline: "Validate customer discovery on one product",
    leadsLimit: 50,
    sessionsLimit: 5,
    campaignsLimit: 2,
    features: [
      "50 scored leads / month",
      "5 cloud browser discovery runs",
      "Claude website & pain-point extraction",
      "Reddit & X public signal search",
    ],
  },
  PRO: {
    name: "Growth Pro",
    priceMonthly: 79,
    tagline: "Automated daily discovery & outreach at scale",
    leadsLimit: 500,
    sessionsLimit: 60,
    campaignsLimit: 10,
    features: [
      "500 scored leads / month",
      "60 isolated cloud browser sessions",
      "Scheduled 6h / daily background jobs",
      "Multi-tone Claude outreach drafting",
      "PostgreSQL workspace persistence",
    ],
  },
  SCALE: {
    name: "Scale",
    priceMonthly: 249,
    tagline: "Multi-brand agencies & high-velocity GTM teams",
    leadsLimit: 2500,
    sessionsLimit: 300,
    campaignsLimit: 50,
    features: [
      "2,500 scored leads / month",
      "300 dedicated cloud computer sessions",
      "Priority residential proxy rotation",
      "Team seats, webhooks & CRM export",
      "Custom Claude scoring rubrics",
    ],
  },
};

export function hasAnthropicKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function hasBrowserbaseKey(): boolean {
  return Boolean(process.env.BROWSERBASE_API_KEY?.trim());
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  return [
    {
      key: "ANTHROPIC_API_KEY",
      name: "Anthropic Claude",
      category: "AI",
      configured: hasAnthropicKey(),
      phase1Fallback: "Deterministic URL scraper + domain-aware heuristic agent",
      phase2Purpose: "Live Claude Sonnet product analysis, lead scoring & outreach drafting",
    },
    {
      key: "DATABASE_URL",
      name: "PostgreSQL (Prisma)",
      category: "Database",
      configured: hasDatabaseUrl(),
      phase1Fallback: "Server-memory store with seeded workspace state",
      phase2Purpose: "Persistent multi-tenant campaigns, leads, sessions & usage metering",
    },
    {
      key: "AUTH_SECRET",
      name: "Authentication",
      category: "Auth",
      configured: Boolean(process.env.AUTH_SECRET?.trim()),
      phase1Fallback: "Instant local demo workspace session",
      phase2Purpose: "Encrypted Auth.js / NextAuth sessions & OAuth login",
    },
    {
      key: "BROWSERBASE_API_KEY",
      name: "Cloud Browser Sessions",
      category: "Cloud Browser",
      configured: hasBrowserbaseKey(),
      phase1Fallback: "Simulated isolated cloud VM browser pipeline + live Reddit JSON",
      phase2Purpose: "Real remote headless browsers with residential proxies & private auth",
    },
    {
      key: "X_BEARER_TOKEN",
      name: "X / Reddit APIs",
      category: "Social",
      configured: Boolean(
        process.env.X_BEARER_TOKEN?.trim() || process.env.REDDIT_CLIENT_ID?.trim()
      ),
      phase1Fallback: "Public Reddit search + synthesized high-intent X/Reddit signals",
      phase2Purpose: "Authenticated X & Reddit API ingestion alongside cloud browsers",
    },
    {
      key: "STRIPE_SECRET_KEY",
      name: "Stripe Billing",
      category: "Billing",
      configured: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      phase1Fallback: "Interactive plan switcher & usage-limit enforcement",
      phase2Purpose: "Live Stripe Checkout, webhooks & metered subscription billing",
    },
    {
      key: "CRON_SECRET",
      name: "Vercel Cron Jobs",
      category: "Cron",
      configured: Boolean(process.env.CRON_SECRET?.trim()),
      phase1Fallback: "Manual 'Run Now' trigger & schedule manager",
      phase2Purpose: "Authenticated 6-hour automated discovery via vercel.json",
    },
  ];
}
