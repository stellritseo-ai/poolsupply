import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  RotateCcw,
  ShieldCheck,
  PackageCheck,
  Clock,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/return-policy";

export const Route = createFileRoute("/return-policy")({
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
        { "@type": "ListItem", position: 2, name: "Return & Refund Policy", item: PAGE_URL },
      ],
    };

    const webPageLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Return & Refund Policy — Pool Supply Wholesalers",
      url: PAGE_URL,
      description:
        "30-day free mail-in return policy for unopened pool equipment and replacement parts purchased from Pool Supply Wholesalers, plus fast RMA processing for defective or freight-damaged items.",
    };

    return {
      meta: [
        { title: "Return & Refund Policy (30-Day Free Returns) | Pool Supply Wholesalers" },
        {
          name: "description",
          content:
            "Review Pool Supply Wholesalers' 30-day free mail-in return policy for unopened pool pumps, heaters, filters, and parts, plus RMA instructions for defective or damaged freight deliveries.",
        },
        { name: "robots", content: "index, follow" },
        { property: "og:title", content: "Return & Refund Policy | Pool Supply Wholesalers" },
        {
          property: "og:description",
          content:
            "30-day return window with free return shipping by mail for unopened pool equipment in original factory packaging.",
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
  component: ReturnPolicyPage,
});

function ReturnPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Header alwaysDark />

      <main className="flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
            <Link to="/" className="hover:text-cyan-700 transition">Home</Link>
            <ChevronRight className="size-3.5" />
            <span className="text-slate-900 font-bold">Return &amp; Refund Policy</span>
          </nav>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="bg-slate-950 text-white px-6 sm:px-10 py-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest mb-4">
                <RotateCcw className="size-3.5" />
                30-Day Return Guarantee
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Return &amp; Refund Policy
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Pool Supply Wholesalers offers a straightforward 30-day return window by mail on eligible
                unopened commercial and residential pool equipment, with free return shipping and fast
                refund processing.
              </p>
            </div>

            <div className="p-6 sm:p-10 space-y-8 text-sm text-slate-700 leading-relaxed">
              {/* At-a-Glance Summary */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <Clock className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">30-Day Window</div>
                  <p className="text-xs text-slate-600 mt-1">
                    Return eligible items within 30 calendar days of delivery date.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <PackageCheck className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">Free Return Shipping</div>
                  <p className="text-xs text-slate-600 mt-1">
                    $0 restocking fee and prepaid return-by-mail label on qualifying returns.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <ShieldCheck className="size-5 text-cyan-600 mb-2" />
                  <div className="font-extrabold text-slate-900">Fast Refund Processing</div>
                  <p className="text-xs text-slate-600 mt-1">
                    Refunds issued to the original payment method within 3–5 business days of inspection.
                  </p>
                </div>
              </div>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">1. Eligibility for Returns</h2>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>30-Day Standard Returns:</strong> Unused, uninstalled equipment and OEM parts
                      in their original, unopened manufacturer packaging with all manuals, hardware, and
                      factory seals intact may be returned within <strong>30 days of delivery</strong> for
                      a full refund with no restocking fee.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Defective or Wrong Item Received:</strong> If an item arrives defective,
                      incomplete, or different from what was ordered, we will arrange a free prepaid return
                      label or freight pickup and send a replacement unit or issue a full refund immediately.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Return Method:</strong> All returns are accepted <strong>by mail / carrier</strong>{" "}
                      with a Return Merchandise Authorization (RMA) number issued by our Nashville support desk.
                    </span>
                  </li>
                </ul>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">2. How to Start a Return (RMA)</h2>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    Submit a return request through your{" "}
                    <Link to="/account" className="text-cyan-700 font-bold hover:underline">
                      Customer Account Dashboard
                    </Link>{" "}
                    or email{" "}
                    <a href="mailto:sales@psws.us" className="text-cyan-700 font-bold hover:underline">
                      sales@psws.us
                    </a>{" "}
                    (or call <strong>+1 (802) 265-0320</strong>) with your Order ID and reason for return.
                  </li>
                  <li>
                    Our Nashville support desk responds within <strong>1 business day</strong> (Mon–Fri,
                    8:00 AM – 5:00 PM CT) with your RMA number and prepaid return shipping instructions.
                  </li>
                  <li>
                    Pack the item securely in its original box, write your RMA number on the outer label,
                    and drop it off with the designated parcel or freight carrier.
                  </li>
                  <li>
                    Once received and inspected at our warehouse, your refund is processed back to your
                    original payment method within <strong>3–5 business days</strong>.
                  </li>
                </ol>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-extrabold text-slate-900">3. Freight Damage &amp; Exceptions</h2>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-amber-950">
                    <strong>LTL Freight Inspection:</strong> For palletized heaters, filter tanks, and
                    commercial pumps shipped via LTL freight, please inspect the shipment before signing
                    the delivery receipt. Note any visible carton or pallet damage on the Bill of Lading
                    (BOL) and email photos to <strong>sales@psws.us</strong> within 48 hours so we can
                    expedite a free replacement.
                  </div>
                </div>
                <p>
                  Items that have been installed, plumbed, wired, submerged in pool water, or opened
                  hazardous chemicals (e.g., opened chlorine, algaecides, or test reagents) are not
                  eligible for standard discretionary return unless defective upon arrival.
                </p>
              </section>

              <section className="p-6 rounded-2xl bg-slate-900 text-white space-y-3">
                <h2 className="text-lg font-extrabold">Return &amp; RMA Warehouse Desk</h2>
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
                    to="/contact"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition"
                  >
                    Request an RMA
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/shipping-policy"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
                  >
                    View Shipping Policy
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
