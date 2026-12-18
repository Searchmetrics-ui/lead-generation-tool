"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Globe, Loader2 } from "lucide-react";
import { ProspectPilotLogo } from "@/components/ProspectPilotLogo";
import type { Platform } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("B2B SaaS");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [geography, setGeography] = useState("North America & Europe");
  const [customerType, setCustomerType] = useState<"B2B" | "B2C" | "Both">("B2B");
  const [platforms, setPlatforms] = useState<Platform[]>(["REDDIT", "X"]);
  const [submitting, setSubmitting] = useState(false);

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p)
        ? prev.length > 1
          ? prev.filter((x) => x !== p)
          : prev
        : [...prev, p]
    );
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_business",
          name: company || "My Product",
          industry,
          websiteUrl: websiteUrl || "https://example.com",
          geography,
          platforms,
          customerType,
        }),
      });
      if (websiteUrl.trim()) {
        await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ websiteUrl: websiteUrl.trim() }),
        });
      }
      await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete_onboarding", company }),
      });
      router.push("/");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const stepsMeta = [
    { num: 1, label: "Welcome" },
    { num: 2, label: "Workspace" },
    { num: 3, label: "Website" },
    { num: 4, label: "Preferences" },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FF] text-[#0F1B3D]">
      {/* Top White Header */}
      <header className="flex h-[72px] items-center justify-between border-b border-[#E3E9F7] bg-white px-8">
        <ProspectPilotLogo size={34} />
        <Link
          href="/"
          className="text-sm font-semibold text-[#55607A] no-underline hover:text-[#1D4ED8]"
        >
          Skip setup →
        </Link>
      </header>

      <div className="mx-auto flex w-full max-w-[860px] flex-1 flex-col justify-center px-6 py-10">
        {/* 4-Step Progress Stepper */}
        <div className="mb-6 flex items-center justify-between gap-2">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div
                key={s.num}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${
                  done
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                    : active
                      ? "border-[#FACC15] bg-[#FEF6C7] text-[#854D0E]"
                      : "border-[#E3E9F7] bg-white text-[#55607A]"
                }`}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{s.num}.</span>}
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* Centered Onboarding Card */}
        <div className="pp-card p-8">
          {step === 1 && (
            <div className="space-y-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                Step 1 of 4
              </p>
              <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
                Welcome to ProspectPilot
              </h1>
              <p className="text-[15px] leading-relaxed text-[#55607A]">
                In under a minute, we&apos;ll configure your workspace, analyze
                your website with Claude, and prepare your first automated
                discovery campaign.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  ["1. Analyze URL", "Claude extracts your ICP & pain points"],
                  ["2. Cloud Browsers", "Isolated sessions scan Reddit & X"],
                  ["3. Score & Outreach", "Rank leads 0–100 & draft replies"],
                ].map(([t, d]) => (
                  <div
                    key={t}
                    className="rounded-[14px] border border-[#E3E9F7] bg-[#F8FAFF] p-4"
                  >
                    <div className="text-xs font-bold text-[#0F1B3D]">{t}</div>
                    <div className="mt-1 text-xs text-[#55607A]">{d}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                Step 2 of 4
              </p>
              <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
                Set up your workspace
              </h1>
              <div>
                <label className="text-[13px] font-semibold text-[#26324F]">
                  Business / Product name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Ledgerly"
                  className="mt-1.5 min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
                />
              </div>
              <div>
                <label className="text-[13px] font-semibold text-[#26324F]">
                  Industry
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none"
                >
                  <option>B2B SaaS</option>
                  <option>Developer Tools</option>
                  <option>AI &amp; Automation</option>
                  <option>E-Commerce &amp; D2C</option>
                  <option>Agency / Services</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                Step 3 of 4
              </p>
              <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
                Enter your business website URL
              </h1>
              <p className="text-sm text-[#55607A]">
                Claude inspects your website to identify target audiences and
                customer pain points.
              </p>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55607A]" />
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourproduct.com"
                  className="min-h-[48px] w-full rounded-[12px] border border-[#D5DEF0] bg-white pl-10 pr-4 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                Step 4 of 4
              </p>
              <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
                Discovery preferences
              </h1>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[13px] font-semibold text-[#26324F]">
                    Target geography
                  </label>
                  <select
                    value={geography}
                    onChange={(e) => setGeography(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D]"
                  >
                    <option>North America &amp; Europe</option>
                    <option>Global (English)</option>
                    <option>United States</option>
                    <option>Asia-Pacific</option>
                  </select>
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-[#26324F]">
                    Customer type
                  </label>
                  <select
                    value={customerType}
                    onChange={(e) =>
                      setCustomerType(e.target.value as "B2B" | "B2C" | "Both")
                    }
                    className="mt-1.5 min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D]"
                  >
                    <option value="B2B">B2B (Businesses &amp; Teams)</option>
                    <option value="B2C">B2C (Consumers)</option>
                    <option value="Both">Both B2B &amp; B2C</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[13px] font-semibold text-[#26324F]">
                  Platforms
                </label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {(["REDDIT", "X"] as Platform[]).map((p) => {
                    const active = platforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`min-h-[44px] rounded-[12px] border px-4 text-sm font-semibold ${
                          active
                            ? "border-[#1D4ED8] bg-[#E8EFFF] text-[#1D4ED8]"
                            : "border-[#D5DEF0] bg-white text-[#3B4763]"
                        }`}
                      >
                        {p === "REDDIT" ? "Reddit" : "X (Twitter)"}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-[#E3E9F7] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="pp-btn pp-btn-outline"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            <span className="text-xs font-semibold text-[#55607A]">
              Step {step} of 4
            </span>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="pp-btn"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinish}
                className="pp-btn pp-btn-yellow font-bold"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Finish & open dashboard"
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
