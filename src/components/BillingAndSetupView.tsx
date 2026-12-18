"use client";

import {
  Check,
  CreditCard,
  KeyRound,
  Rocket,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { PLAN_CATALOG } from "@/lib/config";
import type { IntegrationStatus, PlanTier, UsageState } from "@/lib/types";

interface BillingViewProps {
  usage: UsageState;
  plans: typeof PLAN_CATALOG;
  onSwitchPlan: (plan: PlanTier) => Promise<void>;
}

export function BillingView({ usage, plans, onSwitchPlan }: BillingViewProps) {
  const tiers: PlanTier[] = ["FREE", "PRO", "SCALE"];

  return (
    <div className="space-y-6">
      {/* Current Usage Meters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <CreditCard className="h-4 w-4 text-indigo-600" />
              Subscription &amp; Usage Limits
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {usage.isOwnerFree ? (
                <>
                  Owner Free Access active for{" "}
                  <span className="font-semibold text-emerald-700">
                    {usage.ownerEmail || "your ID"}
                  </span>{" "}
                  ($0/mo, unlimited Phase 1 &amp; 2 access).
                </>
              ) : (
                <>
                  Active plan:{" "}
                  <span className="font-semibold text-slate-900">
                    {plans[usage.plan].name}
                  </span>
                  . Switch plans below to preview Phase 2 monetization &amp;
                  quota enforcement.
                </>
              )}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              usage.isOwnerFree
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {usage.isOwnerFree
              ? "Free Owner ID • $0/mo"
              : "Phase 1 Billing Simulator (Stripe Ready)"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Scored Leads / mo",
              used: usage.leadsUsed,
              limit: usage.leadsLimit,
              color: "bg-emerald-500",
            },
            {
              label: "Cloud Browser Sessions",
              used: usage.sessionsUsed,
              limit: usage.sessionsLimit,
              color: "bg-indigo-600",
            },
            {
              label: "Active Campaigns",
              used: usage.campaignsUsed,
              limit: usage.campaignsLimit,
              color: "bg-sky-500",
            },
          ].map((meter) => {
            const pct = Math.min(
              100,
              Math.round((meter.used / Math.max(1, meter.limit)) * 100)
            );
            return (
              <div
                key={meter.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">{meter.label}</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {meter.used} / {meter.limit}
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${meter.color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {tiers.map((tier) => {
          const plan = plans[tier];
          const isCurrent = usage.plan === tier;
          return (
            <div
              key={tier}
              className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition ${
                isCurrent
                  ? "border-indigo-400 bg-gradient-to-b from-indigo-50/70 to-white ring-1 ring-indigo-500/20"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    {plan.name}
                  </h3>
                  {tier === "PRO" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                      <Sparkles className="h-3 w-3" />
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">
                    ${plan.priceMonthly}
                  </span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <p className="mt-2 text-xs text-slate-600">{plan.tagline}</p>

                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-slate-700"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => onSwitchPlan(tier)}
                className={`mt-6 w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  isCurrent
                    ? "cursor-default border border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {isCurrent ? "Current Plan" : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface Phase2SetupViewProps {
  integrations: IntegrationStatus[];
}

export function Phase2SetupView({ integrations }: Phase2SetupViewProps) {
  const configuredCount = integrations.filter((i) => i.configured).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <KeyRound className="h-4 w-4 text-amber-600" />
              Phase 2 Production Keys &amp; Vercel Deployment
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Phase 1 runs end-to-end with zero keys. Add these environment
              variables in{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
                .env.local
              </code>{" "}
              or Vercel Project Settings to activate Phase 2 live services.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-medium text-slate-700">
            {configuredCount} / {integrations.length} Live Keys Connected
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {integrations.map((item) => (
            <div
              key={item.key}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">
                    {item.name}
                  </span>
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {item.key}
                  </span>
                  <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Phase 1:</strong>{" "}
                  {item.phase1Fallback}
                </p>
                <p className="text-xs text-slate-500">
                  <strong className="text-slate-700">Phase 2:</strong>{" "}
                  {item.phase2Purpose}
                </p>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  item.configured
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                {item.configured ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Connected
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Simulation Mode
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Vercel & Prisma Quickstart */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Rocket className="h-4 w-4 text-indigo-600" />
          Deploy to Vercel + Enable PostgreSQL
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-800">
              1. Push PostgreSQL Schema (Phase 2)
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-indigo-700">
              {`# Set DATABASE_URL in .env.local\nnpx prisma generate\nnpx prisma db push`}
            </pre>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-800">
              2. Deploy to Vercel
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-emerald-700">
              {`# Install Vercel CLI & deploy\nnpx vercel --prod\n# vercel.json auto-registers /api/cron/discover`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
