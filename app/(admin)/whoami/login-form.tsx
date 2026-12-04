"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }

      router.push("/whoami/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-neutral-100">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <img
            src="/logo/logoblack.png"
            alt="ZYWEBS"
            className="h-5 w-auto object-contain mb-4"
          />
          <h1 className="text-lg font-semibold text-neutral-900 tracking-tight">
            Admin Login
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Sign in to access the client dashboard and invoice tool.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-[11px] font-medium uppercase tracking-wider text-neutral-600 mb-1.5"
            >
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#059669]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-[11px] font-medium uppercase tracking-wider text-neutral-600 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 pr-14 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#059669]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-neutral-500 hover:text-neutral-800 cursor-pointer"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <Link
            href="/"
            className="block w-full rounded-lg border border-neutral-200 bg-white py-2.5 text-center text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
          >
            Back to Home
          </Link>
        </form>
      </div>
    </main>
  );
}
