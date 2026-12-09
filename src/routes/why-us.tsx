import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  ShieldCheck,
  Truck,
  Percent,
  Wrench,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  Star,
  Zap,
  Clock,
  Package,
  HeartHandshake,
  TrendingUp,
  Users,
  Award,
  BarChart3,
  PhoneCall,
  Sparkles,
  Building2,
  Lock,
  Boxes,
  Check,
  X,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/why-us")({
  head: () => {
    const pageUrl = "https://www.poolsupplywholesalers.com/why-us";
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
        { "@type": "ListItem", position: 2, name: "Why Choose Us", item: pageUrl },
      ],
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".why-us-intro", ".faq-answer"],
      },
      mainEntity: [
        {
          "@type": "Question",
          name: "Why should I buy pool equipment from Pool Supply Wholesalers?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Pool Supply Wholesalers supplies 4,982+ genuine OEM pool equipment products and replacement parts from Pentair, Hayward, Jandy, Raypak, Zodiac, and Waterway. We offer transparent wholesale pricing, $0 continental US shipping, a 30-day return policy on unused items, and technical sizing support.",
          },
        },
        {
          "@type": "Question",
          name: "Do I need a contractor license to buy from Pool Supply Wholesalers?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Pool Supply Wholesalers serves both commercial trade accounts (pool builders, service technicians, facility managers) and residential pool owners nationwide. Commercial buyers can also apply for Net-30 trade accounts and volume project quotes.",
          },
        },
        {
          "@type": "Question",
          name: "How does manufacturer warranty coverage work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All products sold by Pool Supply Wholesalers are new OEM items covered by their respective manufacturer factory warranty policies. Note that manufacturers such as Pentair, Hayward, Jandy, and Raypak may require licensed professional installation for extended trade warranty terms.",
          },
        },
        {
          "@type": "Question",
          name: "How fast does Pool Supply Wholesalers ship pool equipment?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "In-stock orders placed before 2:00 PM CT are processed for rapid dispatch. Standard ground parcel and palletized LTL freight deliveries reach continental US addresses in 3 to 7 business days.",
          },
        },
        {
          "@type": "Question",
          name: "What brands does Pool Supply Wholesalers carry?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Pool Supply Wholesalers stocks over 80 pool equipment brands including Pentair, Hayward, Jandy, Raypak, Zodiac, Waterway, Maytronics, Polaris, CMP, and S.R. Smith across pumps, heaters, filters, salt chlorinators, LED lighting, robotic cleaners, and automation systems.",
          },
        },
      ],
    };

    const webPageLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Why Choose Pool Supply Wholesalers",
      url: pageUrl,
      description:
        "Discover why pool contractors, facility managers, and homeowners choose Pool Supply Wholesalers for genuine OEM equipment, transparent wholesale pricing, and technical sizing support.",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".why-us-intro"],
      },
    };

    return {
      meta: [
        { title: "Why Choose Us — Pool Supply Wholesalers | Wholesale Pool Equipment Supplier" },
        {
          name: "description",
          content:
            "Discover why pool contractors, facility operators, and homeowners choose Pool Supply Wholesalers for 4,982+ genuine OEM pool products, transparent pricing, and technical sizing support.",
        },
        {
          name: "keywords",
          content:
            "why choose pool supply wholesalers, commercial pool supplier advantages, wholesale pool equipment pricing, genuine OEM pool parts",
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        { property: "og:title", content: "Why Choose Pool Supply Wholesalers" },
        {
          property: "og:description",
          content:
            "4,982+ OEM pool equipment SKUs and replacement parts from Pentair, Hayward, Jandy & Raypak with transparent wholesale pricing.",
        },
        { property: "og:url", content: pageUrl },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Pool Supply Wholesalers" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content: "Why Choose Pool Supply Wholesalers — Wholesale Pool Equipment Supplier",
        },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@poolsupplywholesalers" },
        { name: "twitter:creator", content: "@poolsupplywholesalers" },
        { name: "twitter:title", content: "Why Choose Pool Supply Wholesalers" },
        {
          name: "twitter:description",
          content:
            "Genuine OEM pool equipment and replacement parts from Pentair, Hayward, Jandy & Raypak.",
        },
        { name: "twitter:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      ],
      links: [{ rel: "canonical", href: pageUrl }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
        { type: "application/ld+json", children: JSON.stringify(webPageLd) },
      ],
    };
  },
  component: WhyUsPage,
});

