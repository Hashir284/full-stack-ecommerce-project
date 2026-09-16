"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Button from "@/components/Button";

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    router.replace("/account");
    return null;
  }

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
    <div className="container mx-auto flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-surface-border bg-surface-card p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-content-main text-center mb-1">
          Create account
        </h1>
        <p className="text-center text-sm text-content-sub mb-8">
          Join Mughal Store
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-accent-danger-soft px-4 py-3 text-sm text-accent-danger">
              {error}
            </div>
          )}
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
                type={field.includes("password") || field === "confirm" ? "password" : field === "email" ? "email" : "text"}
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
          <Button type="submit" loading={loading} className="w-full mt-2">
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-content-sub">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-brand-light hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
