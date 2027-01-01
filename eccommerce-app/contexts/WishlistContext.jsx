"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "./AuthContext";
import {
  getWishlist,
  addToWishlist as apiAdd,
  removeFromWishlist as apiRemove,
  syncWishlist,
  getProduct,
} from "@/lib/api";

const WishlistContext = createContext(null);
const WISHLIST_KEY = "mughal_wishlist";

const normalizeProduct = (p) => {
  if (!p || typeof p !== "object") return null;
  const id = p._id || p.id || p.productId;
  if (!id) return null;
  return { ...p, _id: String(id) };
};

const normalizeList = (raw) =>
  (Array.isArray(raw) ? raw : [])
    .map((item) => normalizeProduct(item?.product ? item.product : item))
    .filter(Boolean);

const readLocalWishlist = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return normalizeList(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
};

const writeLocalWishlist = (items) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
};

const clearLocalWishlist = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(WISHLIST_KEY);
  } catch {
    /* ignore */
  }
};

const getId = (item) => {
  if (!item) return null;
  if (typeof item === "string") return item;
  return item._id || item.productId || item.product?._id || null;
};

export function WishlistProvider({ children }) {
  const { token, isAuthenticated, loading: authLoading, clearAuth } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const syncedTokenRef = useRef(null);
  const wasAuthRef = useRef(false);

  // Hydrate guest wishlist from localStorage
  useEffect(() => {
    setItems(readLocalWishlist());
    setHydrated(true);
  }, []);

  // Keep localStorage updated while browsing as guest
  useEffect(() => {
    if (!hydrated || isAuthenticated) return;
    writeLocalWishlist(items);
  }, [items, hydrated, isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!token) return;
    try {
      const res = await getWishlist(token);
      const data = res.data ?? res.wishlist ?? [];
      const list = normalizeList(data);
      setItems(list);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) clearAuth();
    }
  }, [token, clearAuth]);

  // On login: merge guest wishlist into DB wishlist, then remove localStorage wishlist
  useEffect(() => {
    if (!hydrated || authLoading) return;

    if (isAuthenticated && token) {
      if (syncedTokenRef.current === token) return;
      syncedTokenRef.current = token;
      let cancelled = false;

      (async () => {
        setLoading(true);
        try {
          const localIds = readLocalWishlist().map((p) => p._id).filter(Boolean);
          const res = await syncWishlist(localIds, token);
          const merged = normalizeList(res.data ?? res.wishlist ?? []);
          if (cancelled) return;
          wasAuthRef.current = true;
          setItems(merged);
          clearLocalWishlist();
        } catch (err) {
          if (cancelled) return;
          syncedTokenRef.current = null;
          if (err?.status === 401 || err?.status === 403) {
            // Token expired/invalid -> stay guest, keep local items
            clearAuth();
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    // Logged out: merged wishlist is in DB now; clear guest cache
    if (wasAuthRef.current) {
      wasAuthRef.current = false;
      syncedTokenRef.current = null;
      setItems([]);
      clearLocalWishlist();
    }
    return undefined;
  }, [hydrated, authLoading, isAuthenticated, token, clearAuth]);

  const isInWishlist = useCallback(
    (productId) => items.some((item) => getId(item) === productId),
    [items]
  );

  const add = async (productOrId) => {
    const id = getId(productOrId);
    if (!id) return;

    // Dedupe optimistic/local adds
    if (items.some((i) => getId(i) === id)) return;

    if (isAuthenticated && token) {
      await apiAdd(id, token);
      await fetchWishlist();
      return;
    }

    // Guest: store full product object when available, otherwise fetch it
    let product = typeof productOrId === "object" ? normalizeProduct(productOrId) : null;
    if (!product) {
      try {
        const res = await getProduct(id);
        product = normalizeProduct(res?.data || res?.product || res);
      } catch {
        product = null;
      }
    }
    if (!product) product = { _id: id };

    setItems((prev) => (prev.some((i) => getId(i) === id) ? prev : [...prev, product]));
  };

  const remove = async (productOrId) => {
    const id = getId(productOrId);
    if (!id) return;

    if (isAuthenticated && token) {
      await apiRemove(id, token);
      await fetchWishlist();
      return;
    }

    setItems((prev) => prev.filter((i) => getId(i) !== id));
  };

  const toggle = async (productOrId) => {
    const id = getId(productOrId);
    if (!id) return;
    const exists = items.some((i) => getId(i) === id);
    if (exists) {
      await remove(id);
    } else {
      await add(productOrId);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        loading: loading || !hydrated,
        isInWishlist,
        add,
        remove,
        toggle,
        refresh: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
