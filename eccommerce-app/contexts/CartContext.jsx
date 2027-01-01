"use client";

import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { syncCart, saveCart } from "@/lib/api";
import { estimateShipping } from "@/lib/utils";

const CartContext = createContext(null);
const CART_KEY = "mughal_cart";

const readLocalCart = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i) => i && (i.productId || i._id));
  } catch {
    return [];
  }
};

const writeLocalCart = (items) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* storage full/unavailable: ignore */
  }
};

const clearLocalCart = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    /* ignore */
  }
};

export function CartProvider({ children }) {
  const { token, isAuthenticated, loading: authLoading, clearAuth } = useAuth();
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);

  const syncedTokenRef = useRef(null);
  const wasAuthRef = useRef(false);

  // Load guest cache on mount
  useEffect(() => {
    setItems(readLocalCart());
    setHydrated(true);
  }, []);

  // Keep localStorage cache updated only for guests
  useEffect(() => {
    if (!hydrated || isAuthenticated) return;
    writeLocalCart(items);
  }, [items, hydrated, isAuthenticated]);

  // On login: merge localStorage cart into DB cart, then remove localStorage cart.
  useEffect(() => {
    if (!hydrated || authLoading) return;

    if (isAuthenticated && token) {
      if (syncedTokenRef.current === token) return;
      syncedTokenRef.current = token;
      let cancelled = false;

      (async () => {
        setSyncing(true);
        try {
          const local = readLocalCart();
          const payload = local.map((i) => ({
            product: i.productId || i._id,
            quantity: Number(i.quantity) || 1,
          }));
          const res = await syncCart(payload, token);
          const merged = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
          if (cancelled) return;
          wasAuthRef.current = true;
          setItems(merged);
          clearLocalCart();
          setSynced(true);
        } catch (err) {
          if (cancelled) return;
          syncedTokenRef.current = null;
          if (err?.status === 401 || err?.status === 403) {
            // Token expired/invalid -> stay guest, keep local items intact
            clearAuth();
          }
          setSynced(false);
        } finally {
          if (!cancelled) setSyncing(false);
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    // Logged out: merged data is safe in DB, start with a clean guest cart
    if (wasAuthRef.current) {
      wasAuthRef.current = false;
      syncedTokenRef.current = null;
      setSynced(false);
      setItems([]);
      clearLocalCart();
    }
    return undefined;
  }, [hydrated, authLoading, isAuthenticated, token, clearAuth]);

  // Persist cart to DB (debounced) for logged-in users, only after sync completed
  useEffect(() => {
    if (!hydrated || authLoading || !isAuthenticated || !token || !synced) return undefined;

    const payload = items.map((i) => ({
      product: i.productId || i._id,
      quantity: Number(i.quantity) || 1,
    }));

    const timer = setTimeout(async () => {
      try {
        await saveCart(payload, token);
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          clearAuth();
        }
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [items, hydrated, authLoading, isAuthenticated, token, synced, clearAuth]);

  const addItem = useCallback((product, quantity = 1) => {
    if (!product?._id) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      const stock = product.stock ?? 99;
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, Math.max(Number(stock) || 1, 1));
        return prev.map((i) =>
          i.productId === product._id ? { ...i, quantity: newQty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          discountPrice: product.discountPrice,
          image: Array.isArray(product.images) ? product.images[0] : product.images,
          stock: stock,
          quantity: Math.min(quantity, Math.max(Number(stock) || 1, 1)),
          brand: product.brand,
          slug: product._id,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.productId !== productId) return i;
          const q = Math.max(1, Math.min(quantity, i.stock ?? 99));
          return { ...i, quantity: q };
        })
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = items.reduce((sum, i) => {
    const d = Number(i.discountPrice);
    const p = Number(i.price);
    const unit = i.discountPrice != null && d > 0 && d < p ? d : p;
    return sum + unit * i.quantity;
  }, 0);

  // Display shipping from Orangi Town Sector 8, Karachi petrol/local estimate.
  // Backend may still recalculate on order create.
  const shipping = items.length > 0 ? estimateShipping(subtotal, "Karachi") : 0;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shipping,
        total,
        hydrated,
        syncing,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
