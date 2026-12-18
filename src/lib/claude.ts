import Anthropic from "@anthropic-ai/sdk";
import { hasAnthropicKey } from "./config";
import type {
  OutreachTone,
  PainPoint,
  Platform,
  ProductAnalysis,
} from "./types";

const DEFAULT_MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514";

function getClient(): Anthropic | null {
  if (!hasAnthropicKey()) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "https://example.com";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

async function fetchWebsiteSnippet(url: string): Promise<{
  title: string;
  description: string;
  headings: string[];
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "SignalScoutBot/1.0 (+https://signalscout.ai)",
      },
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch =
      html.match(
        /<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i
      ) ||
      html.match(
        /<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i
      );

    const headings: string[] = [];
    const hRegex = /<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi;
    let match: RegExpExecArray | null;
    while ((match = hRegex.exec(html)) !== null && headings.length < 5) {
      const clean = match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (clean && clean.length > 3 && clean.length < 140) {
        headings.push(clean);
      }
    }

    return {
      title: titleMatch?.[1]?.trim() || "",
      description: descMatch?.[1]?.trim() || "",
      headings,
    };
  } catch {
    return { title: "", description: "", headings: [] };
  }
}

function inferDomainProfile(url: string, title: string, description: string) {
  let hostname = "product.io";
  try {
    hostname = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    hostname = "product.io";
  }

  const baseName = hostname.split(".")[0] || "Product";
  const productName =
    title.split(/[|\-–—:]/)[0]?.trim() ||
    baseName.charAt(0).toUpperCase() + baseName.slice(1);

  const combined = `${hostname} ${title} ${description}`.toLowerCase();

  if (
    combined.includes("crm") ||
    combined.includes("sales") ||
    combined.includes("lead") ||
    combined.includes("outreach") ||
    combined.includes("pipeline")
  ) {
    return {
      productName,
      industry: "B2B Sales & Revenue Ops",
      summary:
        description ||
        `${productName} helps revenue teams automate outbound prospecting, qualify high-intent buyers, and convert pipeline faster.`,
      valueProp:
        "Replace cold spray-and-pray outreach with intent-backed buyer conversations.",
      audiences: [
        "B2B SaaS Founders & Heads of Growth",
        "SDR / BDR Team Leads",
        "RevOps & Demand Gen Managers",
      ],
      subreddits: ["r/SaaS", "r/sales", "r/b2bmarketing", "r/startups"],
      xHashtags: ["#B2BSales", "#SaaS", "#RevOps", "#LeadGen"],
      pains: [
        {
          title: "Low cold email & DM reply rates",
          description:
            "Teams send thousands of generic templates and struggle to break through inbox noise.",
          severity: "HIGH" as const,
          keywords: ["cold email reply rate", "outbound not working", "lead gen tool"],
        },
        {
          title: "Manual social listening takes hours",
          description:
            "Founders manually scroll Reddit and X trying to spot buyers asking for recommendations.",
          severity: "HIGH" as const,
          keywords: ["find customers on reddit", "social listening", "buying intent"],
        },
        {
          title: "Poor lead qualification & scoring",
          description:
            "Reps waste time chasing low-intent prospects instead of active problem-aware buyers.",
          severity: "MEDIUM" as const,
          keywords: ["qualify leads", "lead scoring", "icp match"],
        },
      ],
    };
  }

  if (
    combined.includes("dev") ||
    combined.includes("api") ||
    combined.includes("cloud") ||
    combined.includes("deploy") ||
    combined.includes("monitor") ||
    combined.includes("code")
  ) {
    return {
      productName,
      industry: "Developer Tools & Infrastructure",
      summary:
        description ||
        `${productName} streamlines engineering workflows, observability, and deployment reliability for fast-moving software teams.`,
      valueProp:
        "Ship reliable software faster with zero-config observability and automated workflows.",
      audiences: [
        "Engineering Managers & Staff Engineers",
        "DevOps / Platform Engineers",
        "Technical Startup CTOs",
      ],
      subreddits: ["r/devops", "r/nextjs", "r/webdev", "r/ExperiencedDevs"],
      xHashtags: ["#DevTools", "#WebDev", "#CloudNative", "#BuildInPublic"],
      pains: [
        {
          title: "Slow debugging & fragmented logs",
          description:
            "Engineers lose hours correlating errors across microservices and CI pipelines.",
          severity: "HIGH" as const,
          keywords: ["observability alternative", "debugging production", "slow ci"],
        },
        {
          title: "High cloud & tooling sprawl costs",
          description:
            "Growing startups face unpredictable observability or PaaS bills.",
          severity: "HIGH" as const,
          keywords: ["datadog too expensive", "reduce cloud bill", "vercel alternative"],
        },
        {
          title: "Fragile deployment & preview workflows",
          description:
            "Teams struggle with environment drift between local dev, staging, and prod.",
          severity: "MEDIUM" as const,
          keywords: ["staging environment", "deployment pipeline", "preview deploys"],
        },
      ],
    };
  }

  if (
    combined.includes("ai") ||
    combined.includes("auto") ||
    combined.includes("workflow") ||
    combined.includes("agent")
  ) {
    return {
      productName,
      industry: "AI Workflow Automation",
      summary:
        description ||
        `${productName} deploys autonomous AI agents to eliminate repetitive operational tasks and accelerate team output.`,
      valueProp:
        "Turn manual multi-step operations into reliable, auditable AI agent workflows.",
      audiences: [
        "Operations & Automation Leads",
        "AI-First Startup Founders",
        "Digital Agency Owners",
      ],
      subreddits: ["r/artificial", "r/SaaS", "r/Entrepreneur", "r/automation"],
      xHashtags: ["#AIAgents", "#Automation", "#NoCode", "#SaaS"],
      pains: [
        {
          title: "Brittle Zapier/Make automations",
          description:
            "Teams outgrow static rule-based workflows when unstructured text or reasoning is needed.",
          severity: "HIGH" as const,
          keywords: ["zapier alternative", "ai workflow", "automate manual work"],
        },
        {
          title: "High manual ops overhead",
          description:
            "Small teams spend 15+ hours/week triaging tickets, enriching data, and updating sheets.",
          severity: "HIGH" as const,
          keywords: ["manual data entry", "scale operations", "ai assistant"],
        },
        {
          title: "Lack of human-in-the-loop controls",
          description:
            "Businesses want AI speed without risking unreviewed customer-facing mistakes.",
          severity: "MEDIUM" as const,
          keywords: ["ai guardrails", "human in the loop", "agent reliability"],
        },
      ],
    };
  }

  return {
    productName,
    industry: "B2B SaaS & Productivity",
    summary:
      description ||
      `${productName} (${hostname}) helps modern teams streamline core workflows, eliminate manual bottlenecks, and drive measurable ROI.`,
    valueProp: `Save hours every week with ${productName}'s purpose-built automation and analytics.`,
    audiences: [
      "Startup Founders & Operators",
      "Product & Growth Managers",
      "Small-to-Midsize Business Owners",
    ],
    subreddits: ["r/SaaS", "r/Entrepreneur", "r/startups", "r/smallbusiness"],
    xHashtags: ["#SaaS", "#Startup", "#Productivity", "#Growth"],
    pains: [
      {
        title: "Fragmented spreadsheets & manual processes",
        description:
          "Teams waste hours reconciling data across disconnected tools and docs.",
        severity: "HIGH" as const,
        keywords: ["replace spreadsheets", "workflow bottleneck", "tool recommendation"],
      },
      {
        title: "Slow onboarding & adoption friction",
        description:
          "Existing legacy tools require weeks of setup before teams see value.",
        severity: "MEDIUM" as const,
        keywords: ["easy alternative", "simple tool for", "migrating from"],
      },
      {
        title: "Poor visibility into ROI & performance",
        description:
          "Decision-makers lack real-time metrics to justify spend and prioritize work.",
        severity: "MEDIUM" as const,
        keywords: ["track roi", "analytics dashboard", "reporting tool"],
      },
    ],
  };
}

