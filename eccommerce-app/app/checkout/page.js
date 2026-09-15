"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/lib/api";
import { formatPrice, PAYMENT_METHODS } from "@/lib/utils";
import Button from "@/components/Button";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function CheckoutPage() {
  const { isAuthenticated, token, user, loading: authLoading } = useAuth();
  const { items, subtotal, shipping, total, clearCart, hydrated } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Pakistan",
    paymentMethod: "cod",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth/login?redirect=/checkout");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user?.name) setForm((f) => ({ ...f, fullName: user.name }));
    if (user?.phone) setForm((f) => ({ ...f, phone: user.phone }));
  }, [user]);

  if (authLoading || !hydrated) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  if (items.length === 0) {
    router.replace("/cart");
    return null;
  }

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const required = ["fullName", "phone", "addressLine1", "city", "state", "postalCode", "country"];
    for (const key of required) {
      if (!form[key]?.trim()) {
        setError("Please fill in all required address fields");
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2 || "",
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
        paymentMethod: form.paymentMethod,
      };

      const res = await createOrder(payload, token);
      const order = res.data || res.order || res;
      clearCart();
      const orderId = order._id || order.id || "";
      router.push(`/order-success?id=${orderId}`);
    } catch (err) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { name: "fullName", label: "Full Name", required: true },
    { name: "phone", label: "Phone", required: true },
    { name: "addressLine1", label: "Address Line 1", required: true },
    { name: "addressLine2", label: "Address Line 2", required: false },
    { name: "city", label: "City", required: true },
    { name: "state", label: "State / Province", required: true },
    { name: "postalCode", label: "Postal Code", required: true },
    { name: "country", label: "Country", required: true },
  ];

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-content-main mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-surface-border bg-surface-card p-6">
            <h2 className="text-lg font-semibold text-content-main mb-4">
              Shipping Address
            </h2>
            {error && (
              <div className="mb-4 rounded-lg bg-accent-danger-soft px-4 py-3 text-sm text-accent-danger">
                {error}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div
                  key={f.name}
                  className={f.name.startsWith("address") ? "sm:col-span-2" : ""}
                >
                  <label
                    htmlFor={f.name}
                    className="block text-sm font-medium text-content-sub mb-1.5"
                  >
                    {f.label}
                    {f.required && <span className="text-accent-danger"> *</span>}
                  </label>
                  <input
                    id={f.name}
                    name={f.name}
                    value={form[f.name]}
                    onChange={handleChange}
                    required={f.required}
                    className="w-full rounded-lg border border-surface-border bg-surface-base px-4 py-2.5 text-sm text-content-main focus:border-brand-primary focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-surface-border bg-surface-card p-6">
            <h2 className="text-lg font-semibold text-content-main mb-4">
              Payment Method
            </h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.value}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition ${
                    form.paymentMethod === m.value
                      ? "border-brand-primary bg-brand-soft"
                      : "border-surface-border hover:border-surface-hover"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.value}
                    checked={form.paymentMethod === m.value}
                    onChange={handleChange}
                    className="accent-brand-primary"
                  />
                  <span className="text-sm text-content-main">{m.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="h-fit rounded-xl border border-surface-border bg-surface-card p-6">
          <h2 className="text-lg font-semibold text-content-main mb-4">
            Order Summary
          </h2>
          <ul className="space-y-2 mb-4 text-sm">
            {items.map((i) => (
              <li key={i.productId} className="flex justify-between text-content-sub">
                <span className="truncate max-w-[60%]">
                  {i.name} × {i.quantity}
                </span>
                <span>
                  {formatPrice(
                    ((i.discountPrice != null &&
                      Number(i.discountPrice) > 0 &&
                      Number(i.discountPrice) < Number(i.price)
                        ? i.discountPrice
                        : i.price) *
                      i.quantity)
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-surface-border pt-3 text-sm">
            <div className="flex justify-between text-content-sub">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-content-sub">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between font-semibold text-content-main text-base pt-2">
              <span>Estimated Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-content-muted">
            Final totals calculated securely by the server.
          </p>
          <Button type="submit" loading={submitting} className="w-full mt-6">
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
}
