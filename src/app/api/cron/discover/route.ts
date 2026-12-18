import { NextResponse } from "next/server";
import { runCloudDiscoverySession } from "@/lib/cloud-browser";
import { getStore, recordDiscoveryRun } from "@/lib/store";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const store = getStore();
  const activeJobs = store.jobs.filter((j) => j.enabled);
  let totalLeadsFound = 0;

  for (const job of activeJobs) {
    const campaign = store.campaigns.find((c) => c.id === job.campaignId);
    if (!campaign) continue;

    const { session, leads } = await runCloudDiscoverySession({
      campaignId: campaign.id,
      analysis: campaign.analysis,
      platforms: job.platforms,
    });

    const recorded = recordDiscoveryRun(session, leads);
    if (!recorded.ok) break;

    job.lastRunAt = new Date().toISOString();
    job.leadsFoundTotal += leads.length;
    totalLeadsFound += leads.length;
  }

  return NextResponse.json({
    ok: true,
    jobsExecuted: activeJobs.length,
    totalLeadsFound,
    ranAt: new Date().toISOString(),
  });
}
