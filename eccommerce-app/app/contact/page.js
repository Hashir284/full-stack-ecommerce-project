import ContactForm from "@/components/ContactForm";

export const metadata = {
  title: "Contact",
  description: "Get in touch with Mughal Store.",
};

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:pt-8 md:py-16">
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
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-surface-border bg-surface-card p-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-light">
                Details
              </h2>
              <ul className="space-y-4 text-sm">
                <li>
                  <p className="text-content-muted">Email</p>
                  <a
                    href="mailto:support@mughalstore.com"
                    className="font-medium text-content-main hover:text-brand-light"
                  >
                    support@mughalstore.com
                  </a>
                </li>
                <li>
                  <p className="text-content-muted">Phone</p>
                  <p className="font-medium text-content-main">+92 300 0000000</p>
                </li>
                <li>
                  <p className="text-content-muted">Hours</p>
                  <p className="font-medium text-content-main">Mon – Sat, 10:00 – 18:00 PKT</p>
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

          <div className="rounded-2xl border border-surface-border bg-surface-card p-6 md:p-8 lg:col-span-3">
            <h2 className="mb-6 text-lg font-semibold text-content-main">Send a message</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
