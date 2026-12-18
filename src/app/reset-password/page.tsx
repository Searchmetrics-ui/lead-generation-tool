"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AuthShowcaseLayout } from "@/components/AuthShowcaseLayout";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setDone(true);
  };

  return (
    <AuthShowcaseLayout>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
            Set a new password
          </h1>
          <p className="text-[15px] text-[#55607A]">
            Choose a strong password for your ProspectPilot account.
          </p>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#E7F7EE] p-4 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Your password has been updated.</span>
            </div>
            <Link href="/login" className="pp-btn w-full no-underline">
              Sign in to ProspectPilot
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded-xl border border-[#F8B4B4] bg-[#FDECEC] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#26324F]">
                New password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#26324F]">
                Confirm password
              </label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
              />
            </div>
            <button type="submit" className="pp-btn min-h-[48px] w-full">
              Update password
            </button>
          </form>
        )}
      </div>
    </AuthShowcaseLayout>
  );
}