export async function analyzeWebsiteWithClaude(
  rawUrl: string
): Promise<ProductAnalysis> {
  const websiteUrl = normalizeUrl(rawUrl);
  const snippet = await fetchWebsiteSnippet(websiteUrl);
  const client = getClient();

  if (client) {
    try {
      const prompt = `Analyze this business website for B2B/B2C customer discovery on Reddit and X.
URL: ${websiteUrl}
Page Title: ${snippet.title || "Unknown"}
Meta Description: ${snippet.description || "Unknown"}
Headings: ${snippet.headings.join(" | ") || "None"}

Return ONLY valid JSON matching this exact structure:
{
  "productName": "string",
  "productSummary": "2-sentence summary",
  "valueProposition": "1-sentence core value prop",
  "industry": "string",
  "targetAudiences": ["string", "string", "string"],
  "painPoints": [
    {
      "title": "string",
      "description": "string",
      "severity": "HIGH" | "MEDIUM" | "LOW",
      "keywords": ["string", "string", "string"]
    }
  ],
  "searchQueries": ["string", "string", "string", "string"],
  "subreddits": ["r/...", "r/...", "r/..."],
  "xHashtags": ["#...", "#...", "#..."]
}`;

      const response = await client.messages.create({
        model: DEFAULT_MODEL,
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      });

      const textBlock = response.content.find((b) => b.type === "text");
      const rawJson = textBlock?.type === "text" ? textBlock.text : "";
      const jsonMatch = rawJson.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const painPoints: PainPoint[] = (parsed.painPoints || []).map(
          (p: Omit<PainPoint, "id">, idx: number) => ({
            id: `pain-${Date.now()}-${idx}`,
            title: p.title,
            description: p.description,
            severity: p.severity || "HIGH",
            keywords: p.keywords || [],
          })
        );
        return {
          websiteUrl,
          productName: parsed.productName || websiteUrl,
          productSummary: parsed.productSummary || "",
          valueProposition: parsed.valueProposition || "",
          industry: parsed.industry || "SaaS",
          targetAudiences: parsed.targetAudiences || [],
          painPoints,
          searchQueries: parsed.searchQueries || [],
          subreddits: parsed.subreddits || ["r/SaaS", "r/startups"],
          xHashtags: parsed.xHashtags || ["#SaaS", "#Startup"],
          analyzedBy: "claude-live",
          analyzedAt: new Date().toISOString(),
        };
      }
    } catch {
      // Fall back cleanly to Phase 1 analyzer if Claude call fails
    }
  }

  const profile = inferDomainProfile(
    websiteUrl,
    snippet.title,
    snippet.description
  );
  const painPoints: PainPoint[] = profile.pains.map((p, idx) => ({
    id: `pain-${Date.now()}-${idx}`,
    ...p,
  }));

  return {
    websiteUrl,
    productName: profile.productName,
    productSummary: profile.summary,
    valueProposition: profile.valueProp,
    industry: profile.industry,
    targetAudiences: profile.audiences,
    painPoints,
    searchQueries: painPoints.flatMap((p) => p.keywords).slice(0, 6),
    subreddits: profile.subreddits,
    xHashtags: profile.xHashtags,
    analyzedBy: "phase1-simulator",
    analyzedAt: new Date().toISOString(),
  };
}

