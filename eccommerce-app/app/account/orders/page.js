"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getOrders } from "@/lib/api";
import { formatPrice, getStatusConfig } from "@/lib/utils";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";

// Skeleton Loader Component for Orders List
function OrdersSkeleton() {
  return (
    <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10 animate-pulse">
      {/* Title Skeleton */}
      <div className="h-9 w-44 bg-neutral-200 rounded-lg mb-6.5" />

      {/* Orders List Skeleton */}
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-surface-border bg-surface-card p-5 space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-4 w-28 bg-neutral-200 rounded" />
                <div className="h-3.5 w-20 bg-neutral-200 rounded" />
              </div>
              <div className="h-6 w-20 bg-neutral-200 rounded-full" />
            </div>
            <div className="pt-2 border-t border-surface-border/50 flex flex-wrap items-center justify-between gap-2">
              <div className="h-4 w-36 bg-neutral-200 rounded" />
              <div className="h-4 w-24 bg-neutral-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { isAuthenticated, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth/login?redirect=/account/orders");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    getOrders(token)
      .then((res) => {
        const data = res.data || res.orders || [];
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (authLoading || loading) {
    return <OrdersSkeleton />;
  }

  if (!isAuthenticated) return null;

  return (
    <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10">
      <h1 className="text-3xl font-bold text-content-main mb-6.5">My Orders</h1>

      {error ? (
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="When you place an order, it will show up here."
          actionLabel="Start shopping"
          actionHref="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = getStatusConfig(order.orderStatus || order.status);
            const id = order._id || order.id;

            const orderDetailsUrl = `/account/orders/${id}`;

            return (
              <Link
                key={id}
                href={orderDetailsUrl}
                className="block rounded-xl border border-surface-border bg-surface-card p-5 transition hover:border-brand-primary/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm text-content-muted">
                      #{String(id).slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-sm text-content-sub">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-PK", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${status.bg} ${status.text}`}
                  >
                    {status.label}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-content-sub">
                    {order.items?.length || 0} item(s) ·{" "}
                    {order.paymentMethod || "—"}
                  </span>
                  <span className="font-semibold text-content-main">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}