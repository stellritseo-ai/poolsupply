import { ArrowRight, ShieldCheck, Award, Lock, Sparkles, CheckCircle2 } from "lucide-react";
import logo from "@/assets/logo.png";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { subscribeEmail } from "@/lib/api/subscribers.functions";

const ROUTE_MAP: Record<string, string> = {
  "About Us": "/about",
  "About Distributor": "/about",
  "Contact Us": "/contact",
  "Why Choose Us": "/why-us",
  "Pool Pumps": "/shop/commercial-pool-pumps",
  "Commercial Pool Pumps": "/shop/commercial-pool-pumps",
  "Variable Speed Pool Pumps": "/shop/variable-speed-pool-pumps",
  "Pool Pump Motors": "/shop/pool-pump-motors",
  Heaters: "/shop/pool-heaters",
  "Pool Heaters": "/shop/pool-heaters",
  "Gas Pool Heaters": "/shop/gas-pool-heaters",
  "Pool Heat Pumps": "/shop/pool-heat-pumps",
  Filters: "/shop/commercial-pool-filters",
  "Commercial Pool Filters": "/shop/commercial-pool-filters",
  "Cartridge Pool Filters": "/shop/cartridge-pool-filters",
  "DE Pool Filters": "/shop/de-pool-filters",
  Lights: "/shop/pool-lights",
  "LED Pool Lights": "/shop/led-pool-lights",
  Cleaners: "/shop/robotic-pool-cleaners",
  "Robotic Pool Cleaners": "/shop/robotic-pool-cleaners",
  Automation: "/shop/pool-automation-systems",
  "Pool Automation Systems": "/shop/pool-automation-systems",
  "Salt Chlorine Generators": "/shop/salt-chlorine-generators",
  "Pool Chemicals": "/shop/pool-chemicals",
  "Pool Plumbing & Parts": "/shop/pool-plumbing-and-parts",
  "Pool Safety Equipment": "/shop/pool-safety-equipment",
  Pentair: "/brands/pentair",
  Hayward: "/brands/hayward",
  Jandy: "/brands/jandy",
  Raypak: "/brands/raypak",
  Zodiac: "/brands/zodiac",
  Waterway: "/brands/waterway",
  Maytronics: "/brands/maytronics",
  Polaris: "/brands/polaris",
  "Equipment Sizing Wizard": "/finder",
  "Pool Heating Time Calculator": "/pool-heating-time-calculator",
  "Pool Chemical & Salt Calculator": "/pool-chemical-calculator",
  "2027 Pool Cost Study": "/pool-maintenance-cost-study",
  "OEM Manuals & Spec Hub": "/pool-equipment-manuals",
  "Buying Guides": "/guides",
  "Pool Pump Buying Guide": "/guides/pool-pump-buying-guide",
  "Equipment Comparisons": "/comparisons",
  "Regional Distribution Hubs": "/hubs",
  "Nashville Central Hub": "/hubs/nashville-tn",
  "Dallas Distribution Hub": "/hubs/dallas-tx",
  "Orlando Distribution Hub": "/hubs/orlando-fl",
  "Los Angeles Distribution Hub": "/hubs/los-angeles-ca",
  "Filter Sizing & Care": "/guides/pool-filter-buying-guide",
  "Verified Reviews": "/reviews",
  "Energy Savings Calculator": "/finder",
  "Commercial Accounts": "/contact",
  "Warranty & Support": "/contact",
  "Shipping Policy": "/shipping-policy",
  "Return Policy": "/return-policy",
  "Privacy Policy": "/privacy-policy",
  "Terms & Conditions": "/terms-and-conditions",
  "Terms and Conditions": "/terms-and-conditions",
  "Blog & Resources": "/blog",
  Blog: "/blog",
};

