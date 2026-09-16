"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Button from "@/components/Button";

function LoginForm() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(redirect);
    }
  }, [authLoading, isAuthenticated, redirect, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      router.push(redirect);
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md min-h-[420px] rounded-2xl border border-surface-border bg-surface-card p-8 shadow-xl flex flex-col">
        <h1 className="text-2xl font-bold text-content-main text-center mb-1">
          Welcome back
        </h1>
        <p className="text-center text-sm text-content-sub mb-8">
          Sign in to your Mughal Store account
        </p>

        {authLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 flex-1 flex flex-col">
            <div className="min-h-[44px]">
              {error && (
                <div className="rounded-lg bg-accent-danger-soft px-4 py-3 text-sm text-accent-danger">
                  {error}
                </div>
              )}
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-content-sub mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-surface-border bg-surface-base px-4 py-2.5 text-sm text-content-main focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-content-sub mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-surface-border bg-surface-base px-4 py-2.5 text-sm text-content-main focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
                required
              />
            </div>
            <Button type="submit" loading={loading} className="w-full mt-auto">
              Sign in
            </Button>
            <p className="text-center text-sm text-content-sub pt-2">
              Don&apos;t have an account?{" "}
              <Link href="/auth/register" className="text-brand-light hover:underline">
                Create one
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
          <div className="w-full max-w-md min-h-[420px] rounded-2xl border border-surface-border bg-surface-card p-8 animate-pulse" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
