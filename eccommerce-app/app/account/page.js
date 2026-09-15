"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import LoadingSpinner from "@/components/LoadingSpinner";
import Button from "@/components/Button";

export default function AccountPage() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/auth/login?redirect=/account");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-content-main mb-8">My Account</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 rounded-xl border border-surface-border bg-surface-card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand-light text-xl font-bold">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-content-main">{user.name}</p>
              <p className="text-sm text-content-sub">{user.email}</p>
            </div>
          </div>
          {user.phone && (
            <p className="text-sm text-content-sub mb-2">Phone: {user.phone}</p>
          )}
          <p className="text-xs text-content-muted capitalize mb-6">
            Role: {user.role || "customer"}
          </p>
          <Button variant="danger" size="sm" onClick={() => { logout(); router.push("/"); }}>
            Logout
          </Button>
        </div>

        <div className="md:col-span-2 grid gap-4 sm:grid-cols-2">
          {[
            { href: "/account/orders", title: "My Orders", desc: "Track and view order history" },
            { href: "/wishlist", title: "Wishlist", desc: "Saved products you love" },
            { href: "/cart", title: "Cart", desc: "Items ready for checkout" },
            { href: "/shop", title: "Continue Shopping", desc: "Explore the collection" },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-xl border border-surface-border bg-surface-card p-5 transition hover:border-brand-primary/40"
            >
              <h3 className="font-semibold text-content-main mb-1">{card.title}</h3>
              <p className="text-sm text-content-sub">{card.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
