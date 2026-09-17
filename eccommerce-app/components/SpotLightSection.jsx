"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { formatPrice, getDiscountPercent, getProductSlug, getImageUrl, hasProductDiscount } from "@/lib/utils";
import ProductImage from "./ProductImage";

export default function SpotlightSection({ spotlight }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (!spotlight || !spotlight._id) return null;

  const slug = getProductSlug(spotlight);
  const imageUrl = getImageUrl(spotlight.images);
  const hasDiscount = hasProductDiscount(spotlight.price, spotlight.discountPrice);
  const discountPct = hasDiscount ? getDiscountPercent(spotlight.price, spotlight.discountPrice) : 0;
  const isOutOfStock = !spotlight.stock || spotlight.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(spotlight, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <section className="container mx-auto px-4 py-12 md:py-16">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#141414] shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Image Box */}
          <div className="relative aspect-square w-full overflow-hidden bg-[#0D0C0A] md:aspect-auto md:min-h-[440px]">
            {/* Badges */}
            <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">
              {hasDiscount && discountPct > 0 && (
                <span className="rounded-full bg-brand-primary px-3 py-1 text-xs font-bold text-black uppercase tracking-wider shadow-md">
                  -{discountPct}% OFF
                </span>
              )}
              {isOutOfStock && (
                <span className="rounded-md bg-black/80 px-2.5 py-1 text-xs font-semibold text-content-sub uppercase tracking-wide border border-white/10">
                  Out of Stock
                </span>
              )}
            </div>

            <Link href={`/shop/products/${slug}`} className="block h-full w-full">
              <ProductImage
                src={imageUrl}
                alt={spotlight.name || "Spotlight Product"}
                fill
                variant="gallery"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </Link>
          </div>

          {/* Product Details Content */}
          <div className="flex flex-col justify-center p-6 sm:p-8 md:p-12 lg:p-14">
            
            {/* Tagline */}
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-primary">
              <span className="h-0.5 w-6 bg-brand-primary/60"></span>
              <span>IN THE SPOTLIGHT</span>
            </div>

            {spotlight.brand && (
              <p className="mb-1 text-xs uppercase tracking-wider text-content-sub/80 font-medium">
                {spotlight.brand}
              </p>
            )}

            <Link href={`/shop/products/${slug}`}>
              <h3 className="text-2xl font-extrabold text-white transition-colors hover:text-brand-primary md:text-3xl lg:text-4xl">
                {spotlight.name}
              </h3>
            </Link>

            {spotlight.description && (
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-content-sub">
                {spotlight.description}
              </p>
            )}

            {/* Price Box */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-2xl sm:text-3xl font-extrabold text-brand-primary">
                    {formatPrice(spotlight.discountPrice)}
                  </span>
                  <span className="text-sm sm:text-base text-content-sub/60 line-through">
                    {formatPrice(spotlight.price)}
                  </span>
                </>
              ) : (
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-primary">
                  {formatPrice(spotlight.price)}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-brand-primary px-7 py-3 text-sm font-bold text-black transition-all hover:bg-brand-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {added ? "Added to Bag!" : isOutOfStock ? "Out of Stock" : "Add to Bag"}
              </button>

              <Link
                href={`/shop/products/${slug}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-7 py-3 text-sm font-semibold text-white transition-all hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary"
              >
                View Details
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}