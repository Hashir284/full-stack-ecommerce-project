'use client';

import { useRef, useMemo } from "react";
import Link from "next/link";
import { ProductCard } from "./FeaturedSection";

export default function NewArrivalsSection({ newArrivals = [] }) {
  const scrollContainerRef = useRef(null);

  // Math.random Shuffle Logic
  const randomizedArrivals = useMemo(() => {
    if (!newArrivals || newArrivals.length === 0) return [];
    return [...newArrivals].sort(() => Math.random() - 0.5);
  }, [newArrivals]);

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
              <span>JUST LANDED</span>
              <span>—</span>
            </div>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-[var(--color-text-white)] md:text-4xl">
              New Arrivals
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
            {randomizedArrivals.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scroll("left")}
                  aria-label="Previous products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-all hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-black active:scale-95"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => scroll("right")}
                  aria-label="Next products"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-white transition-all hover:border-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)] hover:text-black active:scale-95"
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
        {randomizedArrivals.length > 0 ? (
          <div
            ref={scrollContainerRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {randomizedArrivals.map((p) => (
              <div
                key={`new-${p._id || p.id}`}
                className="w-[calc(50%-6px)] flex-shrink-0 sm:w-[calc(33.333%-11px)] md:w-[calc(25%-12px)] lg:w-[calc(16.666%-14px)]"
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-[var(--color-text-sub)]">
            New products will appear here once available from the store.
          </p>
        )}

      </div>
    </section>
  );
}