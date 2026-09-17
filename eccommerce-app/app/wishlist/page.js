"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function WishlistPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, loading, refresh } = useWishlist();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth/login?redirect=/wishlist");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  // Normalize items – API may return product objects or IDs
  const products = items.map((item) =>
    item.product ? item.product : item
  ).filter((p) => p && p._id);

  return (
    <div className="container mx-auto px-4 md:pt-6.5 py-8 md:py-12">
      
      {products.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save items you love for later."
          actionLabel="Browse products"
          actionHref="/shop"
        />
      ) : (<>
        <h1 className="text-3xl font-bold text-content-main mb-8">Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div></>
      )}
    </div>
  );
}
