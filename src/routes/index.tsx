import { lazy, Suspense } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2,
  BookOpen,
  Calculator,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Truck,
  FileText,
  Scale,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";

// Below-the-fold sections are code-split but still server-rendered (streamed via
// Suspense) so crawlers receive their headings, links and copy in the HTML.
const Categories = lazy(() =>
  import("@/components/site/Categories").then((m) => ({ default: m.Categories })),
);
const Brands = lazy(() => import("@/components/site/Brands").then((m) => ({ default: m.Brands })));
const BestSellers = lazy(() =>
  import("@/components/site/BestSellers").then((m) => ({ default: m.BestSellers })),
);
const WhyUs = lazy(() => import("@/components/site/WhyUs").then((m) => ({ default: m.WhyUs })));
const Finder = lazy(() => import("@/components/site/Finder").then((m) => ({ default: m.Finder })));
const Testimonials = lazy(() =>
  import("@/components/site/Testimonials").then((m) => ({ default: m.Testimonials })),
);
const ContactUs = lazy(() =>
  import("@/components/site/ContactUs").then((m) => ({ default: m.ContactUs })),
);
const CTA = lazy(() => import("@/components/site/CTA").then((m) => ({ default: m.CTA })));
const Footer = lazy(() => import("@/components/site/Footer").then((m) => ({ default: m.Footer })));

// Lightweight skeleton placeholder while section loads
function SectionSkeleton({
  height = "300px",
  className = "",
}: {
  height?: string;
  className?: string;
}) {
  return (
    <div
      className={`w-full bg-gradient-to-r from-slate-50 via-white to-slate-50 ${className}`}
      style={{ minHeight: height }}
      aria-hidden="true"
    />
  );
}

