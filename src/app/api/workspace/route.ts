import { NextResponse } from "next/server";
import { getIntegrationStatuses, PLAN_CATALOG } from "@/lib/config";
import { getStore, switchPlan, toggleUserAuth } from "@/lib/store";
import type { OutreachTone, PlanTier, Platform } from "@/lib/types";

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    user: store.user,
    usage: store.usage,
    businesses: store.businesses,
    campaigns: store.campaigns,
    leads: store.leads,
    savedLists: store.savedLists,
    templates: store.templates,
    sessions: store.sessions,
    jobs: store.jobs,
    jobHistory: store.jobHistory,
    notifications: store.notifications,
    teamMembers: store.teamMembers,
    invoices: store.invoices,
    security: store.security,
    integrations: getIntegrationStatuses(),
    plans: PLAN_CATALOG,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const store = getStore();

    if (body.action === "switch_plan") {
      const tier = body.plan as PlanTier;
      if (!PLAN_CATALOG[tier]) {
        return NextResponse.json({ error: "Invalid plan tier" }, { status: 400 });
      }
      const usage = switchPlan(tier);
      return NextResponse.json({ usage });
    }

    if (body.action === "add_business") {
      const biz = {
        id: `biz-${Date.now()}`,
        name: String(body.name || "New Business").trim(),
        industry: String(body.industry || "B2B SaaS").trim(),
        websiteUrl: String(body.websiteUrl || "https://example.com").trim(),
        geography: String(body.geography || "Global").trim(),
        platforms: (body.platforms as Platform[]) || ["REDDIT", "X"],
        customerType: (body.customerType as "B2B" | "B2C" | "Both") || "B2B",
        createdAt: new Date().toISOString(),
      };
      store.businesses.unshift(biz);
      return NextResponse.json({ business: biz, businesses: store.businesses });
    }

    if (body.action === "complete_onboarding") {
      store.user.onboarded = true;
      if (body.company) store.user.company = String(body.company);
      return NextResponse.json({ user: store.user });
    }

    if (body.action === "create_list") {
      const list = {
        id: `list-${Date.now()}`,
        name: String(body.name || "New Segment").trim(),
        description: String(body.description || "").trim(),
        createdAt: new Date().toISOString(),
      };
      store.savedLists.unshift(list);
      return NextResponse.json({ savedLists: store.savedLists });
    }

    if (body.action === "toggle_lead_list") {
      const lead = store.leads.find((l) => l.id === body.leadId);
      if (lead) {
        const listId = String(body.listId);
        if (lead.listIds.includes(listId)) {
          lead.listIds = lead.listIds.filter((id) => id !== listId);
        } else {
          lead.listIds.push(listId);
        }
      }
      return NextResponse.json({ leads: store.leads });
    }

    if (body.action === "create_template") {
      const tpl = {
        id: `tpl-${Date.now()}`,
        name: String(body.name || "Custom Template").trim(),
        tone: (body.tone as OutreachTone) || "consultative",
        platform: (body.platform as Platform | "ALL") || "ALL",
        body: String(body.body || "").trim(),
        usageCount: 0,
        createdAt: new Date().toISOString(),
      };
      store.templates.unshift(tpl);
      return NextResponse.json({ templates: store.templates });
    }

    if (body.action === "approve_draft") {
      const lead = store.leads.find((l) => l.id === body.leadId);
      if (lead && lead.outreachDrafts[0]) {
        lead.outreachDrafts[0].approved = true;
        lead.outreachDrafts[0].sentAt = new Date().toISOString();
        if (body.editedBody) {
          lead.outreachDrafts[0].body = String(body.editedBody);
        }
        lead.status = "CONTACTED";
      }
      return NextResponse.json({ leads: store.leads });
    }

    if (body.action === "mark_notifications_read") {
      store.notifications = store.notifications.map((n) => ({
        ...n,
        read: true,
      }));
      return NextResponse.json({ notifications: store.notifications });
    }

    if (body.action === "invite_member") {
      const member = {
        id: `tm-${Date.now()}`,
        name: String(body.name || "Team Member").trim(),
        email: String(body.email || "member@company.com").trim(),
        role: (body.role as "ADMIN" | "MEMBER") || "MEMBER",
        status: "INVITED" as const,
        joinedAt: new Date().toISOString(),
      };
      store.teamMembers.push(member);
      return NextResponse.json({ teamMembers: store.teamMembers });
    }

    if (body.action === "update_profile") {
      store.user.name = String(body.name || store.user.name);
      store.user.company = String(body.company || store.user.company);
      store.user.roleTitle = String(body.roleTitle || store.user.roleTitle || "");
      store.user.timezone = String(body.timezone || store.user.timezone || "UTC");
      return NextResponse.json({ user: store.user });
    }

    if (body.action === "update_security") {
      store.security = { ...store.security, ...body.security };
      return NextResponse.json({ security: store.security });
    }

    if (body.action === "sign_in") {
      const user = toggleUserAuth({
        signedIn: true,
        name: body.name || "Alex Morgan",
        email: body.email || "alex@signalscout.ai",
        company: body.company || "SignalScout Workspace",
      });
      return NextResponse.json({ user });
    }

    if (body.action === "sign_out") {
      const user = toggleUserAuth({ signedIn: false });
      return NextResponse.json({ user });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
