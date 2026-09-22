"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Button from "@/components/Button";
import ProductCard from "@/components/ProductCard";

// Fallback logic for clean cards loading flow in standard dynamic grid view.
function AccountSkeleton() {
  return (
    <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10 animate-pulse">
      <div className="h-9 w-48 bg-neutral-200 rounded-lg mb-6.5" />
      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card Skeleton */}
        <div className="md:col-span-1 rounded-xl border border-surface-border bg-surface-card p-6 space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-14 w-14 rounded-full bg-neutral-200 shrink-0" />
            <div className="space-y-2 flex-1 min-w-0">
              <div className="h-4 w-3/4 bg-neutral-200 rounded" />
              <div className="h-3 w-1/2 bg-neutral-200 rounded" />
            </div>
          </div>
          <div className="h-9 w-full bg-neutral-200 rounded-lg" />
          <div className="h-9 w-24 bg-neutral-200 rounded-lg" />
        </div>
        {/* Isolated Orders Grid Skeleton */}
        <div className="md:col-span-2 space-y-4">
          <div className="h-8 w-40 bg-neutral-200 rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-surface-border bg-surface-card p-5 h-[90px] w-full"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/auth/login?redirect=/account");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return <AccountSkeleton />;
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10">
      <h1 className="text-3xl font-bold text-content-main mb-6.5">My Account</h1>
      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card: Now with Direct E-commerce Flow Actions */}
        <div className="md:col-span-1 rounded-xl border border-surface-border bg-surface-card p-6">
          <div className="flex items-center gap-4 mb-6 relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand-light text-xl font-bold shrink-0">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-content-main truncate">
                {user.name}
              </p>
              <p className="text-sm text-content-sub truncate">{user.email}</p>
            </div>
          </div>

          <p className="text-xs text-content-muted capitalize mb-6 border-b pb-4">
            Role: {user.role || "customer"}
          </p>

          {/* Primary Action Button: Now syncs with header search icons for standard view */}
          <Link href="/wishlist" className="block mb-3 w-full">
            <Button className="w-full text-sm h-10">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
              <span>Order Wishlist</span>
            </Button>
          </Link>

          <Button
            variant="danger"
            size="sm"
            className="w-full h-10 border-surface-border text-slate-800"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            Logout
          </Button>
        </div>

        {/* Dynamic Context: Quick Links and Isolated Orders View */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                href: "/cart",
                title: "Active Cart",
                desc: "Items ready for checkout",
              },
              {
                href: "/shop",
                title: "Collection",
                desc: "Explore the collection",
              },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-xl border border-surface-border bg-surface-card p-5 transition hover:border-brand-primary/40 h-[90px] w-full"
              >
                <h3 className="font-semibold text-content-main mb-1">
                  {card.title}
                </h3>
                <p className="text-sm text-content-sub line-clamp-2">
                  {card.desc}
                </p>
              </Link>
            ))}
          </div>

          {/* New Isolated Previous Orders View: Forced Redirection */}
          {/* Isolated Previous Orders View */}
<section className="mt-8 border-t border-surface-border pt-6">
  <div className="flex items-baseline justify-between gap-4 mb-4">
    <h2 className="text-xl font-bold text-content-main">
      Previous Orders
    </h2>
    <Link
      href="/account/orders"
      className="text-sm font-medium text-brand-primary hover:text-brand-light transition-colors"
    >
      View Isolated List &rarr;
    </Link>
  </div>
  
  {/* Entire Card Clickable with Bigger Go Button */}
  <Link
    href="/account/orders"
    className="rounded-xl border border-surface-border bg-surface-card p-5 w-full flex items-center justify-between text-sm transition hover:border-brand-primary/40 group cursor-pointer"
  >
    <span className="text-content-sub group-hover:text-content-main transition-colors">
      View full order history and track shipments...
    </span>
    
    {/* Increased px (px-6 py-2) and bigger font/size for Go button */}
    <span className="inline-flex items-center justify-center px-6 py-2 bg-brand-primary text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-brand-dark transition-colors shrink-0">
      Go
    </span>
  </Link>
</section>
        </div>
      </div>
    </div>
  );
}