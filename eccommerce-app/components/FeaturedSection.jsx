'use client'
import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice, getDiscountPercent, getProductSlug, getImageUrl, hasProductDiscount } from "@/lib/utils";
import { useRouter } from "next/navigation";
import ProductImage from "./ProductImage";

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isInWishlist, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [wishLoading, setWishLoading] = useState(false);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const slug = getProductSlug(product);
  const image = getImageUrl(product.images);
  const hasDiscount = hasProductDiscount(product.price, product.discountPrice);
  const discountPct = hasDiscount
    ? getDiscountPercent(product.price, product.discountPrice)
    : 0;
  const outOfStock = !product.stock || product.stock <= 0;
  const inWish = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/wishlist");
      return;
    }
    setWishLoading(true);
    try {
      await toggle(product._id);
    } catch {
      /* */
    } finally {
      setWishLoading(false);
    }
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl bg-[#141414] border border-white/5 p-2.5 sm:p-3 transition-all duration-300 hover:border-brand-primary/40">
      <div>
        {/* Top Image Container */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#0F0F0F]">
          {/* Status Badges */}
          {hasDiscount && discountPct > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-brand-primary px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-black uppercase tracking-wider">
              -{discountPct}%
            </span>
          )}
          
          {product.isHot && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white uppercase tracking-wider">
              Hot
            </span>
          )}

          {outOfStock && (
            <span className="absolute left-2 top-2 z-10 rounded-md bg-black/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-gray-400">
              Sold out
            </span>
          )}

          {/* Heart Wishlist Icon Button */}
          <button
            type="button"
            onClick={handleWishlist}
            disabled={wishLoading}
            aria-label={inWish ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border transition ${
              inWish
                ? "border-red-500/50 bg-red-500/20 text-red-500"
                : "border-white/text-white/85 bg-black/40 text-white/85 backdrop-blur-sm hover:border-brand-primary hover:text-brand-primary"
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
              fill={inWish ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </button>

          <Link href={`/shop/products/${slug}`}>
            <ProductImage
              src={image}
              alt={product.name || "Product"}
              fill
              variant="card"
              className="object-cover transition duration-500"
            />
          </Link>
        </div>

        {/* Title & Price Info */}
        <div className="mt-3 px-0.5">
          <Link href={`/shop/products/${slug}`}>
            <h3 className="line-clamp-1 text-xs font-semibold text-white transition group-hover:text-brand-primary">
              {product.name}
            </h3>
          </Link>

          <div className="mt-1 flex items-baseline gap-1.5">
            {hasDiscount ? (
              <>
                <span className="text-xs font-bold text-brand-primary">
                  {formatPrice(product.discountPrice)}
                </span>
                <span className="text-[10px] text-gray-500 line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-xs font-bold text-brand-primary">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Wide Full-Width Gold Button (Matching Image) */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={outOfStock}
        className="mt-3 w-full rounded-md bg-brand-primary py-2 text-xs font-bold text-black transition-all hover:bg-brand-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added ? "Added!" : outOfStock ? "Out of Stock" : "Add to Cart"}
      </button>
    </article>
  );
}

export default function FeaturedSection({ featured = [], onAddToCart }) {
  // Math.random Shuffle Logic
  const randomProducts = useMemo(() => {
    if (!featured || featured.length === 0) return [];
    return [...featured]
      .sort(() => Math.random() - 0.5)
      .slice(0, 6);
  }, [featured]);

  return (
    <section className="bg-[var(--color-surface-dark,#0B0B0B)] py-16 md:py-20 text-[var(--color-text-white)] border-t border-[var(--color-border-dark)]">
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-brand-primary)]">
              <span>—</span>
              <span>OUR HANDPICKED</span>
              <span>—</span>
            </div>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--color-text-white)] md:text-4xl">
              Featured Products
            </h2>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-brand-primary)] transition-all"
          >
            <span className="border-b border-[var(--color-brand-primary)]/40 pb-0.5 group-hover:border-[var(--color-brand-primary)]">
              View All Products
            </span>
            <span className="text-base transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* 6 Grid Columns */}
        {randomProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6 md:gap-4">
            {randomProducts.map((p) => (
              <ProductCard
                key={p._id || p.id}
                product={p}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-[var(--color-text-sub)]">
            Products will appear here once available from the store.
          </p>
        )}
      </div>
    </section>
  );
}