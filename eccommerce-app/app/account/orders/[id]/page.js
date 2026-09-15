"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getOrder } from "@/lib/api";
import { formatPrice, getStatusConfig } from "@/lib/utils";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";

export default function OrderDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(`/auth/login?redirect=/account/orders/${id}`);
    }
  }, [authLoading, isAuthenticated, router, id]);

  useEffect(() => {
    if (!token || !id) return;
    setLoading(true);
    getOrder(id, token)
      .then((res) => setOrder(res.data || res.order || res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, id]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <ErrorState
        title="Order not found"
        message={error || "Unable to load this order."}
        onRetry={() => router.push("/account/orders")}
      />
    );
  }

  const status = getStatusConfig(order.orderStatus || order.status);
  const addr = order.shippingAddress || {};

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-3xl">
      <nav className="mb-6 text-sm text-content-muted">
        <Link href="/account/orders" className="hover:text-brand-light">
          My Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-content-sub">
          #{String(order._id || id).slice(-8).toUpperCase()}
        </span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <h1 className="text-2xl font-bold text-content-main">Order Details</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.bg} ${status.text}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-surface-border bg-surface-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-content-muted mb-3">
            Items
          </h2>
          <ul className="space-y-3">
            {(order.items || []).map((item, idx) => (
              <li key={idx} className="flex justify-between text-sm">
                <span className="text-content-main">
                  {item.name || item.product?.name || "Product"} × {item.quantity}
                </span>
                <span className="text-content-sub">
                  {formatPrice(item.price != null ? item.price * item.quantity : item.total)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-surface-border bg-surface-card p-5 grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-content-muted mb-1">Subtotal</p>
            <p className="text-content-main">{formatPrice(order.subtotal)}</p>
          </div>
          <div>
            <p className="text-content-muted mb-1">Shipping</p>
            <p className="text-content-main">{formatPrice(order.shipping)}</p>
          </div>
          {order.discount != null && Number(order.discount) > 0 && (
            <div>
              <p className="text-content-muted mb-1">Discount</p>
              <p className="text-content-main">-{formatPrice(order.discount)}</p>
            </div>
          )}
          <div>
            <p className="text-content-muted mb-1">Total</p>
            <p className="text-lg font-semibold text-content-main">
              {formatPrice(order.total)}
            </p>
          </div>
          <div>
            <p className="text-content-muted mb-1">Payment</p>
            <p className="text-content-main capitalize">
              {order.paymentMethod} · {order.paymentStatus || "—"}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-surface-border bg-surface-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-content-muted mb-3">
            Shipping Address
          </h2>
          <p className="text-sm text-content-main leading-relaxed">
            {addr.fullName}
            <br />
            {addr.phone}
            <br />
            {addr.addressLine1}
            {addr.addressLine2 && (
              <>
                <br />
                {addr.addressLine2}
              </>
            )}
            <br />
            {addr.city}, {addr.state} {addr.postalCode}
            <br />
            {addr.country}
          </p>
        </div>
      </div>
    </div>
  );
}
