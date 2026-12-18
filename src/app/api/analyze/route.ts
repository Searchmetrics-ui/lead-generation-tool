import { NextResponse } from "next/server";
import { analyzeWebsiteWithClaude } from "@/lib/claude";
import { addCampaign, getStore } from "@/lib/store";
import type { Campaign } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const websiteUrl = String(body.websiteUrl || "").trim();

    if (!websiteUrl) {
      return NextResponse.json(
        { error: "Please provide a valid website URL." },
        { status: 400 }
      );
    }

    const analysis = await analyzeWebsiteWithClaude(websiteUrl);
    const now = new Date().toISOString();
    const campaign: Campaign = {
      id: `camp-${Date.now()}`,
      analysis,
      createdAt: now,
      updatedAt: now,
    };

    const result = addCampaign(campaign);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    const store = getStore();
    return NextResponse.json({
      campaign,
      usage: store.usage,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze website URL." },
      { status: 500 }
    );
  }
}
