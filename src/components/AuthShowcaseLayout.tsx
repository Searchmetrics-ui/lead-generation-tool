"use client";

import Link from "next/link";
import { ProspectPilotLogo } from "./ProspectPilotLogo";

export function AuthShowcaseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-white text-[#0F1B3D]">
      {/* Left Form Column */}
      <main className="flex min-w-0 flex-[1_1_480px] flex-col justify-between px-8 py-10">
        <Link href="/login" className="w-fit no-underline">
          <ProspectPilotLogo size={36} />
        </Link>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="text-[13px] text-[#55607A]">
          © 2026 ProspectPilot ·{" "}
          <span className="text-[#1D4ED8]">Privacy</span> ·{" "}
          <span className="text-[#1D4ED8]">Terms</span>
        </p>
      </main>

      {/* Right #EAF1FF Showcase Column */}
      <section
        aria-label="About ProspectPilot"
        className="relative hidden min-w-0 flex-[1_1_520px] flex-col justify-center gap-9 overflow-hidden bg-[#EAF1FF] p-14 lg:flex"
      >
        <div
          aria-hidden="true"
          className="absolute -right-[120px] -top-[120px] h-[380px] w-[380px] rounded-full bg-[#FACC15] opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-[140px] -left-[80px] h-[320px] w-[320px] rounded-full border-[48px] border-[#D3E1FF]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#C9D8FA 1.2px, transparent 1.2px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex max-w-[520px] flex-col gap-4">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
            AI customer discovery
          </p>
          <h2 className="text-[44px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0F1B3D]">
            Your next customers are{" "}
            <span className="text-[#1D4ED8]">already talking.</span>
          </h2>
        </div>

        {/* Floating Showcase Cards */}
        <div className="relative flex max-w-[460px] flex-col gap-3.5">
          <div className="pp-card flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF1E8] text-xs font-extrabold text-[#C2410C]">
                R
              </span>
              <div>
                <div className="text-sm font-bold text-[#0F1B3D]">
                  u/designbyrina · r/freelance
                </div>
                <div className="text-xs text-[#55607A]">
                  &ldquo;Client paid 45 days late, looking for reminders&rdquo;
                </div>
              </div>
            </div>
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{
                background: "conic-gradient(#FACC15 0 88%, #EAF0FB 0)",
              }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#0F1B3D]">
                88
              </span>
            </span>
          </div>

          <div className="pp-card flex w-fit items-center gap-3 px-4 py-3">
            <span className="inline-flex h-3 w-3 rounded-full bg-[#1D4ED8]" />
            <span className="text-xs font-bold text-[#0F1B3D]">
              23 new qualified leads overnight
            </span>
            <span className="rounded-full bg-[#FEF6C7] px-2.5 py-0.5 text-[11px] font-bold text-[#854D0E]">
              9 hot
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
