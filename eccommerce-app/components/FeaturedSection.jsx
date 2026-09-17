'use client';

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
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
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl bg-[var(--color-card-dark,#161616)] border border-white/5 p-2.5 sm:p-3 transition-all duration-300 hover:border-[var(--color-brand-primary)]/40">
      <div>
        {/* Top Image Container */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#0F0F0F]">
          {/* Status Badges */}
          {hasDiscount && discountPct > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-[var(--color-brand-primary)] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-black uppercase tracking-wider">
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
                : "border-white/20 bg-black/40 text-white/85 backdrop-blur-sm hover:border-[var(--color-brand-primary)] hover:text-[var(--color-brand-primary)]"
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
            <h3 className="line-clamp-1 text-xs font-semibold text-white transition group-hover:text-[var(--color-brand-primary)]">
              {product.name}
            </h3>
          </Link>

          <div className="mt-1 flex items-baseline gap-1.5">
            {hasDiscount ? (
              <>
                <span className="text-xs font-bold text-[var(--color-brand-primary)]">
                  {formatPrice(product.discountPrice)}
                </span>
                <span className="text-[10px] text-gray-500 line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-xs font-bold text-[var(--color-brand-primary)]">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Wide Full-Width Gold Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={outOfStock}
        className="mt-3 w-full rounded-md bg-[var(--color-brand-primary)] py-2 text-xs font-bold text-black transition-all hover:bg-[var(--color-brand-hover)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added ? "Added!" : outOfStock ? "Out of Stock" : "Add to Cart"}
      </button>
    </article>
  );
}

export default function FeaturedSection({ featured = [], onAddToCart }) {
  const scrollContainerRef = useRef(null);

  const randomProducts = useMemo(() => {
    if (!featured || featured.length === 0) return [];
    return [...featured].sort(() => Math.random() - 0.5);
  }, [featured]);

  // Scroll handler function
  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="bg-[var(--color-surface-dark,#0B0B0B)] py-16 md:py-20 text-[var(--color-text-white)] border-t border-[var(--color-border-dark)]">
      <div className="container mx-auto px-4">
        
        {/* Header Section */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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

          <div className="flex items-center gap-4">
            {/* View All Link */}
            <Link
              href="/shop"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-brand-primary)] transition-all"
            >
              <span className="border-b border-[var(--color-brand-primary)]/40 pb-0.5 group-hover:border-[var(--color-brand-primary)]">
                View All
              </span>
              <span className="text-base transition-transform group-hover:translate-x-1">→</span>
            </Link>

            {/* Carousel Navigation Buttons */}
            {randomProducts.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scroll("left")}
                  aria-label="Previous products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#161616] text-white transition-all hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-black active:scale-95"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => scroll("right")}
                  aria-label="Next products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#161616] text-white transition-all hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-black active:scale-95"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Products Carousel Grid */}
        {randomProducts.length > 0 ? (
          <div
            ref={scrollContainerRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {randomProducts.map((p) => (
              <div
                key={p._id || p.id}
                className="w-[calc(50%-6px)] flex-shrink-0 sm:w-[calc(33.333%-11px)] md:w-[calc(25%-12px)] lg:w-[calc(16.666%-14px)]"
              >
                <ProductCard
                  product={p}
                  onAddToCart={onAddToCart}
                />
              </div>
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