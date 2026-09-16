import Link from "next/link";
import ProductImage from "./ProductImage";

export default function CategoryCard({ category }) {
  if (!category) return null;
  const name = category.name || category;
  const count = category.count ?? category.productCount;
  const image = category.image;

  return (
    <Link
      href={`/shop/categories/${encodeURIComponent(name)}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-card transition duration-300 hover:border-brand-primary/45"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#0D0C0A]">
        {image ? (
          <ProductImage
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            quality={80}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-surface-hover to-surface-card">
            <span className="text-5xl font-light text-brand-primary/30 uppercase tracking-widest">
              {String(name).charAt(0)}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-surface-base/20 to-transparent opacity-90" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-base font-semibold capitalize text-content-main">{name}</h3>
          {count != null && (
            <p className="mt-0.5 text-xs text-content-muted">
              {count} {count === 1 ? "item" : "items"}
            </p>
          )}
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-brand-light transition group-hover:gap-2">
            Shop now <span aria-hidden>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
