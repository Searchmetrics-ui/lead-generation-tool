import { NextResponse } from "next/server";
import { runCloudDiscoverySession } from "@/lib/cloud-browser";
import { getStore, recordDiscoveryRun } from "@/lib/store";
import type { Platform, ScheduledJob } from "@/lib/types";

function computeNextRun(frequency: "6h" | "24h" | "7d"): string {
  const hours = frequency === "6h" ? 6 : frequency === "24h" ? 24 : 168;
  return new Date(Date.now() + hours * 3600_000).toISOString();
}

export async function GET() {
  const store = getStore();
  return NextResponse.json({ jobs: store.jobs });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const store = getStore();

    if (body.action === "create") {
      const campaignId = String(body.campaignId || "");
      const campaign = store.campaigns.find((c) => c.id === campaignId);
      if (!campaign) {
        return NextResponse.json(
          { error: "Campaign not found." },
          { status: 404 }
        );
      }

      const frequency = (body.frequency as "6h" | "24h" | "7d") || "24h";
      const platforms: Platform[] =
        Array.isArray(body.platforms) && body.platforms.length > 0
          ? body.platforms
          : ["REDDIT", "X"];

      const job: ScheduledJob = {
        id: `job-${Date.now()}`,
        campaignId,
        name:
          String(body.name || "").trim() ||
          `${campaign.analysis.productName} Intent Sweep`,
        frequency,
        platforms,
        maxLeadsPerRun: Number(body.maxLeadsPerRun) || 25,
        enabled: true,
        lastRunAt: null,
        nextRunAt: computeNextRun(frequency),
        leadsFoundTotal: 0,
      };
      store.jobs.unshift(job);
      return NextResponse.json({ job, jobs: store.jobs });
    }

    if (body.action === "toggle") {
      const job = store.jobs.find((j) => j.id === body.jobId);
      if (!job) {
        return NextResponse.json({ error: "Job not found." }, { status: 404 });
      }
      job.enabled = !job.enabled;
      return NextResponse.json({ job, jobs: store.jobs });
    }

    if (body.action === "run_now") {
      const job = store.jobs.find((j) => j.id === body.jobId);
      if (!job) {
        return NextResponse.json({ error: "Job not found." }, { status: 404 });
      }
      const campaign = store.campaigns.find((c) => c.id === job.campaignId);
      if (!campaign) {
        return NextResponse.json(
          { error: "Campaign not found." },
          { status: 404 }
        );
      }

      const { session, leads } = await runCloudDiscoverySession({
        campaignId: campaign.id,
        analysis: campaign.analysis,
        platforms: job.platforms,
      });

      const recorded = recordDiscoveryRun(session, leads);
      if (!recorded.ok) {
        return NextResponse.json({ error: recorded.error }, { status: 403 });
      }

      job.lastRunAt = new Date().toISOString();
      job.nextRunAt = computeNextRun(job.frequency);
      job.leadsFoundTotal += leads.length;

      store.jobHistory.unshift({
        id: `exec-${Date.now()}`,
        jobId: job.id,
        jobName: job.name,
        status: "SUCCESS",
        leadsFound: leads.length,
        durationSec: 28,
        ranAt: new Date().toISOString(),
      });

      return NextResponse.json({
        job,
        jobs: store.jobs,
        jobHistory: store.jobHistory,
        session,
        leads,
        usage: store.usage,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process scheduled job request." },
      { status: 500 }
    );
  }
}
