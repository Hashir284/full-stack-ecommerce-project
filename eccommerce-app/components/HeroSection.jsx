import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Tag, Users } from "lucide-react";

export default function HeroSection({ spotlight }) {
  // Direct Unsplash High-Resolution Luxury Watch Image URL
  const heroBackgroundImage =
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1920&auto=format&fit=crop";

  return (
    <section className="relative overflow-hidden bg-black text-white border-b border-surface-border min-h-[520px] flex items-center">
      {/* Background Image Container */}
      <div className="absolute inset-0 z-0">
        <Image
          src={heroBackgroundImage}
          alt="Luxury Watch - Mughal's Store"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right md:object-center opacity-40 filter brightness-75"
        />
        {/* Dark Gradient for Text Visibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-6 py-16 md:py-24 lg:py-28">
        <div className="max-w-2xl">
          {/* Tagline */}
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.25em] text-[#d4af37]">
            STYLE MEETS QUALITY
          </p>

          {/* Heading */}
          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-tight">
            PREMIUM WATCHES <br />
            <span className="text-[#d4af37] bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa7c11] bg-clip-text text-transparent">
              &amp; FASHION ACCESSORIES
            </span>
          </h1>

          {/* Subtext */}
          <p className="mt-4 text-sm sm:text-base md:text-lg text-gray-300 font-light tracking-wide">
            Elevate Your Style <span className="mx-2 text-[#d4af37]">•</span> Enhance Your Personality
          </p>

          {/* Call to Action Button */}
          <div className="mt-8">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 rounded-md bg-[#d4af37] px-7 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-lg transition-all hover:bg-[#b59226] hover:scale-105"
            >
              SHOP NOW
              <span className="text-lg">→</span>
            </Link>
          </div>

          {/* Bottom Badges */}
          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-xs sm:text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#d4af37]" />
              <span>Premium Quality</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-[#d4af37]" />
              <span>Trendy Designs</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#d4af37]" />
              <span>Trusted by Thousands</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}