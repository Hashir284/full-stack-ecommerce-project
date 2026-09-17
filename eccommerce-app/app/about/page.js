export const metadata = {
  title: "About Us",
  description: "The story of Mughal Store — luxury heritage e-commerce.",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:pt-11 md:py-16 max-w-3xl">
      <h1 className="text-3xl font-bold text-content-main mb-6">About Mughal Store</h1>
      <div className="prose prose-invert space-y-4 text-content-sub leading-relaxed">
        <p>
          Mughal Store is a luxury e-commerce destination inspired by the grandeur of
          Mughal heritage. We curate premium jewelry, fragrances, attars and handcrafted
          accessories that blend royal tradition with modern elegance.
        </p>
        <p>
          Every piece is chosen for quality, craftsmanship and timeless appeal — suitable
          for those who appreciate refined lifestyle products rooted in history and culture.
        </p>
        <p>
          From our carefully selected collections to secure checkout and nationwide delivery,
          we strive to offer an experience worthy of the Mughal name.
        </p>
      </div>
    </div>
  );
}
