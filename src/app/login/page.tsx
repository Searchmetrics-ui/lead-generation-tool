"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShowcaseLayout } from "@/components/AuthShowcaseLayout";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<
    "credentials" | "google" | "github" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoadingProvider("credentials");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "credentials",
          mode: "signin",
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleOAuth = (provider: "google" | "github") => {
    setError(null);
    setLoadingProvider(provider);
    window.location.href = `/api/auth/oauth/${provider}`;
  };

  return (
    <AuthShowcaseLayout>
      <div className="flex flex-col gap-[22px]">
        <div className="flex flex-col gap-2">
          <h1 className="text-[34px] font-extrabold tracking-[-0.02em] text-[#0F1B3D]">
            Welcome back
          </h1>
          <p className="text-[15px] leading-[1.55] text-[#55607A]">
            Sign in to review today&apos;s leads and drafts.
          </p>
        </div>

        {/* Google & GitHub */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth("google")}
            className="pp-btn pp-btn-outline min-h-[48px] disabled:opacity-50"
          >
            {loadingProvider === "google" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"
                />
              </svg>
            )}
            Google
          </button>

          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth("github")}
            className="pp-btn pp-btn-outline min-h-[48px] disabled:opacity-50"
          >
            {loadingProvider === "github" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                className="fill-[#0F1B3D]"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
                />
              </svg>
            )}
            GitHub
          </button>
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

        <form onSubmit={handleCredentialsSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="em" className="text-[13px] font-semibold text-[#26324F]">
              Email address
            </label>
            <input
              id="em"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <label htmlFor="pw" className="text-[13px] font-semibold text-[#26324F]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[13px] font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="pw"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="min-h-[46px] w-full rounded-[12px] border border-[#D5DEF0] bg-white px-3.5 pr-10 text-sm text-[#0F1B3D] outline-none focus:border-[#1D4ED8] focus:ring-4 focus:ring-[#1D4ED8]/12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#55607A]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingProvider !== null}
            className="pp-btn min-h-[50px] w-full text-[15px] disabled:opacity-50"
          >
            {loadingProvider === "credentials" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#55607A]">
          New to ProspectPilot?{" "}
          <Link href="/signup" className="font-bold text-[#1D4ED8] hover:text-[#1E40AF]">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShowcaseLayout>
  );
}
