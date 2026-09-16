"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Button from "@/components/Button";

export default function RegisterPage() {
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace("/account");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password) {
      setError("All fields are required");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      router.push("/account");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md min-h-[520px] rounded-2xl border border-surface-border bg-surface-card p-8 shadow-xl flex flex-col">
        <h1 className="text-2xl font-bold text-content-main text-center mb-1">
          Create account
        </h1>
        <p className="text-center text-sm text-content-sub mb-8">
          Join Mughal Store
        </p>

        {authLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col">
            <div className="min-h-[44px]">
              {error && (
                <div className="rounded-lg bg-accent-danger-soft px-4 py-3 text-sm text-accent-danger">
                  {error}
                </div>
              )}
            </div>
            {["name", "email", "password", "confirm"].map((field) => (
              <div key={field}>
                <label
                  htmlFor={field}
                  className="block text-sm font-medium text-content-sub mb-1.5 capitalize"
                >
                  {field === "confirm" ? "Confirm password" : field}
                </label>
                <input
                  id={field}
                  name={field}
                  type={
                    field.includes("password") || field === "confirm"
                      ? "password"
                      : field === "email"
                        ? "email"
                        : "text"
                  }
                  value={form[field]}
                  onChange={handleChange}
                  autoComplete={
                    field === "password" || field === "confirm"
                      ? "new-password"
                      : field
                  }
                  className="w-full rounded-lg border border-surface-border bg-surface-base px-4 py-2.5 text-sm text-content-main focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  required
                />
              </div>
            ))}
            <Button type="submit" loading={loading} className="w-full mt-auto">
              Create account
            </Button>
            <p className="text-center text-sm text-content-sub pt-2">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-brand-light hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
