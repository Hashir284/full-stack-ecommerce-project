"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice, getDiscountPercent, getProductSlug, getImageUrl, hasProductDiscount } from "@/lib/utils";
import { useRouter } from "next/navigation";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }) {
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
    <article className="group relative flex flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-surface-border bg-surface-card transition duration-300 hover:border-brand-primary/50 hover:shadow-[0_0_0_1px_rgba(201,162,39,0.2),0_12px_40px_rgba(0,0,0,0.4)]">
      <Link
        href={`/shop/products/${slug}`}
        className="relative block aspect-[4/5] sm:aspect-square overflow-hidden bg-[#0D0C0A]"
      >
        {hasDiscount && discountPct > 0 && (
          <span className="absolute left-1.5 top-1.5 sm:left-3 sm:top-3 z-10 rounded-full bg-accent-danger px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[11px] font-bold text-white">
            -{discountPct}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-1.5 top-1.5 sm:left-3 sm:top-3 z-10 rounded-md bg-surface-base/90 px-1.5 py-0.5 sm:px-2 sm:py-1 text-[8px] sm:text-[10px] font-semibold uppercase tracking-wide text-content-sub">
            Sold out
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishLoading}
          aria-label={inWish ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-1.5 top-1.5 sm:right-3 sm:top-3 z-10 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition ${
            inWish
              ? "border-accent-danger/40 bg-accent-danger-soft text-accent-danger"
              : "border-surface-border/80 bg-surface-base/70 text-content-sub backdrop-blur-sm hover:border-brand-primary hover:text-brand-light"
          }`}
        >
          <svg
            className="h-4 w-4"
            fill={inWish ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>

        <ProductImage
          src={image}
          alt={product.name || "Product"}
          fill
          variant="card"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-2 sm:p-4 pt-2 sm:pt-3">
        {product.brand && (
          <p className="mb-0.5 text-[8px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-light/80 truncate">
            {product.brand}
          </p>
        )}
        <Link href={`/shop/products/${slug}`}>
          <h3 className="line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] text-[11px] sm:text-sm font-medium leading-snug text-content-main transition group-hover:text-brand-light">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 hidden sm:flex gap-0.5 text-brand-primary" aria-hidden>
          {[1, 2, 3, 4, 5].map((i) => (
            <svg key={i} className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-1.5 pt-2 sm:pt-3">
          <div className="min-w-0">
            {hasDiscount ? (
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-0 sm:gap-1.5">
                <span className="text-xs sm:text-base font-semibold text-content-main truncate">
                  {formatPrice(product.discountPrice)}
                </span>
                <span className="text-[10px] sm:text-xs text-content-muted line-through truncate">
                  {formatPrice(product.price)}
                </span>
              </div>
            ) : (
              <span className="text-xs sm:text-base font-semibold text-content-main truncate">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock}
            aria-label={added ? "Added" : "Add to cart"}
            className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary text-surface-base transition hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            {added ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
