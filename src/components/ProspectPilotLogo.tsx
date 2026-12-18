"use client";

export function ProspectPilotLogo({ size = 34 }: { size?: number }) {
  return (
    <div className="flex items-center gap-[11px] text-[#0F1B3D]">
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="relative inline-flex shrink-0 items-center justify-center rounded-[11px] bg-[#1D4ED8]"
      >
        <svg
          width={size * 0.55}
          height={size * 0.55}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
        <span className="absolute -right-[3px] -top-[3px] h-[11px] w-[11px] rounded-full border-2 border-white bg-[#FACC15]" />
      </span>
      <span className="text-[19px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
        ProspectPilot
      </span>
    </div>
  );
}
