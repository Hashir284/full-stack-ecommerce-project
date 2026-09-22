"use client";

import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import CartItem from "@/components/CartItem";
import EmptyState from "@/components/EmptyState";
import { formatPrice } from "@/lib/utils";
import Button from "@/components/Button";

export default function CartPage() {
  const { items, subtotal, shipping, total, updateQuantity, removeItem, clearCart, hydrated } =
    useCart();

  if (!hydrated) {
    return <div className="container mx-auto px-4 py-16 text-center text-content-sub">Loading cart...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10">
        {/* <h1 className="text-3xl font-bold text-content-main mb-8">Your Cart</h1> */}
        <EmptyState
          title="Your cart is empty"
          description="Browse our collection and add something special."
          actionLabel="Continue shopping"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:pt-5 py-6 md:py-10">
      <div className="flex items-center justify-between mb-6.5">
        <h1 className="text-3xl font-bold text-content-main">Your Cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm text-content-muted hover:text-accent-danger"
        >
          Clear cart
        </button>
      </div>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-surface-border bg-surface-card px-4 sm:px-6">
          {items.map((item) => (
            <CartItem
              key={item.productId}
              item={item}
              onUpdateQty={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        <div className="h-fit rounded-xl border border-surface-border bg-surface-card p-6">
          <h2 className="text-lg font-semibold text-content-main mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-content-sub">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-content-sub">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            <div className="border-t border-surface-border pt-3 flex justify-between text-base font-semibold text-content-main">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-content-muted">
            Final price confirmed at checkout by our secure server.
          </p>
          <Link href="/checkout" className="mt-6 block">
            <Button className="w-full">Proceed to Checkout</Button>
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-brand-light hover:underline"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
