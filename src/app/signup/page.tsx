"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AuthShowcaseLayout } from "@/components/AuthShowcaseLayout";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "credentials",
          mode: "signup",
          name,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign up failed.");
        return;
      }
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShowcaseLayout>
      <div className="flex flex-col gap-[20px]">
        <div className="flex flex-col gap-2">
          <h1 className="text-[34px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
            Create your account
          </h1>
          <p className="text-[15px] text-[#55607A]">
            Start finding high-intent customers on Reddit and X.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="/api/auth/oauth/google"
            className="pp-btn pp-btn-outline min-h-[48px] no-underline"
          >
            Google
          </a>
          <a
            href="/api/auth/oauth/github"
            className="pp-btn pp-btn-outline min-h-[48px] no-underline"
          >
            GitHub
          </a>
        </div>

        <div className="flex items-center gap-3 text-[13px] text-[#6B7591]">
          <span className="h-px flex-1 bg-[#E3E9F7]" />
          or continue with email
          <span className="h-px flex-1 bg-[#E3E9F7]" />
        </div>

        {error && (
          <div className="rounded-xl border border-[#F8B4B4] bg-[#FDECEC] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#26324F]">
              Full name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#26324F]">
              Work email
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
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#26324F]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="pp-btn min-h-[50px] w-full text-[15px] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-[#55607A]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#1D4ED8]">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShowcaseLayout>
  );
}