const HOMEPAGE_FAQS = [
  {
    q: "Who is Pool Supply Wholesalers and what products do you sell?",
    a: "Pool Supply Wholesalers is a commercial and residential pool equipment distributor headquartered at 412 Ezell Pike, Nashville, TN 37217. Our catalog includes 4,982+ pool pumps, variable speed pumps, replacement motors, gas and propane heaters, heat pumps, cartridge and DE filters, salt chlorine generators, automation systems, LED pool lights, robotic cleaners, pool chemicals, plumbing parts, and safety equipment.",
  },
  {
    q: "Do you sell to both commercial contractors and residential pool owners?",
    a: "Yes. Pool Supply Wholesalers serves both commercial trade accounts (pool builders, service technicians, hotels, resorts, HOA facilities, and municipal aquatic centers) and residential homeowners nationwide with direct wholesale-to-retail pricing and no minimum order requirement.",
  },
  {
    q: "Which pool equipment manufacturers and brands do you carry?",
    a: "We stock equipment and genuine OEM replacement parts from Pentair, Hayward, Jandy, Raypak, Zodiac, Waterway, Maytronics (Dolphin), Polaris, CMP, S.R. Smith, Taylor Technologies, and 70+ additional pool industry manufacturers.",
  },
  {
    q: "How do shipping, returns, and order fulfillment work?",
    a: "All online orders qualify for 100% Free Nationwide Shipping across the continental United States. In-stock parcel and LTL freight orders placed before 2:00 PM CT Monday–Friday are processed the same business day from our Nashville, TN warehouse or regional fulfillment hubs. Unopened equipment in original factory packaging may be returned within 30 days of delivery.",
  },
  {
    q: "How can I apply for a commercial trade account or request a bulk quote?",
    a: "Contractors, pool service professionals, and commercial facility managers can apply for tax-exempt purchasing, Net-30 trade billing, and pallet volume quotes by contacting our commercial desk at sales@psws.us or calling +1 (802) 265-0320.",
  },
  {
    q: "How do I size a pool pump, filter, or heater for my pool?",
    a: "Use our interactive Equipment Sizing Wizard at /finder to calculate pool volume in gallons, required turnover flow rate in GPM, Total Dynamic Head (TDH), minimum filter surface area, and heater BTU/hr capacity based on your pool dimensions and plumbing configuration.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Wholesale Pool Supplies & Commercial Pool Equipment | Pool Supply Wholesalers",
      },
      {
        name: "description",
        content:
          "Shop pool pumps, heaters, filters, automation systems, pool parts and professional equipment from leading manufacturers. Explore Pool Supply Wholesalers.",
      },
      {
        name: "keywords",
        content:
          "wholesale pool supplies, commercial pool equipment, variable speed pool pumps, pool heaters, commercial pool filters, pool automation systems, salt chlorine generators, Pentair, Hayward, Jandy, Raypak, Waterway, Pool Supply Wholesalers",
      },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:site_name", content: "Pool Supply Wholesalers" },
      {
        property: "og:title",
        content: "Wholesale Pool Supplies & Commercial Pool Equipment | Pool Supply Wholesalers",
      },
      {
        property: "og:description",
        content:
          "Shop pool pumps, heaters, filters, automation systems, pool parts and professional equipment from leading manufacturers. Explore Pool Supply Wholesalers.",
      },
      { property: "og:url", content: "https://www.poolsupplywholesalers.com/" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Wholesale Pool Supplies & Commercial Pool Equipment | Pool Supply Wholesalers",
      },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@poolsupplywholesalers" },
      { name: "twitter:creator", content: "@poolsupplywholesalers" },
      {
        name: "twitter:title",
        content: "Wholesale Pool Supplies & Commercial Pool Equipment | Pool Supply Wholesalers",
      },
      {
        name: "twitter:description",
        content:
          "Shop pool pumps, heaters, filters, automation systems, pool parts and professional equipment from leading manufacturers. Explore Pool Supply Wholesalers.",
      },
      { name: "twitter:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
    ],
    links: [{ rel: "canonical", href: "https://www.poolsupplywholesalers.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Commercial & Residential Pool Equipment Categories",
          description:
            "Wholesale pool equipment categories available at Pool Supply Wholesalers",
          url: "https://www.poolsupplywholesalers.com",
          numberOfItems: 10,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Commercial Pool Pumps",
              url: "https://www.poolsupplywholesalers.com/shop/commercial-pool-pumps",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Variable Speed Pool Pumps",
              url: "https://www.poolsupplywholesalers.com/shop/variable-speed-pool-pumps",
            },
            {
              "@type": "ListItem",
              position: 3,
              name: "Gas Pool Heaters",
              url: "https://www.poolsupplywholesalers.com/shop/gas-pool-heaters",
            },
            {
              "@type": "ListItem",
              position: 4,
              name: "Pool Heat Pumps",
              url: "https://www.poolsupplywholesalers.com/shop/pool-heat-pumps",
            },
            {
              "@type": "ListItem",
              position: 5,
              name: "Commercial Pool Filters",
              url: "https://www.poolsupplywholesalers.com/shop/commercial-pool-filters",
            },
            {
              "@type": "ListItem",
              position: 6,
              name: "Cartridge Pool Filters",
              url: "https://www.poolsupplywholesalers.com/shop/cartridge-pool-filters",
            },
            {
              "@type": "ListItem",
              position: 7,
              name: "Pool Automation Systems",
              url: "https://www.poolsupplywholesalers.com/shop/pool-automation-systems",
            },
            {
              "@type": "ListItem",
              position: 8,
              name: "Salt Chlorine Generators",
              url: "https://www.poolsupplywholesalers.com/shop/salt-chlorine-generators",
            },
            {
              "@type": "ListItem",
              position: 9,
              name: "LED Pool Lights",
              url: "https://www.poolsupplywholesalers.com/shop/led-pool-lights",
            },
            {
              "@type": "ListItem",
              position: 10,
              name: "Robotic Pool Cleaners",
              url: "https://www.poolsupplywholesalers.com/shop/robotic-pool-cleaners",
            },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Pool Supply Wholesalers",
          image: "https://www.poolsupplywholesalers.com/about-hero.png",
          url: "https://www.poolsupplywholesalers.com",
          telephone: "+1-802-265-0320",
          email: "sales@psws.us",
          priceRange: "$$",
          address: {
            "@type": "PostalAddress",
            streetAddress: "412 Ezell Pike",
            addressLocality: "Nashville",
            addressRegion: "TN",
            postalCode: "37217",
            addressCountry: "US",
          },
          geo: { "@type": "GeoCoordinates", latitude: 36.0966917, longitude: -86.6731171 },
          hasMap:
            "https://www.google.com/maps/place/Pool+Supply+Wholesalers/@36.0966917,-86.6731171,17z/data=!3m1!4b1!4m6!3m5!1s0x88646f70a84099cb:0x52606fa42aa95036!8m2!3d36.0966917!4d-86.6731171!16s%2Fg%2F11p7hb0fqz",
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              opens: "08:00",
              closes: "17:00",
            },
          ],
          sameAs: [
            "https://www.google.com/maps/place/Pool+Supply+Wholesalers/@36.0966917,-86.6731171,17z/data=!3m1!4b1!4m6!3m5!1s0x88646f70a84099cb:0x52606fa42aa95036!8m2!3d36.0966917!4d-86.6731171!16s%2Fg%2F11p7hb0fqz",
            "https://nextdoor.com/pages/pool-supply-wholesalers-nashville-tn/",
            "https://www.thomasnet.com/company/pool-supply-wholesalers-31016287/profile",
            "https://www.facebook.com/poolsupplywholesalers",
            "https://www.instagram.com/poolsupplywholesalers",
            "https://www.linkedin.com/company/pool-supply-wholesalers",
            "https://www.youtube.com/@poolsupplywholesalers",
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOMEPAGE_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.a,
            },
          })),
        }),
      },
    ],
  }),
  component: Index,
} as any);

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Header />
      <main>
        {/* 1. Premium Hero Section & Clear Wholesale Positioning */}
        <Hero />

        {/* 2. Shop by Equipment Category */}
        <Suspense fallback={<SectionSkeleton height="480px" />}>
          <Categories />
        </Suspense>

        {/* 3. Featured Manufacturers */}
        <Suspense fallback={<SectionSkeleton height="200px" />}>
          <Brands />
        </Suspense>

        {/* 4. Best-Selling Products */}
        <Suspense fallback={<SectionSkeleton height="480px" />}>
          <BestSellers />
        </Suspense>

        {/* 5. Commercial Pool Equipment Solutions & Trade Account Benefits */}
        <section className="py-16 sm:py-20 bg-slate-950 text-white border-y border-slate-800">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest">
                  <Building2 className="size-3.5" />
                  Commercial & Trade Solutions
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                  Commercial Pool Equipment Solutions & Trade Account Benefits
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Pool Supply Wholesalers supplies public aquatic centers, hotel and resort
                  properties, HOA community pools, and licensed pool builders with high-head
                  circulation pumps, ASME commercial gas heaters, multi-cartridge filtration
                  systems, and automated chemical controllers.
                </p>

                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  {[
                    {
                      label: "Commercial Pool Pumps",
                      slug: "commercial-pool-pumps",
                      desc: "3 HP to 15+ HP high-flow circulation & variable speed pumps",
                    },
                    {
                      label: "Variable Speed Pool Pumps",
                      slug: "variable-speed-pool-pumps",
                      desc: "DOE-compliant Pentair IntelliFlo, Hayward TriStar & Jandy VS pumps",
                    },
                    {
                      label: "Gas Pool Heaters",
                      slug: "gas-pool-heaters",
                      desc: "Raypak, Pentair MasterTemp & Hayward H-Series natural gas/propane",
                    },
                    {
                      label: "Commercial Pool Filters",
                      slug: "commercial-pool-filters",
                      desc: "High-capacity cartridge, sand & DE filtration assemblies",
                    },
                    {
                      label: "Pool Automation Systems",
                      slug: "pool-automation-systems",
                      desc: "IntelliCenter, OmniLogic & AquaLink control centers",
                    },
                    {
                      label: "Salt Chlorine Generators",
                      slug: "salt-chlorine-generators",
                      desc: "IntelliChlor, AquaRite & commercial sanitization cells",
                    },
                    {
                      label: "Pool Plumbing & Parts",
                      slug: "pool-plumbing-and-parts",
                      desc: "Diverter valves, unions, mechanical seals, O-rings & manifolds",
                    },
                    {
                      label: "Pool Safety Equipment",
                      slug: "pool-safety-equipment",
                      desc: "ADA pool lifts, VGB drain covers, ladders & commercial rails",
                    },
                  ].map((item) => (
                    <Link
                      key={item.slug}
                      to="/shop/$category"
                      params={{ category: item.slug }}
                      className="group p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 transition-all flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-sm text-white group-hover:text-cyan-400 transition-colors">
                          {item.label}
                        </span>
                        <ArrowRight className="size-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-900/70 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
                <h3 className="text-xl font-extrabold text-white">
                  Trade Account & Contractor Benefits
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  While our online catalog displays wholesale pricing to all buyers without a
                  mandatory login, verified pool contractors, service companies, and facility
                  managers can register for additional commercial trade capabilities:
                </p>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Tax-Exempt Purchasing:</strong> Upload state resale or municipal tax
                      exemption certificates for tax-free checkout.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Net-30 Commercial Billing:</strong> Approved commercial and municipal
                      accounts can check out using Net-30 purchase orders.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Multi-Unit & Pallet Quotes:</strong> Custom volume quotes within 2
                      business hours for equipment pad builds and renovations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Direct Jobsite LTL Delivery:</strong> Scheduled freight delivery with
                      liftgate service directly to commercial project sites.
                    </span>
                  </li>
                </ul>
                <div className="pt-3 flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-all"
                  >
                    Apply for Commercial Account
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to="/finder"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm transition-all"
                  >
                    <Calculator className="size-4 text-cyan-400" />
                    Equipment Sizing Wizard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Why Choose Pool Supply Wholesalers */}
        <Suspense fallback={<SectionSkeleton height="380px" />}>
          <WhyUs />
        </Suspense>

        {/* 7. Technical Support & Equipment Sizing Assistance */}
        <Suspense fallback={<SectionSkeleton height="600px" />}>
          <Finder />
        </Suspense>

        {/* 8. Customer Reviews */}
        <Suspense fallback={<SectionSkeleton height="380px" />}>
          <Testimonials />
        </Suspense>

        {/* 9. Educational Resources, Buying Guides & Comparisons */}
        <section className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-extrabold uppercase tracking-widest mb-3">
                  <BookOpen className="size-3.5 text-cyan-600" />
                  Technical Resource Center
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
                  Pool Equipment Buying Guides & Technical Articles
                </h2>
                <p className="mt-2 text-sm text-slate-600 max-w-2xl">
                  Engineering guides, GPM and Total Dynamic Head (TDH) calculation tutorials, and
                  side-by-side manufacturer comparisons for commercial and residential pools.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/guides"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-cyan-600 text-white text-xs font-bold transition-colors"
                >
                  All Buying Guides
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  to="/comparisons"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                >
                  Brand Comparisons
                </Link>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                >
                  Resource Articles
                </Link>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl p-6 bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-700 mb-3">
                    <FileText className="size-4" />
                    Equipment Buying Guides
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    Commercial & Residential Sizing Guides
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Learn how to select variable speed pumps, calculate heater BTU requirements,
                    and match filter square footage to your design flow rate.
                  </p>
                  <ul className="space-y-2 text-xs font-bold text-slate-700">
                    <li>
                      <Link
                        to="/guides/$guide"
                        params={{ guide: "pool-pump-buying-guide" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Pool Pump Buying & Sizing Guide</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/guides/$guide"
                        params={{ guide: "pool-heater-buying-guide" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Commercial & Gas Pool Heater Guide</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/guides/$guide"
                        params={{ guide: "pool-filter-buying-guide" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Cartridge vs Sand vs DE Filter Guide</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/guides/$guide"
                        params={{ guide: "salt-chlorine-generator-buying-guide" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1"
                      >
                        <span>How to Select a Salt Chlorine Generator</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-700 mb-3">
                    <Scale className="size-4" />
                    Head-to-Head Comparisons
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    Manufacturer & Model Comparisons
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Compare WEF energy ratings, hydraulic curves, heat exchanger metallurgy, and
                    replacement part availability across major brands.
                  </p>
                  <ul className="space-y-2 text-xs font-bold text-slate-700">
                    <li>
                      <Link
                        to="/comparisons/$comparison"
                        params={{ comparison: "pentair-vs-hayward-pool-pumps" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Pentair vs Hayward Pool Pumps</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/comparisons/$comparison"
                        params={{ comparison: "jandy-vs-pentair-pool-heaters" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Jandy vs Pentair Pool Heaters</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/comparisons/$comparison"
                        params={{ comparison: "gas-vs-electric-pool-heaters" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Gas vs Electric Pool Heaters</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/comparisons/$comparison"
                        params={{ comparison: "cartridge-vs-sand-pool-filters" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1"
                      >
                        <span>Cartridge vs Sand Pool Filters</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-700 mb-3">
                    <Calculator className="size-4" />
                    Technical Articles & Tutorials
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    Engineering & Maintenance Insights
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Step-by-step calculations for pool turnover rates, GPM hydraulic sizing, OEM
                    replacement parts identification, and seasonal maintenance.
                  </p>
                  <ul className="space-y-2 text-xs font-bold text-slate-700">
                    <li>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: "how-to-choose-variable-speed-pool-pump-commercial" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Choosing a Variable Speed Pool Pump</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: "pentair-intellifloxf-complete-buying-guide-price-specs" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Pentair IntelliFlo XF Buying Guide</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: "top-10-signs-pool-pump-motor-needs-replacement" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1 border-b border-slate-200/60"
                      >
                        <span>Signs a Pump Motor Needs Replacement</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: "pool-heater-btu-calculator-sizing-guide-commercial-residential" }}
                        className="hover:text-cyan-700 flex items-center justify-between py-1"
                      >
                        <span>Pool Heater BTU Sizing Guide</span>
                        <ArrowRight className="size-3.5 text-cyan-600" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Company Overview & Frequently Asked Questions (AI Search & GEO Structured Section) */}
        <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-3xl mb-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-extrabold uppercase tracking-widest mb-3">
                <HelpCircle className="size-3.5 text-cyan-600" />
                Company Information & FAQ
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
                Frequently Asked Questions About Pool Supply Wholesalers
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Clear answers about our catalog, wholesale pricing, nationwide shipping, warranty
                procedures, and commercial trade accounts.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {HOMEPAGE_FAQS.map((faq) => (
                <article
                  key={faq.q}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs"
                >
                  <h3 className="font-extrabold text-base text-slate-900 mb-2">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Contact & Strong Conversion Section */}
        <Suspense fallback={<SectionSkeleton height="380px" />}>
          <ContactUs />
        </Suspense>
        <Suspense fallback={<SectionSkeleton height="200px" />}>
          <CTA />
        </Suspense>
      </main>

      {/* 12. Complete Business Footer */}
      <Suspense fallback={<SectionSkeleton height="280px" />}>
        <Footer />
      </Suspense>
    </div>
  );
}
