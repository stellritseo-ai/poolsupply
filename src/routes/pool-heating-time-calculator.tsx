import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  Flame,
  Calculator,
  Clock,
  Thermometer,
  Droplets,
  ChevronRight,
  ArrowRight,
  Info,
  HelpCircle,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/pool-heating-time-calculator";

const HEATER_FAQS = [
  {
    q: "What is the exact formula to calculate how long it takes to heat a pool?",
    a: "Multiply pool volume (gallons) × 8.34 lbs/gal × desired temperature rise (°F) to get total BTUs required. Then divide total BTUs by effective heater output (rated BTU/hr × thermal efficiency, typically 0.84 for modern gas heaters or 1.0 for rated heat pumps). Formula: Hours = (Gallons × 8.34 × ΔT) ÷ (Heater BTU × Efficiency).",
  },
  {
    q: "How long does a 400,000 BTU gas heater take to heat a 20,000-gallon pool by 15°F?",
    a: "A 20,000-gallon pool requires 20,000 × 8.34 × 15 = 2,502,000 BTUs. At 84% thermal efficiency, a 400,000 BTU heater delivers 336,000 effective BTU/hr, heating the pool by 15°F in approximately 7.4 hours (about 2.0°F per hour) under calm conditions with a cover.",
  },
  {
    q: "How fast does a pool heat pump heat water compared to a gas heater?",
    a: "A 140,000 BTU electric heat pump typically raises a 20,000-gallon pool by 0.6°F–0.8°F per hour (about 18–24 hours for a 15°F rise), whereas a 400,000 BTU gas heater raises the same pool ~2.0°F per hour (about 7.5 hours). Heat pumps cost significantly less per degree to maintain temperature, while gas heaters excel at rapid weekend or spa heating.",
  },
  {
    q: "How much faster does a pool heat with a solar cover?",
    a: "Up to 70% of pool heat loss occurs through surface evaporation. Using a solar blanket or automatic safety cover while heating can cut heat-up time by 20%–40% in cool or breezy weather and dramatically lowers fuel or electricity cost.",
  },
];

const REFERENCE_VOLUMES = [10000, 15000, 20000, 30000, 50000];
const REFERENCE_HEATERS = [
  { label: "100,000 BTU Heat Pump", btu: 100000, eff: 1.0 },
  { label: "140,000 BTU Heat Pump", btu: 140000, eff: 1.0 },
  { label: "200,000 BTU Gas (84%)", btu: 200000, eff: 0.84 },
  { label: "250,000 BTU Gas (84%)", btu: 250000, eff: 0.84 },
  { label: "400,000 BTU Gas (84%)", btu: 400000, eff: 0.84 },
];

export const Route = createFileRoute("/pool-heating-time-calculator")({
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
        {
          "@type": "ListItem",
          position: 2,
          name: "Pool Heating Time Calculator",
          item: PAGE_URL,
        },
      ],
    };

    const appLd = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Pool Heating Time & BTU Calculator",
      url: PAGE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description:
        "Calculate how long it takes to heat any swimming pool or spa using exact BTU physics: Hours = (Gallons × 8.34 × Temperature Rise °F) ÷ (Heater BTU × Thermal Efficiency).",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HEATER_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    return {
      meta: [
        {
          title:
            "Pool Heating Time Calculator & BTU Formula (Gas & Heat Pump) | Pool Supply Wholesalers",
        },
        {
          name: "description",
          content:
            "Calculate exactly how long it takes to heat your swimming pool or spa. Includes interactive BTU calculator, step-by-step pool heating time formula, gas vs. heat pump chart, and heater recommendations.",
        },
        {
          name: "keywords",
          content:
            "pool heating time calculator, how long does it take to heat a pool, pool heater btu formula, 400000 btu pool heater heating time, pool heat pump heating time chart",
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        {
          property: "og:title",
          content: "Pool Heating Time Calculator & BTU Formula | Pool Supply Wholesalers",
        },
        {
          property: "og:description",
          content:
            "Free interactive swimming pool heating time calculator with exact BTU formula and reference charts for 10,000 to 50,000 gallon pools.",
        },
        { property: "og:url", content: PAGE_URL },
        { property: "og:type", content: "website" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(appLd) },
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
      ],
    };
  },
  component: PoolHeatingTimeCalculatorPage,
});

