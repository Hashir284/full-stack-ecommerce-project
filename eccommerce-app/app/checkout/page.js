"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/lib/api";
import { formatPrice, estimateShipping } from "@/lib/utils";
import Button from "@/components/Button";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function CheckoutPage() {
  const { isAuthenticated, token, user, loading: authLoading } = useAuth();
  const { items, subtotal, clearCart, hydrated } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    whatsapp: "",
    addressLine1: "",
    city: "Karachi",
    state: "Sindh",
    postalCode: "",
    country: "Pakistan",
    paymentMethod: "cod",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Orangi Town Sector 8, Karachi hub — petrol/local delivery estimate
  const shipping = estimateShipping(subtotal, form.city);
  const total = subtotal + shipping;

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
    const required = ["fullName", "phone", "whatsapp", "addressLine1", "city", "state", "postalCode"];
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
          phone: form.whatsapp || form.phone,
          addressLine1: form.addressLine1,
          addressLine2: form.whatsapp
            ? `WhatsApp: ${form.whatsapp}`
            : "",
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: "Pakistan",
        },
        paymentMethod: "cod",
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
    { name: "whatsapp", label: "WhatsApp Number", required: true },
    { name: "addressLine1", label: "Delivery Address", required: true },
    { name: "city", label: "City", required: true },
    { name: "state", label: "State / Province", required: true },
    { name: "postalCode", label: "Postal Code", required: true },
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
              <div>
                <label className="block text-sm font-medium text-content-sub mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  value="Pakistan"
                  readOnly
                  className="w-full rounded-lg border border-surface-border bg-surface-hover px-4 py-2.5 text-sm text-content-main cursor-not-allowed opacity-90"
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-content-muted">
              One delivery address per order. Dispatched from Orangi Town, Sector 8, Karachi.
              Shipping within Pakistan only (Cash on Delivery).
            </p>
          </div>

          <div className="rounded-xl border border-surface-border bg-surface-card p-6">
            <h2 className="text-lg font-semibold text-content-main mb-4">
              Payment Method
            </h2>
            <div className="flex items-center gap-3 rounded-lg border border-brand-primary bg-brand-soft px-4 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary text-surface-base text-sm font-bold">
                Rs
              </span>
              <div>
                <p className="text-sm font-medium text-content-main">Cash on Delivery</p>
                <p className="text-xs text-content-muted">Pay when your order arrives</p>
              </div>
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
