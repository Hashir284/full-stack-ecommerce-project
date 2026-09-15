import Link from "next/link";
import { getProducts, getCategories, getSpotlight } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import CategoryCard from "@/components/CategoryCard";
import ProductImage from "@/components/ProductImage";
import {
  formatPrice,
  getDiscountPercent,
  getProductSlug,
  getImageUrl,
  hasProductDiscount,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

async function fetchHomeData() {
  const [productsRes, categoriesRes, spotlightRes] = await Promise.allSettled([
    getProducts({ page: 1, limit: 8, sort: "newest" }),
    getCategories(),
    getSpotlight(),
  ]);

  const products =
    productsRes.status === "fulfilled"
      ? productsRes.value.data || productsRes.value.products || []
      : [];
  const categories =
    categoriesRes.status === "fulfilled"
      ? categoriesRes.value.data || categoriesRes.value.categories || []
      : [];
  const spotlight =
    spotlightRes.status === "fulfilled"
      ? spotlightRes.value.data || spotlightRes.value
      : null;

  return { products, categories, spotlight };
}

export default async function HomePage() {
  const { products, categories, spotlight } = await fetchHomeData();
  const featured = products.slice(0, 4);
  const newArrivals = products.slice(0, 8);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-surface-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgba(201,162,39,0.12),transparent_55%)] pointer-events-none" />
        <div className="container mx-auto grid items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-2 lg:py-28">
          <div className="relative z-10 max-w-xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-primary/35 bg-brand-soft px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-light">
              <span className="text-brand-primary">◆</span> The 2026 collection
            </span>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-content-main sm:text-5xl lg:text-[3.25rem]">
              Timeless luxury in{" "}
              <span className="gold-gradient-text">black &amp; gold.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-content-sub sm:text-lg">
              Curated jewelry, fragrances, attars and handcrafted accessories for those
              who appreciate quiet, deliberate excellence — inspired by Mughal heritage.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-base transition hover:bg-brand-light"
              >
                Shop the collection
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/shop/categories"
                className="inline-flex items-center rounded-full border border-surface-border px-6 py-3 text-sm font-medium text-content-main transition hover:border-brand-primary/50 hover:text-brand-light"
              >
                Browse categories
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-md lg:block lg:max-w-none">
            {spotlight && spotlight._id ? (
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-surface-border bg-surface-card gold-border-glow">
                <ProductImage
                  src={getImageUrl(spotlight.images)}
                  alt={spotlight.name}
                  fill
                  variant="gallery"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-base/60 via-transparent to-transparent" />
              </div>
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-3xl border border-surface-border bg-surface-card">
                <span className="text-sm text-content-muted">Mughal Store</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Shop by category ── */}
      <section className="container mx-auto px-4 py-16 md:py-20">
        <div className="mb-10 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-light">
            Departments
          </p>
          <h2 className="text-2xl font-bold text-content-main md:text-3xl">
            Shop by category
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-content-sub">
            Every collection assembled with an obsessive eye for materials and finish.
          </p>
        </div>
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-5">
            {categories.slice(0, 8).map((cat) => (
              <CategoryCard key={cat.name || cat._id} category={cat} />
            ))}
          </div>
        ) : (
          <p className="text-center text-content-sub">Categories will appear when available.</p>
        )}
      </section>

      {/* ── Featured ── */}
      <section className="border-t border-surface-border bg-surface-card/30">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-light">
              Premium collection
            </p>
            <h2 className="text-2xl font-bold text-content-main md:text-3xl">
              Featured <span className="gold-gradient-text">pieces</span>
            </h2>
            <p className="mt-2 text-sm text-content-sub">
              Timeless style · Superior quality · Built for you
            </p>
            <div className="mx-auto mt-4 h-0.5 w-12 rounded-full bg-brand-primary" />
          </div>

          {featured.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
                {featured.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-surface-border px-6 py-2.5 text-sm font-medium text-content-main transition hover:border-brand-primary hover:text-brand-light"
                >
                  View all products
                  <span aria-hidden>→</span>
                </Link>
              </div>
            </>
          ) : (
            <p className="text-center text-content-sub py-8">
              Products will appear here once available from the store.
            </p>
          )}
        </div>
      </section>

      {/* ── Spotlight ── */}
      {spotlight && spotlight._id && (
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="overflow-hidden rounded-3xl border border-surface-border bg-surface-card">
            <div className="grid md:grid-cols-2">
              <div className="relative aspect-square bg-[#0D0C0A] md:aspect-auto md:min-h-[420px]">
                <ProductImage
                  src={getImageUrl(spotlight.images)}
                  alt={spotlight.name}
                  fill
                  variant="gallery"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-12 lg:p-14">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-light">
                  In the spotlight
                </p>
                {spotlight.brand && (
                  <p className="mb-1 text-xs uppercase tracking-wider text-content-muted">
                    {spotlight.brand}
                  </p>
                )}
                <h3 className="text-2xl font-bold text-content-main md:text-3xl">
                  {spotlight.name}
                </h3>
                {spotlight.description && (
                  <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-content-sub">
                    {spotlight.description}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-baseline gap-3">
                  {hasProductDiscount(spotlight.price, spotlight.discountPrice) ? (
                    <>
                      <span className="text-2xl font-bold text-content-main">
                        {formatPrice(spotlight.discountPrice)}
                      </span>
                      <span className="text-content-muted line-through">
                        {formatPrice(spotlight.price)}
                      </span>
                      <span className="text-xs font-semibold text-accent-danger">
                        -
                        {getDiscountPercent(
                          spotlight.price,
                          spotlight.discountPrice
                        )}
                        %
                      </span>
                    </>
                  ) : (
                    <span className="text-2xl font-bold text-content-main">
                      {formatPrice(spotlight.price)}
                    </span>
                  )}
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={`/shop/products/${getProductSlug(spotlight)}`}
                    className="inline-flex rounded-full bg-brand-primary px-6 py-2.5 text-sm font-semibold text-surface-base hover:bg-brand-light"
                  >
                    Add to bag
                  </Link>
                  <Link
                    href={`/shop/products/${getProductSlug(spotlight)}`}
                    className="inline-flex rounded-full border border-surface-border px-6 py-2.5 text-sm font-medium text-content-main hover:border-brand-primary hover:text-brand-light"
                  >
                    View details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── New arrivals ── */}
      <section className="border-t border-surface-border">
        <div className="container mx-auto px-4 py-16 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-brand-light">
                Just landed
              </p>
              <h2 className="text-2xl font-bold text-content-main md:text-3xl">
                New arrivals
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-sm font-semibold uppercase tracking-wider text-brand-light hover:underline"
            >
              View all →
            </Link>
          </div>
          {newArrivals.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={`new-${p._id}`} product={p} />
              ))}
            </div>
          ) : (
            <p className="text-center text-content-sub py-8">No new arrivals yet.</p>
          )}
        </div>
      </section>

      {/* ── Why us ── */}
      <section className="border-t border-surface-border bg-surface-card/40">
        <div className="container mx-auto px-4 py-16">
          <h2 className="mb-12 text-center text-2xl font-bold text-content-main">
            Why choose Mughal Store
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Authentic heritage",
                desc: "Designs rooted in Mughal artistry and royal tradition.",
              },
              {
                title: "Premium quality",
                desc: "Curated jewelry, fragrances and handcrafted accessories.",
              },
              {
                title: "Secure checkout",
                desc: "Server-side price & stock validation on every order.",
              },
              {
                title: "Nationwide delivery",
                desc: "Reliable shipping across Pakistan with care.",
              },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-brand-primary/30 bg-brand-soft text-brand-light">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="mb-2 font-semibold text-content-main">{item.title}</h3>
                <p className="text-sm text-content-sub">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="container mx-auto px-4 py-16">
        <div className="rounded-3xl border border-brand-primary/25 bg-gradient-to-br from-surface-card to-surface-hover/40 px-6 py-12 text-center md:px-12">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-light">
            Newsletter
          </p>
          <h2 className="text-2xl font-bold text-content-main">
            Stay in the circle of royalty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-content-sub">
            Exclusive drops, heritage stories and member offers.
          </p>
          <form className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" action="#">
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 rounded-full border border-surface-border bg-surface-base px-5 py-3 text-sm text-content-main placeholder:text-content-muted focus:border-brand-primary focus:outline-none"
              aria-label="Email for newsletter"
            />
            <button
              type="submit"
              className="rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-base transition hover:bg-brand-light"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
