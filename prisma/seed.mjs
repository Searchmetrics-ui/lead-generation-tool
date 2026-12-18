import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "alex@signalscout.ai" },
    update: {},
    create: {
      email: "alex@signalscout.ai",
      name: "Alex Morgan",
      subscription: {
        create: {
          tier: "FREE",
          status: "ACTIVE",
          monthlyLeadLimit: 9999,
          monthlySessionLimit: 999,
          leadsUsedThisMonth: 3,
          sessionsUsedMonth: 1,
        },
      },
    },
  });

  const existingWorkspace = await prisma.workspace.findFirst({
    where: { ownerId: user.id },
  });

  if (existingWorkspace) {
    console.log("Neon database already seeded:", existingWorkspace.id);
    return;
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: "SignalScout Workspace",
      ownerId: user.id,
      campaigns: {
        create: {
          websiteUrl: "https://metricflow.io",
          productName: "MetricFlow",
          productSummary:
            "MetricFlow unifies product analytics, billing events, and churn signals into one real-time revenue intelligence workspace for B2B SaaS teams.",
          valueProposition:
            "Spot expansion-ready accounts and prevent silent churn before renewal.",
          targetAudiences: [
            "B2B SaaS Founders & Heads of Growth",
            "Customer Success & RevOps Leads",
            "Product-Led Growth (PLG) Managers",
          ],
          searchQueries: [
            "amplitude alternative",
            "track trial churn",
            "product analytics stripe",
          ],
          painPoints: {
            create: [
              {
                title: "Blind spots between product usage and Stripe billing",
                description:
                  "Teams cannot tell which trial users are hitting activation milestones vs silently churning.",
                severity: "HIGH",
                keywords: ["product analytics stripe", "track trial churn"],
              },
              {
                title: "Expensive & bloated enterprise analytics suites",
                description:
                  "Startups are priced out of Amplitude/Mixpanel enterprise tiers.",
                severity: "HIGH",
                keywords: ["amplitude alternative", "simple saas analytics"],
              },
            ],
          },
          cloudSessions: {
            create: {
              provider: "cloud-vm-simulator",
              region: "us-east-1",
              status: "COMPLETED",
              platforms: ["REDDIT", "X"],
              pagesScanned: 31,
              signalsFound: 3,
              completedAt: new Date(),
            },
          },
          leads: {
            create: [
              {
                platform: "REDDIT",
                authorHandle: "u/jason_plg",
                authorName: "Jason Miller",
                sourceTitle:
                  "Best lightweight Amplitude alternative that connects directly to Stripe?",
                sourceContent:
                  "We're at $28k MRR and Amplitude just quoted us way too much for basic cohort + billing correlation.",
                sourceUrl: "https://reddit.com/r/SaaS/comments/seed-101",
                subredditOrTag: "r/SaaS",
                score: 94,
                intentScore: 96,
                painMatchScore: 95,
                urgencyScore: 90,
                scoreReason:
                  "Founder explicitly seeking an Amplitude alternative with Stripe correlation.",
                matchedPain: "Expensive & bloated enterprise analytics suites",
                status: "OUTREACH_READY",
                outreachDrafts: {
                  create: {
                    tone: "consultative",
                    body: "Hey Jason — saw your post in r/SaaS about Amplitude pricing and connecting product usage to Stripe. Happy to share a 2-min walkthrough of MetricFlow.",
                  },
                },
              },
            ],
          },
          scheduledJobs: {
            create: {
              name: "MetricFlow Daily Intent Sweep",
              frequency: "DAILY",
              platforms: ["REDDIT", "X"],
              enabled: true,
              lastRunAt: new Date(),
            },
          },
        },
      },
    },
  });

  console.log("Seeded Neon workspace:", workspace.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
