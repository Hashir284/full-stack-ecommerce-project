"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getOrder, cancelOrder, updateOrder } from "@/lib/api";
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

  // Modals & Action States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Editable Form States
  const [addressForm, setAddressForm] = useState({});
  const [itemsForm, setItemsForm] = useState([]);

  // Modal Refs for Click Outside Detection
  const editModalRef = useRef(null);
  const deleteConfirmModalRef = useRef(null);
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
        if (orderData.shippingAddress) {
          setAddressForm(orderData.shippingAddress);
        }
        if (orderData.items) {
          setItemsForm(orderData.items);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [token, id]);

  // Modal Open Handler
  const handleOpenEditModal = () => {
    setAddressForm(order.shippingAddress || {});
    setItemsForm(order.items ? JSON.parse(JSON.stringify(order.items)) : []);
    setIsEditModalOpen(true);
  };

  // Item Quantity Handlers
  const handleQuantityChange = (index, delta) => {
    setItemsForm((prevItems) =>
      prevItems.map((item, i) => {
        if (i === index) {
          const newQty = Math.max(1, (item.quantity || 1) + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  // Click Delete Trash Icon
  const handleRemoveItemClick = (index) => {
    if (itemsForm.length <= 1) {
      alert("At least one product is required in an order. Use the 'Cancel Order' option to cancel the entire order.");
      return;
    }
    setItemToDelete(index);
  };

  // Confirm Delete Item
  const confirmRemoveItem = () => {
    if (itemToDelete !== null) {
      setItemsForm((prevItems) => prevItems.filter((_, i) => i !== itemToDelete));
      setItemToDelete(null);
    }
  };

  // Helper check: Is order under 24 hours old?
  const canModifyOrder = (createdAt, status) => {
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

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    const newSubtotal = itemsForm.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
      0
    );
    const shipping = order.shipping || 0;
    const discount = order.discount || 0;
    const newTotal = Math.max(0, newSubtotal + shipping - discount);

    const updatePayload = {
      shippingAddress: addressForm,
      items: itemsForm,
      subtotal: newSubtotal,
      total: newTotal,
    };

    try {
      await updateOrder(id, updatePayload, token);
      setIsEditModalOpen(false);
      fetchOrderDetail();
    } catch (err) {
      alert(err.message || "Failed to update order.");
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
  const isEditable = canModifyOrder(order.createdAt, order.orderStatus);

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
            {isEditable && (
              <button
                onClick={handleOpenEditModal}
                className="flex items-center gap-1.5 rounded-lg border border-brand-primary bg-brand-primary/10 px-3 py-1.5 text-xs font-semibold text-brand-primary shadow-sm hover:bg-brand-primary hover:text-white transition-all active:scale-95"
              >
                ✏️ Edit Order & Address
              </button>
            )}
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
          <div className="mb-4 flex items-center justify-between border-b border-surface-border/50 pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Shipping Address
            </h2>
            {isEditable && (
              <button
                onClick={handleOpenEditModal}
                className="flex items-center gap-1.5 rounded-lg border border-brand-primary bg-brand-primary/10 px-3 py-1.5 text-xs font-semibold text-brand-primary shadow-sm hover:bg-brand-primary hover:text-white transition-all active:scale-95"
              >
                ✏️ Edit Address
              </button>
            )}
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
        {isEditable && (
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

      {/* ================= EDIT ORDER & ADDRESS MODAL ================= */}
      {isEditModalOpen && (
        <div 
          onClick={(e) => {
            if (editModalRef.current && !editModalRef.current.contains(e.target)) {
              setIsEditModalOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div 
            ref={editModalRef}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-surface-border bg-surface-card p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-lg font-bold text-content-main">Edit Order Details</h3>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="text-content-muted hover:text-content-main"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateOrder} className="space-y-6 text-sm">
              {/* EDIT PRODUCTS SECTION */}
              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-primary">
                  1. Products Quantity
                </h4>
                <div className="space-y-3 rounded-lg border border-surface-border p-3">
                  {itemsForm.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 border-b border-surface-border/50 pb-2 last:border-b-0 last:pb-0">
                      <div className="flex items-center gap-2 overflow-hidden">
                        {item.image && (
                          <img src={item.image} alt="" className="h-10 w-10 rounded border object-cover shrink-0" />
                        )}
                        <div className="truncate">
                          <p className="font-medium text-content-main truncate">{item.name || item.product?.name || "Product"}</p>
                          <p className="text-xs text-content-muted">{formatPrice(item.price)} each</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Quantity Controls */}
                        <div className="flex items-center rounded-md border border-surface-border">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(idx, -1)}
                            className="px-2 py-0.5 text-content-main hover:bg-surface-border/30"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-semibold text-content-main">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(idx, 1)}
                            className="px-2 py-0.5 text-content-main hover:bg-surface-border/30"
                          >
                            +
                          </button>
                        </div>

                        {/* Remove Item Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveItemClick(idx)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove item"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* EDIT ADDRESS SECTION */}
              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-primary">
                  2. Shipping Address
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-content-muted">Full Name</label>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={addressForm.fullName || ""}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      className="w-full rounded-md border border-surface-border bg-transparent p-2 text-content-main outline-none focus:border-brand-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-content-muted">Address Line 1</label>
                    <input
                      type="text"
                      placeholder="Address Line 1"
                      value={addressForm.addressLine1 || ""}
                      onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                      className="w-full rounded-md border border-surface-border bg-transparent p-2 text-content-main outline-none focus:border-brand-primary"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-content-muted">City</label>
                      <input
                        type="text"
                        placeholder="City"
                        value={addressForm.city || ""}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full rounded-md border border-surface-border bg-transparent p-2 text-content-main outline-none focus:border-brand-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-content-muted">Phone</label>
                      <input
                        type="text"
                        placeholder="Phone"
                        value={addressForm.phone || ""}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full rounded-md border border-surface-border bg-transparent p-2 text-content-main outline-none focus:border-brand-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="mt-5 flex justify-end gap-2 border-t border-surface-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-md border border-surface-border px-4 py-2 text-xs font-medium text-content-main hover:bg-surface-border/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-md bg-brand-primary px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  {actionLoading ? "Updating..." : "Save All Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= PRODUCT REMOVE CONFIRMATION MODAL ================= */}
      {itemToDelete !== null && (
        <div 
          onClick={(e) => {
            if (deleteConfirmModalRef.current && !deleteConfirmModalRef.current.contains(e.target)) {
              setItemToDelete(null);
            }
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div 
            ref={deleteConfirmModalRef}
            className="w-full max-w-xs rounded-xl border border-surface-border bg-surface-card p-5 shadow-2xl animate-in fade-in zoom-in duration-150"
          >
            <h4 className="text-base font-bold text-content-main">Remove Product?</h4>
            <p className="mt-2 text-xs text-content-muted leading-relaxed">
              Are you sure you want to remove <strong className="text-content-main">{itemsForm[itemToDelete]?.name || "this item"}</strong> from your order?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="rounded-md border border-surface-border px-3 py-1.5 text-xs font-medium text-content-main hover:bg-surface-border/20"
              >
                No, Keep
              </button>
              <button
                type="button"
                onClick={confirmRemoveItem}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* WARNING BANNER (WAZEH TEXT & 2PX SIZE BADA) */}
      <div className="mt-6 flex items-start gap-3.5 rounded-xl border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] pb-0 p-4 sm:p-5 text-[var(--color-content-main)] dark:bg-[var(--color-surface-dark)] dark:border-[var(--color-brand-primary)] dark:text-[var(--color-text-white)] shadow-sm">
  <span className="text-2xl shrink-0 leading-none">⚠️</span>
  <div className="text-base leading-relaxed">
    <p className="font-extrabold text-lg mb-1 text-[var(--color-content-main)] dark:text-[var(--color-brand-primary)]">
      Order Modification Policy
    </p>
    <p className="font-bold text-[var(--color-content-main)] dark:text-[var(--color-text-white)]">
      You can modify or cancel your order only within{" "}
      <strong className="font-black underline decoration-[var(--color-brand-hover)] decoration-2 text-[var(--color-content-main)] dark:text-[var(--color-brand-light)]">
        24 hours
      </strong>{" "}
      of placing it. After 24 hours, modifications will no longer be available.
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