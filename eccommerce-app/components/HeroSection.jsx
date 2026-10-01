import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-black text-white border-b border-neutral-800 min-h-[520px] lg:min-h-[600px] flex items-center">
      {/* Background Image Area for Desktop */}
      <div className="absolute inset-0 z-0 hidden md:block">
        <Image
          src="/desktophero.jpeg"
          alt="Mughal's Store Desktop Hero"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter brightness-90"
        />
      </div>

      {/* Background Image Area for Mobile */}
      <div className="absolute inset-0 z-0 block md:hidden">
        <Image
          src="/mobilehero.jpeg"
          alt="Mughal's Store Mobile Hero"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter brightness-90"
        />
      </div>

      {/* Optional Dark Overlay for better contrast if needed */}
      <div className="absolute inset-0 z-0 bg-black/30" />

      {/* Main Content Area */}
      <div className="container relative z-10 mx-auto px-6 py-16 md:py-24 lg:py-28 flex flex-col items-center text-center">
        <div className="max-w-4xl">
          {/* Tagline */}
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.35em] text-[#D4AF37] drop-shadow">
            FASHION • WATCHES • ACCESSORIES
          </p>

          {/* Heading */}
          <h1 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-tight drop-shadow-md">
            TIMELESS STYLE{" "}
          </h1>

          {/* Subtext */}
          <p className="mt-4 text-sm sm:text-base md:text-lg text-gray-200 font-medium tracking-wide drop-shadow">
            Premium Watches &amp; Fashion Accessories
          </p>

          {/* CTA Button */}
          <div className="mt-8 flex justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 rounded-md border border-[#D4AF37] px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-widest text-[#D4AF37] shadow-xl shadow-black/50 transition-all hover:bg-[#D4AF37] hover:text-black"
            >
              SHOP NOW
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}