function PoolHeatingTimeCalculatorPage() {
  const [gallons, setGallons] = useState(20000);
  const [startTemp, setStartTemp] = useState(68);
  const [targetTemp, setTargetTemp] = useState(84);
  const [heaterType, setHeaterType] = useState<"gas" | "heatpump">("gas");
  const [heaterBtu, setHeaterBtu] = useState(400000);
  const [efficiency, setEfficiency] = useState(84);
  const [hasCover, setHasCover] = useState(true);

  const handleHeaterTypeChange = (nextType: "gas" | "heatpump") => {
    setHeaterType(nextType);
    if (nextType === "gas") {
      setHeaterBtu(400000);
      setEfficiency(84);
    } else {
      setHeaterBtu(140000);
      setEfficiency(100);
    }
  };

  const results = useMemo(() => {
    const safeGallons = Math.max(200, Number(gallons) || 0);
    const deltaT = Math.max(0, (Number(targetTemp) || 0) - (Number(startTemp) || 0));
    const safeBtu = Math.max(10000, Number(heaterBtu) || 100000);
    const effDecimal = Math.min(1, Math.max(0.5, (Number(efficiency) || 84) / 100));

    // Weight of water = 8.34 lbs/gal; 1 BTU raises 1 lb of water by 1°F
    const rawBtusRequired = safeGallons * 8.34 * deltaT;
    // Uncovered pools lose ~20% extra heat to surface evaporation during heat-up
    const evaporationFactor = hasCover ? 1.0 : 1.2;
    const totalBtus = rawBtusRequired * evaporationFactor;
    const effectiveOutputBtuHr = safeBtu * effDecimal;
    const hours = deltaT > 0 ? totalBtus / effectiveOutputBtuHr : 0;
    const degreesPerHour = hours > 0 ? deltaT / hours : 0;

    return {
      deltaT,
      totalBtus,
      effectiveOutputBtuHr,
      hours,
      degreesPerHour,
    };
  }, [gallons, startTemp, targetTemp, heaterBtu, efficiency, hasCover]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Header alwaysDark />

      <main className="flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-semibold text-slate-500"
          >
            <Link to="/" className="hover:text-cyan-700 transition">
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <Link to="/finder" className="hover:text-cyan-700 transition">
              Calculators &amp; Sizing
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-slate-900 font-bold">Pool Heating Time Calculator</span>
          </nav>

          {/* Hero Header */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-10 border border-slate-800">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold uppercase tracking-widest mb-4">
              <Flame className="size-3.5" />
              Pool Heating Formula &amp; BTU Tool
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Pool Heating Time Calculator
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Find out exactly how many hours it takes to heat your residential or commercial swimming
              pool or spa. Uses standard thermodynamic water-heating physics (8.34 lbs/gallon) for
              natural gas, propane, and electric heat pump pool heaters.
            </p>
          </div>

          {/* Interactive Calculator Grid */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Calculator className="size-5 text-cyan-600" />
                  Enter Pool &amp; Heater Specs
                </h2>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleHeaterTypeChange("gas")}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      heaterType === "gas"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Gas / Propane
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHeaterTypeChange("heatpump")}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      heaterType === "heatpump"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Heat Pump
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                    Pool Volume (Gallons)
                  </label>
                  <input
                    type="number"
                    min={200}
                    max={500000}
                    step={500}
                    value={gallons}
                    onChange={(e) => setGallons(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[10000, 15000, 20000, 30000, 50000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setGallons(v)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-[11px] font-bold text-slate-600 cursor-pointer"
                      >
                        {(v / 1000).toFixed(0)}k gal
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                    Heater Output (BTU / hr)
                  </label>
                  <input
                    type="number"
                    min={20000}
                    max={2000000}
                    step={10000}
                    value={heaterBtu}
                    onChange={(e) => setHeaterBtu(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(heaterType === "gas"
                      ? [200000, 250000, 300000, 400000]
                      : [80000, 100000, 125000, 140000]
                    ).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setHeaterBtu(b)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-[11px] font-bold text-slate-600 cursor-pointer"
                      >
                        {(b / 1000).toFixed(0)}k BTU
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                    Starting Water Temp (°F)
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={102}
                    value={startTemp}
                    onChange={(e) => setStartTemp(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                    Desired Water Temp (°F)
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={104}
                    value={targetTemp}
                    onChange={(e) => setTargetTemp(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                    Thermal Efficiency (%)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={efficiency}
                    onChange={(e) => setEfficiency(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Typical: 84% standard gas, 95% condensing gas, 100% rated heat pump.
                  </p>
                </div>

                <div className="flex flex-col justify-center">
                  <label className="inline-flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasCover}
                      onChange={(e) => setHasCover(e.target.checked)}
                      className="size-4 rounded accent-cyan-600"
                    />
                    Pool Cover Used During Heat-Up
                  </label>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Uncovered pools add ~20% evaporative heat loss during initial heat-up.
                  </p>
                </div>
              </div>
            </div>

            {/* Live Results Card */}
            <div className="lg:col-span-5 bg-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
              <div className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">
                Estimated Heat-Up Time
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-black tracking-tight text-white">
                  {results.hours.toFixed(1)}
                </span>
                <span className="text-lg font-bold text-slate-300">hours</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                    <Thermometer className="size-3.5 text-cyan-400" />
                    Temp Rise (ΔT)
                  </div>
                  <div className="text-xl font-extrabold text-white mt-1">
                    +{results.deltaT}°F
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                    <Clock className="size-3.5 text-cyan-400" />
                    Heat Rate
                  </div>
                  <div className="text-xl font-extrabold text-white mt-1">
                    {results.degreesPerHour.toFixed(2)}°F / hr
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 col-span-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-slate-400">
                    <Droplets className="size-3.5 text-cyan-400" />
                    Total Energy Required
                  </div>
                  <div className="text-lg font-extrabold text-cyan-300 mt-1">
                    {Math.round(results.totalBtus).toLocaleString()} BTUs
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Effective Heater Output: {Math.round(results.effectiveOutputBtuHr).toLocaleString()} BTU/hr
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2.5">
                <Link
                  to="/shop/$category"
                  params={{ category: heaterType === "gas" ? "gas-pool-heaters" : "pool-heat-pumps" }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm transition"
                >
                  Shop {heaterType === "gas" ? "Gas & Propane Pool Heaters" : "Electric Pool Heat Pumps"}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/finder"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs transition"
                >
                  Open Full Pump, Filter &amp; Heater Sizing Wizard
                </Link>
              </div>
            </div>
          </div>

          {/* Citable Engineering Formula Box */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900">
              How to Calculate Pool Heating Time (Exact BTU Formula)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              One British Thermal Unit (BTU) is the energy required to raise <strong>1 pound of water by 1°F</strong>.
              Because 1 US gallon of water weighs <strong>8.34 pounds</strong>, you can calculate the exact heat-up
              time for any swimming pool or spa using this two-step engineering formula:
            </p>
            <div className="rounded-2xl bg-slate-950 text-cyan-300 font-mono text-xs sm:text-sm p-5 space-y-2 overflow-x-auto">
              <div>1. Total BTUs Needed = Pool Gallons × 8.34 × (Target °F − Starting °F)</div>
              <div>2. Heating Time (Hours) = Total BTUs Needed ÷ (Rated Heater BTU/hr × Efficiency)</div>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-slate-500 pt-1">
              <Info className="size-4 text-cyan-600 shrink-0 mt-0.5" />
              <span>
                Note: Real-world heating times vary with ambient air temperature, wind speed, pool
                surface area, and whether a solar cover is installed. For heat pumps, actual BTU output
                declines when outdoor air temperatures fall below 60°F.
              </span>
            </div>
          </section>

          {/* Reference Chart Table (15°F Rise, Covered Pool) */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Pool Heating Time Reference Chart (15°F Temperature Rise)
            </h2>
            <p className="text-sm text-slate-600">
              Estimated hours to raise a covered pool by <strong>15°F</strong> (e.g., from 68°F to 83°F)
              by pool volume and heater size:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-700">
                    <th className="py-3 pr-4 font-extrabold">Heater Size &amp; Type</th>
                    {REFERENCE_VOLUMES.map((vol) => (
                      <th key={vol} className="py-3 px-3 font-extrabold text-right">
                        {(vol / 1000).toFixed(0)},000 gal
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {REFERENCE_HEATERS.map((h) => (
                    <tr key={h.label} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-bold text-slate-900">{h.label}</td>
                      {REFERENCE_VOLUMES.map((vol) => {
                        const hrs = (vol * 8.34 * 15) / (h.btu * h.eff);
                        return (
                          <td key={vol} className="py-3 px-3 text-right font-semibold text-slate-700">
                            {hrs.toFixed(1)} hrs
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <HelpCircle className="size-6 text-cyan-600" />
              Pool Heating Time &amp; Heater Sizing FAQs
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {HEATER_FAQS.map((faq) => (
                <article
                  key={faq.q}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs"
                >
                  <h3 className="font-extrabold text-base text-slate-900 mb-2">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
