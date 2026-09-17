import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  // Ultra-HD Black & Gold Luxury Watch Banner Image
  const heroBackgroundImage =
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1920&auto=format&fit=crop";

  return (
    <section className="relative overflow-hidden bg-black text-white border-b border-neutral-800 min-h-[520px] lg:min-h-[600px] flex items-center">
      {/* Background Image Area */}
      <div className="absolute inset-0 z-0">
        <Image
          src={heroBackgroundImage}
          alt="Luxury Watch - Mughal's Store"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right md:object-center opacity-50 filter brightness-90"
        />
        
        {/* Slightly Darker Gradient Mask for Sharp Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent" />
        
        {/* Bottom Vignette */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Main Content Area */}
      <div className="container relative z-10 mx-auto px-6 py-16 md:py-24 lg:py-28">
        <div className="max-w-4xl">
          {/* Tagline */}
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.35em] text-[#D4AF37] drop-shadow">
            STYLE MEETS QUALITY
          </p>

          {/* Heading */}
          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-tight drop-shadow-md">
            PREMIUM WATCHES{" "}
            <span className="text-[#D4AF37] bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent">
              &amp; FASHION ACCESSORIES
            </span>
          </h1>

          {/* Subtext */}
          <p className="mt-4 text-sm sm:text-base md:text-lg text-gray-200 font-medium tracking-wide drop-shadow">
            Elevate Your Style <span className="mx-2 text-[#D4AF37]">•</span> Enhance Your Personality
          </p>

          {/* CTA Button */}
          <div className="mt-8">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 rounded-md bg-[#D4AF37] px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-widest text-black shadow-xl shadow-black/50 transition-all hover:bg-[#E5C158] hover:scale-105"
            >
              SHOP NOW
              <span className="text-base">→</span>
            </Link>
          </div>

          {/* Bottom Trust Badges */}
          <div className="mt-12 flex flex-wrap items-center gap-8 border-t border-white/20 pt-6 text-xs sm:text-sm text-gray-200">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-[#D4AF37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="font-semibold drop-shadow">Premium Quality</span>
            </div>

            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-[#D4AF37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span className="font-semibold drop-shadow">Trendy Designs</span>
            </div>

            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-[#D4AF37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span className="font-semibold drop-shadow">Trusted by Thousands</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}