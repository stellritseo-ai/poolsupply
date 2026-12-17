import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  Truck,
  Clock,
  MapPin,
  Package,
  Phone,
  Mail,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/shipping-policy";

export const Route = createFileRoute("/shipping-policy")({
  head: () => {
    const breadcrumbLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.poolsupplywholesalers.com",
        },
        { "@type": "ListItem", position: 2, name: "Shipping & Freight Policy", item: PAGE_URL },
      ],
    };

    const webPageLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Shipping & Freight Policy — Pool Supply Wholesalers",
      url: PAGE_URL,
      description:
        "100% Free Nationwide US Shipping on pool equipment and parts from Pool Supply Wholesalers. Same-day processing before 2:00 PM CT (Mon–Fri) with 1–5 business day ground and LTL freight delivery.",
    };

    return {
      meta: [
        { title: "Shipping & Freight Policy (Free Nationwide US Shipping) | Pool Supply Wholesalers" },
        {
          name: "description",
          content:
            "Learn about Pool Supply Wholesalers' Free Nationwide US Shipping, 2:00 PM CT same-day warehouse cutoff, 0–1 business day handling, 1–5 business day transit times, and commercial LTL liftgate freight.",
        },
        { name: "robots", content: "index, follow" },
        { property: "og:title", content: "Shipping & Freight Policy | Pool Supply Wholesalers" },
        {
          property: "og:description",
          content:
            "Free nationwide US ground & LTL freight shipping. 2:00 PM CT order cutoff, 0–1 business day handling, 1–5 business day transit.",
        },
        { property: "og:url", content: PAGE_URL },
        { property: "og:type", content: "website" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(webPageLd) },
      ],
    };
  },
  component: ShippingPolicyPage,
});

function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Header alwaysDark />

      <main className="flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
            <Link to="/" className="hover:text-cyan-700 transition">Home</Link>
            <ChevronRight className="size-3.5" />
            <span className="text-slate-900 font-bold">Shipping &amp; Freight Policy</span>
          </nav>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="bg-slate-950 text-white px-6 sm:px-10 py-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest mb-4">
                <Truck className="size-3.5" />
                Free Nationwide US Shipping
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Shipping &amp; Freight Policy
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Every online order ships free across the continental United States from our Nashville, TN
                headquarters and regional fulfillment hubs — with same-day dispatch on in-stock orders placed
                before 2:00 PM Central Time.
              </p>
            </div>

            <div className="p-6 sm:p-10 space-y-8 text-sm text-slate-700 leading-relaxed">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <Truck className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">$0 Free Shipping</div>
                  <p className="text-xs text-slate-600 mt-1">
                    Free standard ground &amp; LTL freight across the continental US with no minimum order.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <Clock className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">0–1 Business Day Handling</div>
                  <p className="text-xs text-slate-600 mt-1">
                    In-stock orders placed before 2:00 PM CT (Mon–Fri) ship same business day.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <Package className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">1–5 Business Days Transit</div>
                  <p className="text-xs text-slate-600 mt-1">
                    Total estimated delivery window: 1–6 business days with live carrier tracking.
                  </p>
                </div>
              </div>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">1. Order Cutoff &amp; Handling Times</h2>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Same-Day Cutoff:</strong> Orders placed before <strong>2:00 PM CT</strong>{" "}
                      Monday through Friday for in-stock items are processed and dispatched the same day.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>After-Hours &amp; Weekend Orders:</strong> Orders placed after 2:00 PM CT or
                      on weekends/holidays are processed on the next business day (0–1 business days handling).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Tracking Notifications:</strong> As soon as your shipment leaves our depot,
                      tracking details are emailed automatically to the address on your order.
                    </span>
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">2. Parcel Ground vs. LTL Commercial Freight</h2>
                <p>
                  <strong>Standard Parcel (UPS / FedEx Ground):</strong> Pool pumps, replacement motors,
                  automation panels, salt cells, LED lights, robotic cleaners, and OEM replacement parts
                  ship via insured ground parcel with 1–5 business day nationwide transit.
                </p>
                <p>
                  <strong>Palletized LTL Freight:</strong> Oversized commercial pool heaters (250K–400K+
                  BTU), heat pumps, large commercial sand/cartridge/DE filter tanks, and multi-unit
                  contractor pallet orders ship via scheduled LTL freight carrier. Liftgate delivery and
                  delivery appointments are available for commercial jobsites and residential driveways.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">3. Fulfillment Hub &amp; Will-Call Pickup</h2>
                <p>
                  Primary logistics headquarters: <strong>412 Ezell Pike, Nashville, TN 37217</strong>{" "}
                  (Mon–Fri, 8:00 AM – 5:00 PM CT). Verified local pool contractors and service companies may
                  also coordinate staged will-call pickup by calling <strong>+1 (802) 265-0320</strong>{" "}
                  ahead of arrival.
                </p>
              </section>

              <section className="p-6 rounded-2xl bg-slate-900 text-white space-y-3">
                <h2 className="text-lg font-extrabold">Logistics &amp; Freight Support Desk</h2>
                <div className="grid sm:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-start gap-2">
                    <MapPin className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>412 Ezell Pike, Nashville, TN 37217</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="size-4 text-cyan-400 shrink-0" />
                    <a href="tel:+18022650320" className="hover:text-white font-semibold">
                      +1 (802) 265-0320
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="size-4 text-cyan-400 shrink-0" />
                    <a href="mailto:sales@psws.us" className="hover:text-white font-semibold">
                      sales@psws.us
                    </a>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/hubs"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition"
                  >
                    Explore Distribution Hubs
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/return-policy"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
                  >
                    View 30-Day Return Policy
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
