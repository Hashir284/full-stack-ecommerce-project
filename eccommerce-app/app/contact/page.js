"use client";

import { useEffect, useState } from "react";
import ContactForm from "@/components/ContactForm";
import { Mail, Phone, Clock, MessageSquare } from "lucide-react";
import { getStoreSettings } from "@/lib/api";

export default function ContactPage() {
  const [store, setStore] = useState({
    storeName: "Mughal Store",
    storeEmail: "",
    primaryPhone: "",
    secondaryPhone: "",
    whatsappOne: "",
    whatsappTwo: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getStoreSettings();
        const storeData = response?.data || response; 
        if (storeData) {
          setStore(storeData);
        }
      } catch (err) {
        console.error("Failed to load store settings", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const getWhatsAppLink = (number) => {
    if (!number) return "#";
    const cleaned = number.replace(/[^0-9]/g, "");
    return `https://wa.me/${cleaned}`;
  };

  // Jab tak data load ho raha hai, poore page ka skeleton show hoga
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 md:pt-9 md:py-14 animate-pulse">
        <div className="mx-auto max-w-5xl">
          {/* Header Skeleton */}
          <div className="mb-12 text-center">
            <div className="h-3 w-24 bg-surface-border/40 rounded mx-auto mb-2"></div>
            <div className="h-9 w-48 bg-surface-border/40 rounded mx-auto mb-3"></div>
            <div className="h-4 w-72 bg-surface-border/40 rounded mx-auto"></div>
          </div>

          <div className="grid gap-10 lg:grid-cols-5">
            {/* Left Details Panel Skeleton */}
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-surface-border bg-surface-card p-6 space-y-5">
                <div className="h-4 w-20 bg-surface-border/40 rounded mb-4"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
              </div>
            </div>

            {/* Right Form Skeleton */}
            <div className="rounded-2xl border border-surface-border bg-surface-card p-6 md:p-8 lg:col-span-3 space-y-5">
              <div className="h-6 w-36 bg-surface-border/40 rounded mb-6"></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="h-12 bg-surface-border/40 rounded"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="h-12 bg-surface-border/40 rounded"></div>
                <div className="h-12 bg-surface-border/40 rounded"></div>
              </div>
              <div className="h-32 bg-surface-border/40 rounded"></div>
              <div className="h-11 w-36 bg-surface-border/40 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:pt-9 md:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-brand-light">
            Get in touch
          </p>
          <h1 className="text-3xl font-bold text-content-main md:text-4xl">
            Contact us
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-content-sub">
            Product questions, orders, or partnerships — we respond during business hours.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-5">
          {/* Store Contact Information Panel */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-surface-border bg-surface-card p-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-light">
                Details
              </h2>

              <ul className="space-y-4 text-sm">
                {store.storeEmail && (
                  <li className="flex items-start gap-3">
                    <Mail size={18} className="mt-0.5 text-brand-light shrink-0" />
                    <div>
                      <p className="text-content-muted">Email</p>
                      <a
                        href={`mailto:${store.storeEmail}`}
                        className="font-medium text-content-main hover:text-brand-light transition-colors"
                      >
                        {store.storeEmail}
                      </a>
                    </div>
                  </li>
                )}

                {store.primaryPhone && (
                  <li className="flex items-start gap-3">
                    <Phone size={18} className="mt-0.5 text-brand-light shrink-0" />
                    <div>
                      <p className="text-content-muted">Primary Phone</p>
                      <a
                        href={`tel:${store.primaryPhone}`}
                        className="font-medium text-content-main hover:text-brand-light transition-colors"
                      >
                        {store.primaryPhone}
                      </a>
                    </div>
                  </li>
                )}

                {store.secondaryPhone && (
                  <li className="flex items-start gap-3">
                    <Phone size={18} className="mt-0.5 text-brand-light shrink-0" />
                    <div>
                      <p className="text-content-muted">Secondary Phone</p>
                      <a
                        href={`tel:${store.secondaryPhone}`}
                        className="font-medium text-content-main hover:text-brand-light transition-colors"
                      >
                        {store.secondaryPhone}
                      </a>
                    </div>
                  </li>
                )}

                {store.whatsappOne && (
                  <li className="flex items-start gap-3">
                    <MessageSquare size={18} className="mt-0.5 text-emerald-500 shrink-0" />
                    <div>
                      <p className="text-content-muted">WhatsApp 1</p>
                      <a
                        href={getWhatsAppLink(store.whatsappOne)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {store.whatsappOne}
                      </a>
                    </div>
                  </li>
                )}

                {store.whatsappTwo && (
                  <li className="flex items-start gap-3">
                    <MessageSquare size={18} className="mt-0.5 text-emerald-500 shrink-0" />
                    <div>
                      <p className="text-content-muted">WhatsApp 2</p>
                      <a
                        href={getWhatsAppLink(store.whatsappTwo)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {store.whatsappTwo}
                      </a>
                    </div>
                  </li>
                )}

                <li className="flex items-start gap-3 pt-2 border-t border-surface-border">
                  <Clock size={18} className="mt-0.5 text-brand-light shrink-0" />
                  <div>
                    <p className="text-content-muted">Hours</p>
                    <p className="font-medium text-content-main">Mon – Sat, 10:00 – 18:00 PKT</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-primary/25 bg-brand-soft p-6">
              <p className="text-sm leading-relaxed text-content-sub">
                For order status, sign in and open{" "}
                <a href="/account/orders" className="text-brand-light underline-offset-2 hover:underline">
                  My Orders
                </a>
                . Include your order ID in messages when possible.
              </p>
            </div>
          </div>

          {/* Contact Form Section */}
          <div className="rounded-2xl border border-surface-border bg-surface-card p-6 md:p-8 lg:col-span-3">
            <h2 className="mb-6 text-lg font-semibold text-content-main">Send a message</h2>
            <ContactForm email={store.storeEmail}/>
          </div>
        </div>
      </div>
    </div>
  );
}