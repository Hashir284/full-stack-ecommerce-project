"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getProduct, getProducts } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  formatPrice,
  getDiscountPercent,
  getImageUrl,
  hasProductDiscount,
} from "@/lib/utils";
import QuantitySelector from "@/components/QuantitySelector";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import Button from "@/components/Button";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        // Route param is always product _id
        const productId = slug;
        let p = null;

        try {
          const res = await getProduct(productId);
          const candidate = res.data?.product || res.data || res.product || res;
          if (candidate && candidate._id === productId) p = candidate;
        } catch {
          p = null;
        }

        if (!p || !p._id) {
          const list = await getProducts({ page: 1, limit: 100 });
          const items = list.data || list.products || [];
          p = items.find((item) => item._id === productId) || null;
        }

        if (!p || !p._id) throw new Error("Product not found");

        setProduct(p);
        setActiveImg(0);
        setQty(1);

        if (p.category) {
          try {
            const rel = await getProducts({ category: p.category, limit: 4 });
            const items = (rel.data || []).filter((x) => x._id !== p._id);
            setRelated(items.slice(0, 4));
          } catch {
            setRelated([]);
          }
        }
      } catch (err) {
        setError(err.message || "Product not found");
      } finally {
        setLoading(false);
      }
    }
    if (slug) load();
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 md:pt-6 py-8 md:py-12 animate-pulse">
        <div className="mb-6 h-4 w-48 rounded bg-surface-hover" />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-surface-card border border-surface-border" />
          <div className="space-y-4 py-2">
            <div className="h-3 w-24 rounded bg-surface-hover" />
            <div className="h-8 w-3/4 rounded bg-surface-hover" />
            <div className="h-6 w-32 rounded bg-surface-hover" />
            <div className="h-4 w-full rounded bg-surface-hover" />
            <div className="h-4 w-5/6 rounded bg-surface-hover" />
            <div className="h-4 w-2/3 rounded bg-surface-hover" />
            <div className="flex gap-3 pt-4">
              <div className="h-10 w-28 rounded-lg bg-surface-hover" />
              <div className="h-10 w-32 rounded-lg bg-surface-hover" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <ErrorState
        title="Product not found"
        message={error || "This product may have been removed."}
        onRetry={() => router.push("/shop")}
      />
    );
  }

  const images = Array.isArray(product.images) && product.images.length
    ? product.images
    : ["/placeholder-product.svg"];
  const hasDiscount = hasProductDiscount(product.price, product.discountPrice);
  const outOfStock = !product.stock || product.stock <= 0;
  const inWish = isInWishlist(product._id);

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleWish = async () => {
    if (!isAuthenticated) {
      router.push("/auth/login?redirect=/shop/products/" + slug);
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
    <div className="container mx-auto px-4 md:pt-6 py-8 md:py-12">
      <nav className="mb-6 text-sm text-content-muted">
        <Link href="/shop" className="hover:text-brand-light">
          Shop
        </Link>
        <span className="mx-2">/</span>
        {product.category && (
          <>
            <Link
              href={`/shop/categories/${encodeURIComponent(product.category)}`}
              className="hover:text-brand-light capitalize"
            >
              {product.category}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-content-sub">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-surface-border bg-surface-card">
            <ProductImage
              src={getImageUrl(images, activeImg)}
              alt={product.name}
              fill
              variant="gallery"
              className="object-cover"
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    activeImg === i
                      ? "border-brand-primary"
                      : "border-surface-border"
                  }`}
                >
                  <ProductImage
                    src={img}
                    alt=""
                    fill
                    variant="thumb"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <p className="text-xs uppercase tracking-wider text-content-muted mb-2">
              {product.brand}
            </p>
          )}
          <h1 className="text-3xl font-bold text-content-main mb-3">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3 mb-4">
            {hasDiscount ? (
              <>
                <span className="text-2xl font-bold text-brand-light">
                  {formatPrice(product.discountPrice)}
                </span>
                <span className="text-lg text-content-muted line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="rounded bg-accent-danger-soft px-2 py-0.5 text-xs font-semibold text-accent-danger">
                  -{getDiscountPercent(product.price, product.discountPrice)}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-content-main">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-content-sub mb-6">
            {product.sku && <span>SKU: {product.sku}</span>}
            {product.category && (
              <span className="capitalize">Category: {product.category}</span>
            )}
            <span
              className={
                outOfStock ? "text-accent-danger" : "text-accent-success"
              }
            >
              {outOfStock ? "Out of Stock" : `In Stock (${product.stock})`}
            </span>
          </div>

          {product.description && (
            <p className="text-content-sub leading-relaxed mb-8 whitespace-pre-line">
              {product.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 mb-6">
            <QuantitySelector
              value={qty}
              max={product.stock || 1}
              onChange={setQty}
              disabled={outOfStock}
            />
            <Button
              onClick={handleAdd}
              disabled={outOfStock}
              className="min-w-[140px]"
            >
              {added ? "Added to Cart" : "Add to Cart"}
            </Button>
            <Button
              variant="outline"
              onClick={handleWish}
              loading={wishLoading}
              aria-label="Wishlist"
            >
              {inWish ? "Wishlisted" : "Wishlist"}
            </Button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-surface-border pt-12">
          <h2 className="text-xl font-bold text-content-main mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
