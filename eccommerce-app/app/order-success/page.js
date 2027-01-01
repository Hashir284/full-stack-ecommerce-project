"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Button from "@/components/Button";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useAuth } from "@/contexts/AuthContext";

function SuccessContent() {
  const params = useSearchParams();
  const { isAuthenticated } = useAuth();
  const id = params.get("id");
  const email = params.get("email");

  return (
    <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-accent-success-soft text-accent-success">
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-content-main mb-2">Order Placed!</h1>
      <p className="text-content-sub mb-4 max-w-md">
        Thank you for your order. We will process it shortly.
      </p>

      <div className="mb-6 w-full max-w-md rounded-xl border border-[var(--color-surface-border)] bg-[var(--color-surface-card)] p-4 text-left text-sm space-y-2">
        {id && (
          <p className="text-content-muted">
            Order ID:{" "}
            <span className="font-mono font-semibold text-content-main break-all">{id}</span>
          </p>
        )}
        {email && (
          <p className="text-content-muted">
            Confirmation email:{" "}
            <span className="font-semibold text-content-main break-all">{email}</span>
          </p>
        )}
        <p className="text-xs text-content-muted pt-1">
          {isAuthenticated
            ? "This order is saved to your account. You can view it in My Orders."
            : "Keep your Order ID and email safe. Use them to track this order or contact support."}
        </p>
      </div>

      <div className="flex flex-wrap gap-4 justify-center">
        <Link href="/account/orders">
          <Button variant="primary">View My Orders</Button>
        </Link>
        {id && (
          <Link
            href={
              isAuthenticated
                ? `/account/orders/${id}`
                : `/account/orders/${id}${email ? `?email=${encodeURIComponent(email)}` : ""}`
            }
          >
            <Button variant="secondary">View Order</Button>
          </Link>
        )}
        <Link href="/shop">
          <Button variant="secondary">Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><LoadingSpinner size="lg" /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
