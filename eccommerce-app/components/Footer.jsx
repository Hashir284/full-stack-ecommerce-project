"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const footerLinks = {
  Company: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/shop/categories", label: "Shop by Category" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms & Conditions" },
  ],
};

export default function Footer() {
  const pathname = usePathname();

  // Auth pages: no footer (cleaner signup/login, no layout jump)
  if (pathname?.startsWith("/auth")) return null;

  return (
    <footer className="mt-auto border-t border-surface-border bg-surface-card hidden lg:block">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <Link href="/" className="text-xl font-bold tracking-tight text-content-main">
              MUGHAL <span className="gold-gradient-text">STORE</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-content-sub max-w-xs">
              Luxury Mughal heritage e-commerce. Premium jewelry, fragrances, attars and
              handcrafted accessories inspired by royal tradition.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-content-main mb-4">
                {title}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-content-sub transition hover:text-brand-light"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-surface-border pt-8 sm:flex-row">
          <p className="text-xs text-content-muted">
            © {new Date().getFullYear()} Mughal Store. All rights reserved.
          </p>
          <p className="text-xs text-content-muted">
            Dispatched from Orangi Town, Sector 8, Karachi
          </p>
        </div>
      </div>
    </footer>
  );
}
