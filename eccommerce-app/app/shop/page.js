"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getProducts, getCategories } from "@/lib/api";
import ProductGrid from "@/components/ProductGrid";
import LoadingSpinner from "@/components/LoadingSpinner";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "name_asc", label: "Name: A → Z" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const page = Number(searchParams.get("page") || 1);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "newest";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const availability = searchParams.get("availability") || "";

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === "" || v == null) params.delete(k);
      else params.set(k, String(v));
    });
    if (!updates.page) params.set("page", "1");
    router.push(`/shop?${params.toString()}`);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 12,
        search: search || undefined,
        category: category || undefined,
        sort: sort || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        availability: availability || undefined,
      };
      const res = await getProducts(params);
      setProducts(res.data || res.products || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, sort, minPrice, maxPrice, availability]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || res.categories || []))
      .catch(() => {});
  }, []);

  return (
    <div className="container mx-auto px-4 md:pt-5 py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-content-main">
          {search ? `Search: “${search}”` : "Shop"}
        </h1>
        <p className="mt-1 text-content-sub">
          {pagination.total != null ? `${pagination.total} products` : "Browse our collection"}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters */}
        <aside className="lg:w-64 shrink-0 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-content-muted mb-2">
              Search
            </label>
            <input
              type="search"
              defaultValue={search}
              onKeyDown={(e) => {
                if (e.key === "Enter") updateParams({ search: e.target.value, page: 1 });
              }}
              placeholder="Search..."
              className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-content-muted mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => updateParams({ category: e.target.value })}
              className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} {c.count != null ? `(${c.count})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-content-muted mb-2">
              Price range (PKR)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                defaultValue={minPrice}
                onBlur={(e) => updateParams({ minPrice: e.target.value })}
                className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max"
                defaultValue={maxPrice}
                onBlur={(e) => updateParams({ maxPrice: e.target.value })}
                className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-content-muted mb-2">
              Availability
            </label>
            <select
              value={availability}
              onChange={(e) => updateParams({ availability: e.target.value })}
              className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
            >
              <option value="">Any</option>
              <option value="in_stock">In stock</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-content-muted mb-2">
              Sort by
            </label>
            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="w-full rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-sm text-content-main focus:border-brand-primary focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {(search || category || minPrice || maxPrice || availability) && (
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="text-sm text-brand-light hover:underline"
            >
              Clear filters
            </button>
          )}
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          <ProductGrid
            products={products}
            loading={loading}
            error={error}
            onRetry={fetchData}
            emptyTitle={search ? "No results found" : "No products yet"}
            emptyDescription={
              search
                ? "Try a different search term or clear filters."
                : "Check back soon for new arrivals."
            }
          />

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
                className="rounded-lg border border-surface-border px-4 py-2 text-sm disabled:opacity-40 hover:bg-surface-hover"
              >
                Previous
              </button>
              <span className="text-sm text-content-sub px-3">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParams({ page: page + 1 })}
                className="rounded-lg border border-surface-border px-4 py-2 text-sm disabled:opacity-40 hover:bg-surface-hover"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
