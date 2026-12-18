"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AuthShowcaseLayout } from "@/components/AuthShowcaseLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <AuthShowcaseLayout>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
            Forgot password
          </h1>
          <p className="text-[15px] text-[#55607A]">
            Enter your email and we&apos;ll send a reset link.
          </p>
        </div>

        {sent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#E7F7EE] p-4 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Recovery link prepared for {email}.</span>
            </div>
            <Link href="/reset-password" className="pp-btn w-full no-underline">
              Continue to reset password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#26324F]">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
              />
            </div>
            <button type="submit" className="pp-btn min-h-[48px] w-full">
              Send reset link
            </button>
          </form>
        )}

        <Link href="/login" className="text-center text-sm font-bold text-[#1D4ED8]">
          ← Back to sign in
        </Link>
      </div>
    </AuthShowcaseLayout>
  );
}
