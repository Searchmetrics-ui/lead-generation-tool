import { NextResponse } from "next/server";
import { runCloudDiscoverySession } from "@/lib/cloud-browser";
import { getStore, recordDiscoveryRun } from "@/lib/store";
import type { Platform } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const campaignId = String(body.campaignId || "");
    const platforms: Platform[] =
      Array.isArray(body.platforms) && body.platforms.length > 0
        ? body.platforms
        : ["REDDIT", "X"];

    const store = getStore();
    const campaign = store.campaigns.find((c) => c.id === campaignId);
    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found." },
        { status: 404 }
      );
    }

    if (store.usage.sessionsUsed >= store.usage.sessionsLimit) {
      return NextResponse.json(
        {
          error: `Monthly cloud session limit reached (${store.usage.sessionsLimit} on ${store.usage.plan} plan). Upgrade in Billing to continue.`,
        },
        { status: 403 }
      );
    }

    const { session, leads } = await runCloudDiscoverySession({
      campaignId: campaign.id,
      analysis: campaign.analysis,
      platforms,
    });

    const recorded = recordDiscoveryRun(session, leads);
    if (!recorded.ok) {
      return NextResponse.json({ error: recorded.error }, { status: 403 });
    }

    return NextResponse.json({
      session,
      leads,
      usage: store.usage,
    });
  } catch {
    return NextResponse.json(
      { error: "Cloud discovery session failed." },
      { status: 500 }
    );
  }
}