const STATS = [
  { value: "4,982+", label: "Catalog Equipment SKUs", icon: Users },
  { value: "80+", label: "Pool Equipment Brands", icon: Award },
  { value: "2:00 PM", label: "Same-Day Dispatch Cutoff", icon: Clock },
  { value: "100%", label: "Genuine OEM Stock", icon: ShieldCheck },
  { value: "$0", label: "Continental US Shipping", icon: Truck },
  { value: "30-Day", label: "Return Window", icon: Percent },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "100% Genuine OEM Equipment & Parts",
    headline: "Factory-new equipment and exact replacement components.",
    desc: "We stock genuine OEM pool pumps, heaters, filters, salt chlorinators, and internal service parts from Pentair, Hayward, Jandy, Raypak, Zodiac, and Waterway—never refurbished or gray-market substitutes.",
    bullets: [
      "Verified manufacturer model numbers and SKUs",
      "Factory-new sealed packaging",
      "Covered by applicable manufacturer warranty policies",
      "Zero refurbished or gray-market items",
    ],
  },
  {
    icon: Percent,
    number: "02",
    title: "Transparent Wholesale Pricing",
    headline: "Direct online pricing for commercial & residential buyers.",
    desc: "Every product in our catalog displays live pricing with no hidden membership fees. Commercial contractors, facility managers, and multi-unit buyers can also request custom volume quotes and Net-30 trade accounts.",
    bullets: [
      "Transparent online pricing across 4,982+ SKUs",
      "Open to both commercial pros and residential homeowners",
      "Volume quote pricing for commercial projects",
      "Net-30 billing terms available for verified trade accounts",
    ],
  },
  {
    icon: Truck,
    number: "03",
    title: "Nationwide Parcel & LTL Freight",
    headline: "Small-parcel ground and palletized heavy freight.",
    desc: "In-stock orders placed before 2:00 PM CT are processed for rapid dispatch. Replacement parts ship via ground parcel, while commercial heaters, pumps, and large filter tanks ship on strapped wood pallets via LTL freight.",
    bullets: [
      "Same-day processing cutoff: 2:00 PM CT",
      "$0 standard shipping across the continental US",
      "Palletized LTL freight for heavy equipment",
      "Liftgate delivery coordination for commercial job sites",
    ],
  },
  {
    icon: Wrench,
    number: "04",
    title: "Technical Sizing & Hydraulic Support",
    headline: "Verify GPM, Total Dynamic Head, and BTU loads before buying.",
    desc: "Use our online Equipment Sizing Wizard or contact our technical desk for assistance calculating pool volume, turnover rate, Total Dynamic Head (TDH), heater BTU output, and filter surface area.",
    bullets: [
      "Interactive Equipment Sizing Wizard",
      "Complimentary hydraulic and heater load reviews",
      "OEM replacement part schematic cross-referencing",
      "Available Monday–Friday, 8:00 AM – 5:00 PM CT",
    ],
  },
  {
    icon: HeartHandshake,
    number: "05",
    title: "Commercial Trade Desk Support",
    headline: "Dedicated assistance for builders and facility operators.",
    desc: "Commercial pool builders, service companies, HOA managers, and hotel/municipal operators can work directly with our wholesale desk for multi-item bills of materials, tax-exempt purchasing, and staged deliveries.",
    bullets: [
      "Direct phone and email access to wholesale specialists",
      "Multi-item Bill of Materials (BOM) quote preparation",
      "Tax-exempt certificate onboarding for eligible buyers",
      "Order tracking and freight delivery coordination",
    ],
  },
  {
    icon: BarChart3,
    number: "06",
    title: "Searchable 4,982+ SKU Catalog",
    headline: "Filter by brand, category, and exact OEM part number.",
    desc: "Our ecommerce platform lets you search by exact manufacturer part number, compare up to 4 products side by side, and review technical specifications and compatibility notes before checkout.",
    bullets: [
      "Instant search by SKU, MPN, or equipment series",
      "Side-by-side technical specification comparison tool",
      "Downloadable order invoices and quote summaries",
      "30-day return policy on unopened items in original packaging",
    ],
  },
];

const COMPARISON = [
  { feature: "100% Genuine Factory-New OEM Inventory", us: true, them: "Varies" },
  { feature: "Open to Both Commercial Trade & Residential Buyers", us: true, them: false },
  { feature: "Same-Day Order Processing (2:00 PM CT Cutoff)", us: true, them: false },
  { feature: "Interactive Hydraulic, GPM & BTU Sizing Wizard", us: true, them: false },
  { feature: "4,982+ Searchable Equipment & Replacement Part SKUs", us: true, them: "Varies" },
  { feature: "Commercial Trade Accounts & Custom BOM Quotes", us: true, them: false },
  { feature: "$0 Standard Shipping (Continental US)", us: true, them: false },
  { feature: "Side-by-Side Technical Specification Comparison", us: true, them: false },
  { feature: "30-Day Return Window on Unused OEM Products", us: true, them: "Varies" },
];