const cols = [
  {
    title: "Equipment Categories",
    links: [
      "Commercial Pool Pumps",
      "Variable Speed Pool Pumps",
      "Gas Pool Heaters",
      "Cartridge Pool Filters",
      "Pool Automation Systems",
      "Salt Chlorine Generators",
      "LED Pool Lights",
      "Robotic Pool Cleaners",
    ],
  },
  {
    title: "Equipment Brands",
    links: [
      "Pentair",
      "Hayward",
      "Jandy",
      "Raypak",
      "Zodiac",
      "Waterway",
      "Maytronics",
      "Polaris",
    ],
  },
  {
    title: "Technical Resources",
    links: [
      "Equipment Sizing Wizard",
      "Pool Heating Time Calculator",
      "Pool Chemical & Salt Calculator",
      "2027 Pool Cost Study",
      "OEM Manuals & Spec Hub",
      "Buying Guides",
      "Equipment Comparisons",
      "Blog & Resources",
      "Pool Plumbing & Parts",
      "Pool Safety Equipment",
    ],
  },
  {
    title: "Company & Support",
    links: [
      "About Us",
      "Commercial Accounts",
      "Regional Distribution Hubs",
      "Shipping Policy",
      "Return Policy",
      "Why Choose Us",
      "Verified Reviews",
      "Contact Us",
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await subscribeEmail({ data: { email } });
      if (res.success) {
        toast.success("Successfully subscribed to wholesale product updates!");
        setEmail("");
      } else {
        toast.error(res.error || "Failed to subscribe.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="relative bg-slate-950 text-slate-300 overflow-hidden font-sans border-t border-slate-800/80">
      {/* Top Accent Gradient Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />

      {/* Background Soft Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        {/* Newsletter Banner Box */}
        <div className="mb-12 p-6 sm:p-8 lg:p-10 rounded-[2rem] bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-[#040d1a] border border-cyan-500/20 shadow-xl backdrop-blur-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest text-cyan-400 bg-cyan-950/80 border border-cyan-800/60">
              <span className="size-1.5 rounded-full bg-cyan-400 animate-pulse" /> Exclusive Trade
              Alerts
            </span>
            <h3 className="text-lg sm:text-xl md:text-[22px] lg:text-[25px] font-black text-white tracking-tight whitespace-normal lg:whitespace-nowrap">
              Get Wholesale Price Drop & Inventory Alerts
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
              Subscribe for notifications on factory rebates, commercial volume pricing, and new
              pool equipment SKU arrivals.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 shrink-0"
          >
            <input
              type="email"
              required
              disabled={isSubmitting}
              placeholder="Enter your contractor email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 px-4 rounded-xl bg-slate-950/80 border border-slate-700/80 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all sm:w-72 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs transition-all shadow-md hover:shadow-cyan-500/25 flex items-center justify-center gap-2 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <span>{isSubmitting ? "Subscribing..." : "Join Trade List"}</span>
              <ArrowRight className="size-3.5" />
            </button>
          </form>
        </div>

        {/* Main Footer Links & Info Grid */}
        <div className="grid lg:grid-cols-12 gap-10 mb-12">
          {/* Company Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Pool Supply Wholesalers Logo"
                width={180}
                height={56}
                className="h-12 sm:h-14 w-auto object-contain brightness-0 invert drop-shadow-[0_0_15px_rgba(6,182,212,0.2)]"
              />
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Pool Supply Wholesalers supplies commercial-grade and residential pool equipment,
              variable speed pumps, gas heaters, filters, salt chlorinators, automation systems,
              and OEM replacement parts across the United States.
            </p>

            <address className="not-italic text-xs text-slate-400 space-y-1.5 pt-2 border-t border-slate-800/80 max-w-sm">
              <p className="font-bold text-white">Pool Supply Wholesalers</p>
              <p>412 Ezell Pike, Nashville, TN 37217</p>
              <p>
                Phone:{" "}
                <a href="tel:+18022650320" className="text-cyan-400 hover:underline font-semibold">
                  +1 (802) 265-0320
                </a>
              </p>
              <p>
                Email:{" "}
                <a
                  href="mailto:sales@psws.us"
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  sales@psws.us
                </a>
              </p>
              <p className="text-slate-500">Hours: Mon–Fri, 8:00 AM – 5:00 PM CT</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                <a
                  href="https://www.google.com/maps/place/Pool+Supply+Wholesalers/@36.0966917,-86.6731171,17z/data=!3m1!4b1!4m6!3m5!1s0x88646f70a84099cb:0x52606fa42aa95036!8m2!3d36.0966917!4d-86.6731171!16s%2Fg%2F11p7hb0fqz"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  View on Google Maps →
                </a>
                <span className="text-slate-600">•</span>
                <a
                  href="https://g.page/r/CTZQqSqkb2BSEBM/review"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:underline font-semibold"
                >
                  Leave a Google Review
                </a>
              </p>
            </address>
          </div>

          {/* Navigation Links Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {cols.map((c) => (
              <div key={c.title} className="space-y-3.5">
                <h4 className="text-white font-extrabold text-xs tracking-wider uppercase border-b border-slate-800 pb-2">
                  {c.title}
                </h4>
                <ul className="space-y-2 text-xs font-medium text-slate-400">
                  {c.links.map((l) => {
                    const targetRoute =
                      ROUTE_MAP[l] || `/shop/${l.toLowerCase().replace(/ /g, "-")}`;
                    return (
                      <li key={l}>
                        <Link
                          to={targetRoute as any}
                          className="hover:text-cyan-400 hover:translate-x-1 transition-all duration-200 inline-block py-0.5"
                        >
                          {l}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Badges Strip */}
        <div className="py-5 my-6 border-y border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
            <ShieldCheck className="size-4 text-cyan-400 shrink-0" />
            <span>Genuine OEM Pool Equipment</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
            <Award className="size-4 text-cyan-400 shrink-0" />
            <span>Commercial & Residential Sizing Support</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
            <Lock className="size-4 text-cyan-400 shrink-0" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
            <Sparkles className="size-4 text-cyan-400 shrink-0" />
            <span>Free Nationwide Shipping</span>
          </div>
        </div>

        {/* Bottom Copyright & Credits */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
          <p>© {new Date().getFullYear()} Pool Supply Wholesalers. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/shipping-policy" className="hover:text-cyan-400 transition-colors">
              Shipping Policy
            </Link>
            <Link to="/return-policy" className="hover:text-cyan-400 transition-colors">
              Return Policy
            </Link>
            <Link to="/privacy-policy" className="hover:text-cyan-400 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-cyan-400 transition-colors">
              Terms & Conditions
            </Link>
            <p className="text-slate-400">
              Design By{" "}
              <a
                href="https://stellrit.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline transition-colors"
              >
                StellR IT LLC
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
