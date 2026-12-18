"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShowcaseLayout } from "@/components/AuthShowcaseLayout";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [code, setCode] = useState("482910");

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/onboarding");
  };

  return (
    <AuthShowcaseLayout>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
            Verify your email
          </h1>
          <p className="text-[15px] text-[#55607A]">
            Enter the 6-digit verification code sent to your inbox.
          </p>
        </div>

        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-[54px] w-full rounded-[12px] border border-[#D5DEF0] bg-[#F8FAFF] px-4 text-center font-mono text-xl font-bold tracking-[0.4em] text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
          />
          <button type="submit" className="pp-btn min-h-[48px] w-full">
            Verify &amp; continue to onboarding
          </button>
        </form>
      </div>
    </AuthShowcaseLayout>
  );
}
