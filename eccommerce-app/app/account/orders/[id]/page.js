"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getOrder, cancelOrder } from "@/lib/api";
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

  // Cancel Modal & Action State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal Ref for Click Outside Detection
  const cancelModalRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(`/auth/login?redirect=/account/orders/${id}`);
    }
  }, [authLoading, isAuthenticated, router, id]);

  const fetchOrderDetail = () => {
    if (!token || !id) return;
    setLoading(true);
    getOrder(id, token)
      .then((res) => {
        const orderData = res.data || res.order || res;
        setOrder(orderData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [token, id]);

  // Helper check: Is order under 24 hours old?
  const canCancelOrder = (createdAt, status) => {
    if (!createdAt) return false;
    const isUnder24Hours = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60) <= 24;
    const isAllowedStatus = !["Shipped", "Delivered", "Cancelled"].includes(status);
    return isUnder24Hours && isAllowedStatus;
  };

  const handleCancelConfirm = async () => {
    setActionLoading(true);
    try {
      await cancelOrder(id, token);
      setIsCancelModalOpen(false);
      fetchOrderDetail();
    } catch (err) {
      alert(err.message || "Failed to cancel order.");
    } finally {
      setActionLoading(false);
    }
  };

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
  const isCancellable = canCancelOrder(order.createdAt, order.orderStatus);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
      {/* Navigation */}
      <nav className="mb-6 text-sm text-content-muted">
        <Link href="/account/orders" className="hover:text-brand-light">
          My Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-content-sub">
          #{String(order._id || id).slice(-8).toUpperCase()}
        </span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-main">Order Details</h1>
          <p className="mt-1 text-xs text-content-muted">
            Placed on: {new Date(order.createdAt).toLocaleString("en-PK")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.bg} ${status.text}`}>
            {status.label}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Items List */}
        <div className="rounded-xl border border-surface-border bg-surface-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Items Ordered
            </h2>
          </div>
          <ul className="divide-y divide-surface-border">
            {(order.items || []).map((item, idx) => (
              <li key={idx} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  {item.image && (
                    <div className="relative h-12 w-12 overflow-hidden rounded-md border border-surface-border">
                      <img 
                        src={item.image} 
                        alt={item.name || "Product"} 
                        className="h-full w-full object-cover" 
                      />
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-content-main">{item.name || item.product?.name || "Product"}</p>
                    <p className="text-xs text-content-muted">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                </div>
                <span className="font-semibold text-content-sub">
                  {formatPrice((item.price || 0) * (item.quantity || 1))}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pricing Summary */}
        <div className="grid gap-4 rounded-xl border border-surface-border bg-surface-card p-5 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-1 text-content-muted">Subtotal</p>
            <p className="text-content-main">{formatPrice(order.subtotal)}</p>
          </div>
          <div>
            <p className="mb-1 text-content-muted">Shipping</p>
            <p className="text-content-main">{formatPrice(order.shipping)}</p>
          </div>
          {order.discount != null && Number(order.discount) > 0 && (
            <div>
              <p className="mb-1 text-content-muted">Discount</p>
              <p className="text-content-main">-{formatPrice(order.discount)}</p>
            </div>
          )}
          <div>
            <p className="mb-1 text-content-muted">Grand Total</p>
            <p className="text-lg font-semibold text-content-main">
              {formatPrice(order.total)}
            </p>
          </div>
          <div>
            <p className="mb-1 text-content-muted">Payment Method & Status</p>
            <p className="capitalize text-content-main">
              {order.paymentMethod} · <span className="font-medium text-brand-primary">{order.paymentStatus || "Pending"}</span>
            </p>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="rounded-xl border border-surface-border bg-surface-card p-5">
          <div className="mb-4 border-b border-surface-border/50 pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Shipping Address
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-content-main">
            {addr.fullName} <br />
            {addr.phone && <>{addr.phone} <br /></>}
            {addr.addressLine1} {addr.addressLine2} <br />
            {addr.city}, {addr.state} {addr.postalCode} <br />
            {addr.country}
          </p>
        </div>

        {/* Cancel Order Action */}
        {isCancellable && (
          <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 p-4">
            <div>
              <p className="text-sm font-semibold text-red-600 dark:text-red-400">Cancel Order Option</p>
              <p className="text-xs text-content-muted">You can cancel this order within 24 hours of placing it.</p>
            </div>
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors"
            >
              Cancel Order
            </button>
          </div>
        )}
      </div>

      {/* ================= CANCEL CONFIRMATION MODAL ================= */}
      {isCancelModalOpen && (
        <div 
          onClick={(e) => {
            if (cancelModalRef.current && !cancelModalRef.current.contains(e.target)) {
              setIsCancelModalOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div 
            ref={cancelModalRef}
            className="w-full max-w-sm rounded-xl border border-surface-border bg-surface-card p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-content-main">Cancel Order?</h3>
            <p className="mt-2 text-xs text-content-muted leading-relaxed">
              Are you sure you want to cancel this order? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="rounded-md border border-surface-border px-4 py-2 text-xs font-medium text-content-main hover:bg-surface-border/20"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleCancelConfirm}
                disabled={actionLoading}
                className="rounded-md bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading ? "Cancelling..." : "Yes, Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WARNING BANNER */}
      <div className="mt-6 flex items-start gap-3.5 rounded-xl border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] p-4 sm:p-5 text-[var(--color-content-main)] dark:bg-[var(--color-surface-dark)] dark:border-[var(--color-brand-primary)] dark:text-[var(--color-text-white)] shadow-sm">
        <span className="text-2xl shrink-0 leading-none">⚠️</span>
        <div className="text-base leading-relaxed">
          <p className="font-extrabold text-lg mb-1 text-[var(--color-content-main)] dark:text-[var(--color-brand-primary)]">
            Order Cancellation Policy
          </p>
          <p className="font-bold text-[var(--color-content-main)] dark:text-[var(--color-text-white)]">
            You can cancel your order only within{" "}
            <strong className="font-black underline decoration-[var(--color-brand-hover)] decoration-2 text-[var(--color-content-main)] dark:text-[var(--color-brand-light)]">
              24 hours
            </strong>{" "}
            of placing it. After 24 hours, cancellation will no longer be available.
          </p>
          <p className="mt-2 font-bold text-[var(--color-content-main)] dark:text-[var(--color-text-white)]">
            If you face an urgent issue after this period, please reach out to us via our{" "}
            <Link 
              href="/contact" 
              className="font-black underline decoration-2 text-[var(--color-brand-hover)] dark:text-[var(--color-brand-primary)] hover:text-[var(--color-brand-primary)] dark:hover:text-[var(--color-brand-light)]"
            >
              Contact Us
            </Link>{" "}
            page to describe your issue.
          </p>
        </div>
      </div>
    </div>
  );
}