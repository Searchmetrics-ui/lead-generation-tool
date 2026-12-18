import { NextResponse } from "next/server";
import { draftOutreachWithClaude } from "@/lib/claude";
import { addOutreachDraft, getStore, updateLeadStatus } from "@/lib/store";
import type { LeadStatus, OutreachTone } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as LeadStatus;

    const updated = updateLeadStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update lead." },
      { status: 400 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const tone: OutreachTone = body.tone || "consultative";

    const store = getStore();
    const lead = store.leads.find((l) => l.id === id);
    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    const campaign = store.campaigns.find((c) => c.id === lead.campaignId);
    if (!campaign) {
      return NextResponse.json(
        { error: "Parent campaign not found." },
        { status: 404 }
      );
    }

    const draftBody = await draftOutreachWithClaude({
      analysis: campaign.analysis,
      lead: {
        platform: lead.platform,
        authorHandle: lead.authorHandle,
        authorName: lead.authorName,
        sourceContent: lead.sourceContent,
        matchedPain: lead.matchedPain,
      },
      tone,
    });

    const updated = addOutreachDraft(id, {
      id: `draft-${Date.now()}`,
      tone,
      body: draftBody,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to draft outreach." },
      { status: 500 }
    );
  }
}
