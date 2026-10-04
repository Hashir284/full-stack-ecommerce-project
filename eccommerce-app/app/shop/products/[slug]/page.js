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
import ErrorState from "@/components/ErrorState";
import Button from "@/components/Button";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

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
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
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
      <div className="max-w-[1450px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 animate-pulse">
        <div className="mb-6 h-4 w-48 rounded bg-surface-hover" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 aspect-square w-full rounded-2xl bg-surface-card border border-surface-border" />
          <div className="lg:col-span-7 space-y-4 py-2">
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

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : ["/placeholder-product.svg"];

  const hasDiscount = hasProductDiscount(product.price, product.discountPrice);
  const outOfStock = !product.stock || product.stock <= 0;
  const inWish = isInWishlist(product._id);

  const handleNextImage = () => {
    setActiveImg((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePrevImage = () => {
    setActiveImg((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(product, qty);
    router.push("/cart");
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
    <div className="max-w-[1450px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:pt-5.5 md:py-10.5">
      {/* Breadcrumb Navigation */}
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

      {/* Main Grid: 5 Columns Image + 7 Columns Details */}
      <div className="grid gap-8 lg:gap-12 grid-cols-1 lg:grid-cols-12 items-start">
        
        {/* Gallery Section */}
        <div className="lg:col-span-5 w-full space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-md border border-surface-border bg-surface-card shadow-sm">
            <ProductImage
              key={activeImg}
              src={getImageUrl(images, activeImg)}
              alt={product.name}
              fill
              variant="gallery"
              className="object-cover cursor-pointer"
              priority
              onClick={() => setIsLightboxOpen(true)}
            />

            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="absolute top-4 right-4 z-10 rounded-full bg-slate-900/80 p-2 text-white backdrop-blur-sm hover:bg-slate-900"
              title="Open Fullscreen"
            >
              <Maximize2 size={16} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 z-10 -mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-sm hover:bg-slate-900"
                  aria-label="Previous Image"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 z-10 -mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-sm hover:bg-slate-900"
                  aria-label="Next Image"
                >
                  <ChevronRight size={20} />
                </button>

                <span className="absolute bottom-3 right-3 z-10 rounded-md bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {activeImg + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`relative w-16 sm:h-20 h-16 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImg === i
                      ? "border-brand-primary opacity-100"
                      : "border-surface-border opacity-50 hover:opacity-100"
                  }`}
                >
                  <ProductImage
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    fill
                    variant="thumb"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="lg:col-span-7">
          {product.brand && (
            <p className="text-xs uppercase tracking-wider text-content-muted mb-2 font-semibold">
              {product.brand}
            </p>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold text-content-main mb-3 leading-tight">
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

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-content-sub mb-6 border-y border-surface-border py-3">
            {product.sku && (
              <span>
                <strong className="text-content-main">SKU:</strong> {product.sku}
              </span>
            )}
            {product.category && (
              <span className="capitalize">
                <strong className="text-content-main">Category:</strong> {product.category}
              </span>
            )}
            <span
              className={
                outOfStock ? "text-accent-danger font-medium" : "text-accent-success font-medium"
              }
            >
              {outOfStock ? "Out of Stock" : `In Stock (${product.stock})`}
            </span>
          </div>

          {product.description && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-content-main mb-2">Description</h3>
              <p className="text-content-sub leading-relaxed whitespace-pre-line text-sm">
                {product.description}
              </p>
            </div>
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
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="min-w-[110px] bg-brand-primary text-white hover:bg-brand-dark"
            >
              Buy Now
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

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-1 border-t border-surface-border pt-12">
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

      {/* Fullscreen HD Zoom Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-5 right-5 z-50 rounded-full bg-slate-800/80 p-3 text-white hover:bg-red-600"
          >
            <X size={24} />
          </button>

          <div className="relative flex h-full w-full max-w-6xl items-center justify-center">
            <ProductImage
              key={activeImg}
              src={getImageUrl(images, activeImg)}
              alt={product.name}
              fill
              variant="gallery"
              className="max-h-[90vh] max-w-full object-contain"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 text-white hover:bg-indigo-600"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 text-white hover:bg-indigo-600"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}