export async function draftOutreachWithClaude(params: {
  analysis: ProductAnalysis;
  lead: {
    platform: Platform;
    authorHandle: string;
    authorName: string;
    sourceContent: string;
    matchedPain: string;
  };
  tone: OutreachTone;
}): Promise<string> {
  const { analysis, lead, tone } = params;
  const client = getClient();

  if (client) {
    try {
      const prompt = `Draft a personalized ${tone} outreach message for a potential customer discovered on ${lead.platform}.
Product: ${analysis.productName} (${analysis.websiteUrl})
Value Prop: ${analysis.valueProposition}
Lead Handle: ${lead.authorHandle}
Matched Pain Point: ${lead.matchedPain}
Their Post: "${lead.sourceContent}"

Rules:
- Keep under 90 words.
- Reference their specific pain point naturally—never sound like a generic blast.
- Do not include placeholders like [Your Name]. Sign off casually as "Alex from ${analysis.productName}".`;

      const response = await client.messages.create({
        model: DEFAULT_MODEL,
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      });
      const textBlock = response.content.find((b) => b.type === "text");
      if (textBlock?.type === "text" && textBlock.text.trim()) {
        return textBlock.text.trim();
      }
    } catch {
      // Fallback below
    }
  }

  const firstName = lead.authorName.split(" ")[0] || lead.authorHandle;
  if (tone === "direct") {
    return `Hey ${firstName} — saw your ${lead.platform === "REDDIT" ? "thread" : "post"} about ${lead.matchedPain.toLowerCase()}. We built ${analysis.productName} (${analysis.websiteUrl}) specifically to solve that: ${analysis.valueProposition} Happy to share a 2-min walkthrough or set you up with a free trial if you're still evaluating options.`;
  }
  if (tone === "casual") {
    return `Hey ${firstName}! Your post on ${lead.matchedPain.toLowerCase()} really resonated—we ran into the exact same wall before building ${analysis.productName}. If it's helpful, happy to share how we approached it (no pitch, just notes from the trenches).`;
  }
  return `Hi ${firstName}, noticed your post regarding ${lead.matchedPain.toLowerCase()}. A lot of teams we work with hit that same bottleneck before switching to ${analysis.productName}. ${analysis.valueProposition} Would you be open to a quick async demo tailored to your workflow?`;
}
