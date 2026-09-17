import Link from "next/link";
import ProductCard from "./ProductCard";

export default function FeaturedSection({ featured = [] }) {
  return (
    <section className="bg-[#0D0D0D] py-16 md:py-20 text-white border-t border-white/5">
      <div className="container mx-auto px-4">
        {/* Header Layout (Left Titles & Right View All Link) */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              <span>—</span>
              <span>OUR HANDPICKED</span>
              <span>—</span>
            </div>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Featured Products
            </h2>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4AF37] transition-all hover:text-[#E3C45A]"
          >
            <span className="border-b border-[#D4AF37]/40 pb-0.5 group-hover:border-[#D4AF37]">
              View All Products
            </span>
            <span className="text-base transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* 6 Columns Grid Matching Image */}
        {featured.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 md:gap-4">
            {featured.slice(0, 6).map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-gray-500">
            Products will appear here once available from the store.
          </p>
        )}
      </div>
    </section>
  );
}