const FAQS = [
  {
    q: "Can both commercial contractors and residential homeowners buy from Pool Supply Wholesalers?",
    a: "Yes. Any customer can purchase directly through our online catalog with no membership fee or contractor license required. Licensed pool builders, service companies, municipalities, and commercial facilities can also apply for a commercial trade account for volume quotes, tax-exempt purchasing, and Net-30 terms.",
  },
  {
    q: "How fast do freight and parcel orders ship?",
    a: "In-stock orders placed before 2:00 PM CT are processed the same business day. Standard ground parcel shipments and palletized LTL freight deliveries (such as commercial gas heaters and large filter tanks) typically arrive within 3 to 7 business days across the continental United States.",
  },
  {
    q: "How does manufacturer warranty coverage work on pool equipment?",
    a: "All products supplied by Pool Supply Wholesalers are new OEM items covered by their respective manufacturer warranty policies. Please note that major manufacturers (including Pentair, Hayward, Jandy, and Raypak) differentiate between DIY retail installation and licensed professional installation for extended warranty coverage.",
  },
  {
    q: "Can I receive technical assistance sizing equipment before ordering?",
    a: "Yes. You can use our free online Equipment Sizing Wizard or contact our support desk at +1 (802) 265-0320 or sales@psws.us to review your pool volume, turnover rate, Total Dynamic Head (TDH), and heater BTU requirements.",
  },
  {
    q: "What is your return policy?",
    a: "We offer a 30-day return window for unused, uninstalled equipment in original factory packaging. Contact our support desk at sales@psws.us to request a Return Merchandise Authorization (RMA).",
  },
  {
    q: "Do you provide volume quotes for commercial projects?",
    a: "Yes. Contractors and facility managers purchasing multiple units or complete mechanical room packages can request a custom volume quote through our Contact page or Commercial Accounts desk.",
  },
];

function WhyUsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Header alwaysDark />

      <main className="flex-1">
        {/* ─── LUXURY HERO SECTION ─── */}
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-[#040d1a] text-white border-b border-cyan-500/10">
          {/* Background Hero Image */}
          <div
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat scale-100 opacity-65"
            style={{ backgroundImage: "url('/about-hero.png')" }}
          />

          {/* Deep Gradient Overlays for High Legibility */}
          <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#040d1a]/80 via-[#040d1a]/60 to-background" />
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#040d1a]/80 via-transparent to-[#040d1a]/80" />

          {/* Ambient Glows */}
          <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-3xl pointer-events-none z-[1]" />
          <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-3xl pointer-events-none z-[1]" />

          <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest shadow-lg"
              >
                <Award className="size-3.5" />
                Commercial & Residential Pool Equipment Supplier
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white"
              >
                Why Choose{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-white">
                  Pool Supply Wholesalers
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="why-us-intro text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl mx-auto font-medium"
              >
                Pool Supply Wholesalers provides pool builders, service technicians, facility
                managers, and residential pool owners with 4,982+ genuine OEM equipment SKUs,
                transparent wholesale pricing, and technical sizing support.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-3"
              >
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs sm:text-sm shadow-[0_10px_30px_rgba(6,182,212,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <span>Open Commercial Account</span>
                  <ArrowRight className="size-4" />
                </Link>

                <Link
                  to="/shop/$category"
                  params={{ category: "all" }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-sm backdrop-blur-md hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <Package className="size-4 text-cyan-400" />
                  <span>Browse 4,982+ SKUs</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ─── LIVE STATS HUD ─── */}
        <section className="py-[50px] bg-background">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {STATS.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:border-cyan-500/30 hover:shadow-md transition-all text-center flex flex-col justify-center items-center group"
                  >
                    <Icon className="size-5 text-cyan-600 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-xs font-extrabold text-slate-500 mt-1 uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── SIX CORE COMMITMENT PILLARS ─── */}
        <section className="py-[50px] bg-slate-50/70 border-y border-slate-200/80">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest text-cyan-800 bg-cyan-500/10 border border-cyan-500/20">
                Core Standards
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                Our Six Wholesale Commitments
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Operational standards engineered into every order, invoice, and technical
                consultation.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PILLARS.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs hover:border-cyan-500/40 hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="size-11 rounded-2xl bg-cyan-500/10 text-cyan-700 border border-cyan-500/20 grid place-items-center group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                          <Icon className="size-5" />
                        </div>
                        <span className="text-xs font-black text-slate-400">{pillar.number}</span>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-cyan-700 transition-colors">
                          {pillar.title}
                        </h3>
                        <div className="text-xs font-bold text-cyan-700 mt-0.5">
                          {pillar.headline}
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        {pillar.desc}
                      </p>

                      <ul className="space-y-2 pt-2 border-t border-slate-100">
                        {pillar.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-2 text-[11.5px] font-semibold text-slate-700"
                          >
                            <CheckCircle2 className="size-3.5 text-cyan-600 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── SIDE BY SIDE BENCHMARK TABLE ─── */}
        <section className="py-[50px] bg-background">
          <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest text-cyan-800 bg-cyan-500/10 border border-cyan-500/20">
                Direct Comparison
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Wholesale Distributor vs. Typical Alternatives
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                See how our dedicated commercial B2B supply chain outperforms retail channels and
                middlemen.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-3xl overflow-hidden border border-slate-200/90 bg-white shadow-sm"
            >
              {/* Header row */}
              <div className="grid grid-cols-12 text-center border-b border-slate-200">
                <div className="col-span-6 p-4 sm:p-5 border-r border-slate-200 text-left">
                  <div className="text-xs font-black text-slate-500 uppercase tracking-wider">
                    Operational Feature
                  </div>
                </div>
                <div className="col-span-3 p-4 sm:p-5 bg-gradient-to-r from-cyan-600 to-blue-700 text-white border-r border-slate-200">
                  <div className="text-xs sm:text-xs font-black uppercase tracking-wider">
                    Pool Supply Wholesalers
                  </div>
                </div>
                <div className="col-span-3 p-4 sm:p-5 bg-slate-50">
                  <div className="text-xs sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Typical Retailers
                  </div>
                </div>
              </div>

              {/* Data rows */}
              {COMPARISON.map((row, i) => (
                <div
                  key={row.feature}
                  className={`grid grid-cols-12 text-center items-center ${
                    i !== COMPARISON.length - 1 ? "border-b border-slate-100" : ""
                  }`}
                >
                  <div className="col-span-6 p-3.5 sm:p-4 border-r border-slate-100 text-xs font-bold text-slate-800 text-left px-5 flex items-center">
                    {row.feature}
                  </div>
                  <div className="col-span-3 p-3.5 sm:p-4 border-r border-slate-100 flex items-center justify-center bg-cyan-50/40">
                    <CheckCircle2 className="size-4 sm:size-5 text-cyan-600" />
                  </div>
                  <div className="col-span-3 p-3.5 sm:p-4 flex items-center justify-center bg-slate-50/60">
                    {row.them === true ? (
                      <CheckCircle2 className="size-4 sm:size-5 text-emerald-500" />
                    ) : row.them === false ? (
                      <span className="size-5 rounded-full bg-rose-100 text-rose-600 grid place-items-center font-black text-xs">
                        ✕
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-full border border-amber-200">
                        {row.them}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ─── CONTRACTOR FAQS ─── */}
        <section className="py-[50px] bg-slate-50/70 border-t border-slate-200/80">
          <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest text-cyan-800 bg-cyan-500/10 border border-cyan-500/20">
                Dealer Answers
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Frequently Asked Contractor Questions
              </h2>
            </div>

            <div className="rounded-3xl overflow-hidden border border-slate-200/90 bg-white shadow-xs divide-y divide-slate-100">
              {FAQS.map((faq, i) => (
                <div key={i}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50/60 transition cursor-pointer"
                  >
                    <span className="font-extrabold text-xs sm:text-sm text-slate-900 pr-4 leading-snug">
                      {faq.q}
                    </span>
                    <span
                      className={`size-7 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                        openFaq === i
                          ? "bg-cyan-600 text-white border-cyan-600"
                          : "border-slate-200 text-slate-400"
                      }`}
                    >
                      <ChevronDown
                        className={`size-3.5 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed font-medium border-t border-slate-100 pt-3">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── TRADE CTA BANNER ─── */}
        <section className="py-[50px] bg-background">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#061220] via-[#091f38] to-[#040d1a] border border-cyan-500/20 p-6 sm:p-12 text-white shadow-[0_25px_70px_-20px_rgba(0,109,171,0.35)] text-center"
            >
              {/* Top Accent Gradient Line */}
              <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest shadow-lg">
                  <Sparkles className="size-3.5" />
                  Instant Trade Access
                </span>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                  Ready to Experience the Direct Wholesale Advantage?
                </h2>

                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                  Shop online immediately or open a commercial trade account for volume quotes and
                  Net-30 billing terms with zero setup fees.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <Link
                    to="/contact"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 active:scale-95 text-white font-extrabold text-xs sm:text-sm shadow-[0_8px_25px_rgba(6,182,212,0.35)] hover:scale-105 transition-all duration-200 cursor-pointer"
                  >
                    <span>Open Commercial Account</span>
                    <ArrowRight className="size-4" />
                  </Link>

                  <Link
                    to="/shop/$category"
                    params={{ category: "all" }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-sm backdrop-blur-md hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                  >
                    <span>Browse 4,982+ SKUs</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
