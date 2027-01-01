import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  BarChart3,
  Zap,
  DollarSign,
  Wrench,
  ChevronRight,
  ArrowRight,
  HelpCircle,
  BookOpen,
  Building2,
  Copy,
  Check,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/pool-maintenance-cost-study";

const ANNUAL_BREAKDOWN_ROWS = [
  {
    category: "Circulation Electricity (Variable-Speed Pump)",
    diyLow: "$240",
    diyHigh: "$480",
    proService: "$240 – $480",
    notes: "Based on $0.16/kWh US avg; single-speed pumps run $850–$1,450/yr.",
  },
  {
    category: "Sanitizer & Water Balance Chemicals",
    diyLow: "$450",
    diyHigh: "$900",
    proService: "Included in service or +$350/yr",
    notes: "Liquid chlorine/cal-hypo, muriatic acid, baking soda, CYA & test reagents.",
  },
  {
    category: "Weekly Cleaning / Service Labor",
    diyLow: "$0 (DIY)",
    diyHigh: "$0 (DIY)",
    proService: "$1,600 – $3,000",
    notes: "Typical US weekly pool service averages $135–$250/month across 12 months.",
  },
  {
    category: "Spring Opening & Fall Winterization",
    diyLow: "$75",
    diyHigh: "$175",
    proService: "$500 – $950",
    notes: "Freeze plugs, antifreeze, cover hardware, or pro opening/closing visits.",
  },
  {
    category: "Water Top-Off & Backwash Replacement",
    diyLow: "$80",
    diyHigh: "$240",
    proService: "$80 – $240",
    notes: "Evaporation averages 1–2 inches/week in summer; cartridge filters save water.",
  },
  {
    category: "Annualized Equipment & Wear-Parts Reserve",
    diyLow: "$450",
    diyHigh: "$850",
    proService: "$550 – $1,050",
    notes: "Amortized replacement cartridges, shaft seals, O-rings, salt cells & cleaner parts.",
  },
  {
    category: "Estimated Annual Total (Unheated)",
    diyLow: "$1,295",
    diyHigh: "$2,645",
    proService: "$2,970 – $5,720",
    notes: "Add $350–$1,400/yr if actively heating water with a heat pump or gas heater.",
  },
];

const VSP_PAYBACK_ROWS = [
  {
    metric: "Typical Power Draw (Filtration)",
    singleSpeed: "1,850 – 2,200 Watts (3,450 RPM)",
    variableSpeed: "220 – 450 Watts (1,400–2,000 RPM)",
  },
  {
    metric: "Daily Energy (10 hrs/day)",
    singleSpeed: "18.5 – 22.0 kWh / day",
    variableSpeed: "2.8 – 4.5 kWh / day",
  },
  {
    metric: "Annual Electricity (240-Day Season @ $0.16/kWh)",
    singleSpeed: "$710 – $845 / year",
    variableSpeed: "$108 – $173 / year",
  },
  {
    metric: "Year-Round Electricity (365 Days @ $0.16/kWh)",
    singleSpeed: "$1,080 – $1,285 / year",
    variableSpeed: "$164 – $263 / year",
  },
  {
    metric: "Estimated 5-Year Electricity Cost (Year-Round)",
    singleSpeed: "$5,400 – $6,425",
    variableSpeed: "$820 – $1,315",
  },
  {
    metric: "5-Year Net Electricity Savings",
    singleSpeed: "Baseline",
    variableSpeed: "$4,580 – $5,110 saved",
  },
];

const EQUIPMENT_LIFESPAN_ROWS = [
  {
    equipment: "Variable-Speed Pool Pump (1.5–3.0 THP)",
    lifespan: "8 – 12 years",
    equipmentRange: "$900 – $2,200",
    wearParts: "Shaft seal & O-rings every 2–4 yrs",
    shopSlug: "variable-speed-pool-pumps",
  },
  {
    equipment: "Cartridge Pool Filter (Complete Tank)",
    lifespan: "10 – 15 years",
    equipmentRange: "$750 – $1,900",
    wearParts: "Replacement cartridges every 3–5 yrs ($180–$450)",
    shopSlug: "cartridge-pool-filters",
  },
  {
    equipment: "Gas Pool Heater (200k–400k BTU)",
    lifespan: "7 – 12 years",
    equipmentRange: "$2,200 – $4,600",
    wearParts: "Igniter, temp sensors, manifold/bypass kits",
    shopSlug: "gas-pool-heaters",
  },
  {
    equipment: "Electric Pool Heat Pump (90k–140k BTU)",
    lifespan: "10 – 15 years",
    equipmentRange: "$3,200 – $6,000",
    wearParts: "Fan capacitor, defrost sensor, titanium coil",
    shopSlug: "pool-heat-pumps",
  },
  {
    equipment: "Salt Chlorine Generator (Power Center + Cell)",
    lifespan: "Cell: 3–7 yrs · Panel: 10+ yrs",
    equipmentRange: "$1,100 – $2,400",
    wearParts: "Replacement salt cell ($550–$1,200 every 10,000 hrs)",
    shopSlug: "salt-chlorine-generators",
  },
  {
    equipment: "Robotic Pool Cleaner",
    lifespan: "5 – 8 years",
    equipmentRange: "$650 – $1,800",
    wearParts: "Tracks, climbing rings, fine filter baskets",
    shopSlug: "robotic-pool-cleaners",
  },
  {
    equipment: "Pool Automation System",
    lifespan: "10 – 15 years",
    equipmentRange: "$1,200 – $3,500",
    wearParts: "Valve actuators, temp sensors, relays",
    shopSlug: "pool-automation-systems",
  },
];

const STUDY_FAQS = [
  {
    q: "How much does it cost to maintain an in-ground swimming pool per year in 2027?",
    a: "A typical 15,000–25,000 gallon residential in-ground pool costs roughly $1,300 to $2,650 per year when maintained DIY (covering variable-speed pump electricity, chemicals, water top-offs, and an annualized replacement-parts reserve), or $2,970 to $5,720 per year with weekly professional pool service. Active pool heating adds $350 to $1,400+ per year depending on fuel type and cover usage.",
  },
  {
    q: "How much electricity does a variable-speed pool pump actually save?",
    a: "Under the hydraulic Pump Affinity Law, cutting pump RPM in half reduces power consumption by roughly 87.5% (power scales with the cube of speed). Switching from a 2,000W single-speed pump to a variable-speed pump running low-speed filtration typically cuts annual electricity cost from $710–$1,285 down to $110–$265 at $0.16/kWh—saving $600 to $1,000+ every year.",
  },
  {
    q: "Is a saltwater pool cheaper to maintain than a traditional chlorine pool?",
    a: "Saltwater pools lower annual chemical purchases by roughly $150–$350/year (salt bags cost far less than liquid chlorine or cal-hypo), though owners still buy muriatic acid and stabilizer and must budget $550–$1,200 every 3–7 years for a replacement salt cell. Over a 10-year cycle, total ownership cost is usually within 5%–15% of traditional liquid chlorine.",
  },
  {
    q: "What is the biggest hidden cost of owning a pool?",
    a: "Skipping preventive wear-part replacements and running uncalibrated single-speed pumps. A $25 leaking mechanical shaft seal left unreplaced can corrode a $450+ pump motor bearing, and heating an uncovered pool loses up to 70% of heat to surface evaporation.",
  },
  {
    q: "Can journalists or bloggers cite the data tables in this study?",
    a: "Yes. Journalists, homeowners, and industry blogs are welcome to quote or reference our formulas and cost benchmarks with attribution and a link to https://www.poolsupplywholesalers.com/pool-maintenance-cost-study.",
  },
];

export const Route = createFileRoute("/pool-maintenance-cost-study")({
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
          name: "2027 Pool Ownership & Maintenance Cost Study",
          item: PAGE_URL,
        },
      ],
    };

    const articleLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "2027 Swimming Pool Ownership, Energy & Equipment Maintenance Cost Study",
      description:
        "Data-backed engineering and utility-rate breakdown of annual swimming pool ownership costs, DIY vs. service expenses, variable-speed pump 5-year payback, and OEM equipment lifespans.",
      url: PAGE_URL,
      datePublished: "2027-01-01",
      dateModified: "2027-01-01",
      author: {
        "@type": "Person",
        name: "Jonathan Rodriguez",
        jobTitle: "Owner",
        worksFor: {
          "@type": "Organization",
          name: "Pool Supply Wholesalers",
          url: "https://www.poolsupplywholesalers.com",
        },
      },
      publisher: {
        "@type": "Organization",
        name: "Pool Supply Wholesalers",
        url: "https://www.poolsupplywholesalers.com",
        logo: {
          "@type": "ImageObject",
          url: "https://www.poolsupplywholesalers.com/logo.png",
        },
      },
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: STUDY_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    return {
      meta: [
        {
          title:
            "2027 Pool Maintenance & Ownership Cost Study (Energy, Chemicals & Equipment) | Pool Supply Wholesalers",
        },
        {
          name: "description",
          content:
            "How much does a pool cost per year in 2027? Interactive pool cost calculator, DIY vs. weekly service breakdown, variable-speed pump 5-year energy payback, and equipment lifespan benchmarks.",
        },
        {
          name: "keywords",
          content:
            "pool maintenance cost per year, cost to own a pool 2027, swimming pool electricity cost, variable speed pool pump savings, saltwater vs chlorine pool cost, pool equipment replacement cost",
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        {
          property: "og:title",
          content: "2027 Swimming Pool Ownership & Maintenance Cost Study | Pool Supply Wholesalers",
        },
        {
          property: "og:description",
          content:
            "Engineering & utility-rate breakdown of annual swimming pool electricity, chemical, heating, and equipment replacement costs.",
        },
        { property: "og:url", content: PAGE_URL },
        { property: "og:type", content: "article" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(articleLd) },
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
      ],
    };
  },
  component: PoolMaintenanceCostStudyPage,
});

function PoolMaintenanceCostStudyPage() {
  const [gallons, setGallons] = useState(20000);
  const [seasonMonths, setSeasonMonths] = useState(8);
  const [kwhRate, setKwhRate] = useState(0.16);
  const [pumpType, setPumpType] = useState<"vsp" | "single">("vsp");
  const [careMode, setCareMode] = useState<"diy" | "pro">("diy");
  const [heatingMode, setHeatingMode] = useState<"none" | "heatpump" | "gas">("none");
  const [copiedCitation, setCopiedCitation] = useState(false);

  const estimate = useMemo(() => {
    const safeGal = Math.max(5000, Number(gallons) || 20000);
    const months = Math.min(12, Math.max(3, Number(seasonMonths) || 8));
    const days = months * 30;
    const rate = Math.max(0.05, Number(kwhRate) || 0.16);
    const sizeFactor = safeGal / 20000;

    // Pump electricity: VSP ~3.6 kWh/day vs Single-Speed ~19.5 kWh/day (10 hrs/day baseline)
    const dailyKwh = pumpType === "vsp" ? 3.6 * Math.pow(sizeFactor, 0.5) : 19.5 * Math.pow(sizeFactor, 0.35);
    const electricCost = Math.round(dailyKwh * days * rate);
    const singleSpeedAlt = Math.round(19.5 * Math.pow(sizeFactor, 0.35) * days * rate);
    const vspAlt = Math.round(3.6 * Math.pow(sizeFactor, 0.5) * days * rate);
    const potentialVspSavings = Math.max(0, singleSpeedAlt - vspAlt);

    // Chemicals: ~$68/mo baseline for 20k gal
    const chemicalCost = Math.round(68 * months * sizeFactor);

    // Water + seasonal opening/closing + amortized parts reserve
    const waterAndParts = Math.round((160 + 580) * Math.pow(sizeFactor, 0.5));

    // Weekly Pro Service labor (~$185/mo average)
    const serviceLabor = careMode === "pro" ? Math.round(185 * months) : 0;

    // Heating estimate (heat pump ~$65/mo heated vs gas ~$145/mo heated)
    const heatingCost =
      heatingMode === "heatpump"
        ? Math.round(65 * Math.min(months, 6) * sizeFactor)
        : heatingMode === "gas"
          ? Math.round(145 * Math.min(months, 6) * sizeFactor)
          : 0;

    const totalAnnual = electricCost + chemicalCost + waterAndParts + serviceLabor + heatingCost;
    const monthlyAvg = Math.round(totalAnnual / 12);

    return {
      electricCost,
      chemicalCost,
      waterAndParts,
      serviceLabor,
      heatingCost,
      totalAnnual,
      monthlyAvg,
      potentialVspSavings,
    };
  }, [gallons, seasonMonths, kwhRate, pumpType, careMode, heatingMode]);

  const citationText = `Pool Supply Wholesalers (2027), "2027 Swimming Pool Ownership, Energy & Equipment Maintenance Cost Study," ${PAGE_URL}`;

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2500);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-cyan-500/20">
      <Header />

      <main className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 mb-6"
        >
          <Link to="/" className="hover:text-cyan-700 font-medium transition-colors">
            Home
          </Link>
          <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
          <Link to="/guides" className="hover:text-cyan-700 font-medium transition-colors">
            Technical Resources
          </Link>
          <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-slate-900 font-semibold">2027 Pool Cost Study</span>
        </nav>

        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-[#06233d] to-slate-900 text-white p-7 sm:p-10 lg:p-12 shadow-xl border border-slate-800 mb-10">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-4">
              <BarChart3 className="size-3.5" aria-hidden="true" /> 2027 Engineering &amp; Cost Benchmarks
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
              2027 Swimming Pool Ownership, Energy &amp; Equipment Maintenance Cost Study
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl mb-6">
              A transparent, formula-backed cost breakdown for residential and commercial pool
              owners—covering annual electricity, chemicals, weekly service vs. DIY care, DOE
              variable-speed pump payback, and OEM equipment replacement cycles.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs uppercase tracking-wider text-cyan-300 font-bold">
                  DIY Annual Average
                </p>
                <p className="text-2xl font-black mt-1">$1,295 – $2,645</p>
                <p className="text-xs text-slate-300 mt-0.5">Unheated 15k–25k gal pool</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <p className="text-xs uppercase tracking-wider text-cyan-300 font-bold">
                  With Weekly Pro Service
                </p>
                <p className="text-2xl font-black mt-1">$2,970 – $5,720</p>
                <p className="text-xs text-slate-300 mt-0.5">Includes routine service labor</p>
              </div>
              <div className="rounded-2xl bg-cyan-500/20 border border-cyan-400/40 p-4">
                <p className="text-xs uppercase tracking-wider text-cyan-200 font-bold">
                  5-Year VSP Pump Savings
                </p>
                <p className="text-2xl font-black mt-1">$4,580 – $5,110</p>
                <p className="text-xs text-cyan-100 mt-0.5">Year-round @ $0.16/kWh</p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Cost Estimator */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          <form
            aria-labelledby="cost-calc-heading"
            onSubmit={(e) => e.preventDefault()}
            className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
          >
            <div>
              <h2 id="cost-calc-heading" className="text-2xl font-black text-slate-950">
                Interactive Annual Pool Cost Estimator
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Model your own pool size, swim season length, local electricity rate, pump type, and
                heating setup.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="study-gallons" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pool Volume (Gallons)
                </label>
                <input
                  id="study-gallons"
                  type="number"
                  inputMode="numeric"
                  min={5000}
                  max={250000}
                  step={1000}
                  value={gallons}
                  onChange={(e) => setGallons(Number(e.target.value))}
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 px-3.5 text-base font-semibold"
                />
              </div>
              <div>
                <label htmlFor="study-months" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Active Months / Year
                </label>
                <input
                  id="study-months"
                  type="number"
                  inputMode="numeric"
                  min={3}
                  max={12}
                  step={1}
                  value={seasonMonths}
                  onChange={(e) => setSeasonMonths(Number(e.target.value))}
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 px-3.5 text-base font-semibold"
                />
              </div>
              <div>
                <label htmlFor="study-kwh" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Electric Rate ($/kWh)
                </label>
                <input
                  id="study-kwh"
                  type="number"
                  inputMode="decimal"
                  min={0.05}
                  max={0.6}
                  step={0.01}
                  value={kwhRate}
                  onChange={(e) => setKwhRate(Number(e.target.value))}
                  className="w-full min-h-[48px] rounded-xl border border-slate-300 px-3.5 text-base font-semibold"
                />
              </div>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Circulation Pump Type
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: "vsp" as const, label: "Variable-Speed Pump (DOE Compliant)" },
                  { id: "single" as const, label: "Legacy Single-Speed Pump" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`cursor-pointer rounded-xl border px-3.5 py-3 min-h-[48px] flex items-center gap-2.5 text-sm font-bold ${
                      pumpType === opt.id
                        ? "border-cyan-600 bg-cyan-50 text-cyan-950"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pump_type"
                      checked={pumpType === opt.id}
                      onChange={() => setPumpType(opt.id)}
                      className="accent-cyan-600 size-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Maintenance Mode
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: "diy" as const, label: "DIY Homeowner Maintenance" },
                  { id: "pro" as const, label: "Weekly Pool Service Pro" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`cursor-pointer rounded-xl border px-3.5 py-3 min-h-[48px] flex items-center gap-2.5 text-sm font-bold ${
                      careMode === opt.id
                        ? "border-cyan-600 bg-cyan-50 text-cyan-950"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="care_mode"
                      checked={careMode === opt.id}
                      onChange={() => setCareMode(opt.id)}
                      className="accent-cyan-600 size-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Pool Heating
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: "none" as const, label: "Unheated" },
                  { id: "heatpump" as const, label: "Electric Heat Pump" },
                  { id: "gas" as const, label: "Natural Gas / Propane" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`cursor-pointer rounded-xl border px-3.5 py-3 min-h-[48px] flex items-center gap-2.5 text-sm font-bold ${
                      heatingMode === opt.id
                        ? "border-cyan-600 bg-cyan-50 text-cyan-950"
                        : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="heating_mode"
                      checked={heatingMode === opt.id}
                      onChange={() => setHeatingMode(opt.id)}
                      className="accent-cyan-600 size-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>

          {/* Live Output Panel */}
          <aside
            aria-live="polite"
            className="lg:col-span-5 rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                  Estimated Operating Budget
                </p>
                <p className="text-4xl font-black mt-1">
                  ${estimate.totalAnnual.toLocaleString()}
                  <span className="text-base font-semibold text-slate-400"> / year</span>
                </p>
                <p className="text-sm text-cyan-300 font-semibold mt-1">
                  ≈ ${estimate.monthlyAvg.toLocaleString()} / month averaged across 12 months
                </p>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                  <dt className="text-slate-300">Circulation Electricity</dt>
                  <dd className="font-bold">${estimate.electricCost.toLocaleString()}</dd>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                  <dt className="text-slate-300">Chemicals &amp; Testing</dt>
                  <dd className="font-bold">${estimate.chemicalCost.toLocaleString()}</dd>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                  <dt className="text-slate-300">Water &amp; Parts Reserve</dt>
                  <dd className="font-bold">${estimate.waterAndParts.toLocaleString()}</dd>
                </div>
                {estimate.serviceLabor > 0 && (
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <dt className="text-slate-300">Weekly Pro Service Labor</dt>
                    <dd className="font-bold">${estimate.serviceLabor.toLocaleString()}</dd>
                  </div>
                )}
                {estimate.heatingCost > 0 && (
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <dt className="text-slate-300">Seasonal Pool Heating</dt>
                    <dd className="font-bold">${estimate.heatingCost.toLocaleString()}</dd>
                  </div>
                )}
              </dl>

              <div className="rounded-2xl bg-cyan-950/70 border border-cyan-500/40 p-4 text-xs sm:text-sm text-cyan-100">
                <strong className="text-cyan-300 block mb-0.5">
                  Variable-Speed Pump Impact for Your Pool:
                </strong>
                Running a DOE variable-speed pump instead of a single-speed pump saves an estimated{" "}
                <strong>${estimate.potentialVspSavings.toLocaleString()} / year</strong> in pump
                electricity at ${kwhRate.toFixed(2)}/kWh.
              </div>
            </div>

            <Link
              to="/shop/$category"
              params={{ category: "variable-speed-pool-pumps" }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-black transition-colors"
            >
              Shop Variable-Speed Pool Pumps <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </aside>
        </section>

        {/* Table 1: Annual Operating Cost Breakdown */}
        <section className="mb-14">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0">
                <DollarSign className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  1. Annual Swimming Pool Ownership Cost Breakdown (15,000–25,000 Gal)
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Modeled on U.S. EIA residential electricity averages ($0.16/kWh) and standard
                  wholesale chemical &amp; replacement-part intervals.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="annual-cost-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[680px]">
                <caption id="annual-cost-caption" className="sr-only">
                  Annual residential swimming pool ownership cost breakdown comparing DIY maintenance
                  versus weekly professional pool service
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Cost Category
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      DIY Low
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      DIY High
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      With Weekly Pro Service
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {ANNUAL_BREAKDOWN_ROWS.map((row) => (
                    <tr key={row.category} className="hover:bg-cyan-50/40 transition-colors">
                      <th scope="row" className="py-3.5 px-4 font-bold text-slate-950 bg-white">
                        {row.category}
                      </th>
                      <td className="py-3.5 px-4 font-semibold text-cyan-800 whitespace-nowrap">
                        {row.diyLow}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.diyHigh}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {row.proService}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Table 2: VSP Payback */}
        <section className="mb-14">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <Zap className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  2. Single-Speed vs. Variable-Speed Pump 5-Year Energy Payback
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Because hydraulic pump power scales with the cube of motor speed (Pump Affinity
                  Law), halving RPM cuts wattage by ~87.5% while still achieving daily pool turnover.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="vsp-payback-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[580px]">
                <caption id="vsp-payback-caption" className="sr-only">
                  Five-year electricity cost comparison between single-speed and variable-speed pool
                  pumps at $0.16 per kilowatt-hour
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Performance / Cost Metric
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Legacy Single-Speed Pump
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      DOE Variable-Speed Pump
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {VSP_PAYBACK_ROWS.map((row) => (
                    <tr key={row.metric} className="hover:bg-emerald-50/40 transition-colors">
                      <th scope="row" className="py-3.5 px-4 font-bold text-slate-950 bg-white">
                        {row.metric}
                      </th>
                      <td className="py-3.5 px-4 text-slate-700">{row.singleSpeed}</td>
                      <td className="py-3.5 px-4 font-bold text-emerald-800">{row.variableSpeed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Table 3: Equipment Lifespan & Replacement Benchmarks */}
        <section className="mb-14">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                <Wrench className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  3. Major Pool Equipment Lifespan &amp; Replacement Cost Benchmarks
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Equipment-only replacement budget ranges (excluding local installation labor) and
                  routine wear-part schedules.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="equipment-lifespan-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[680px]">
                <caption id="equipment-lifespan-caption" className="sr-only">
                  Expected service lifespan, equipment cost range, and wear-part schedule for major
                  swimming pool equipment categories
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Equipment Category
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Typical Lifespan
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Equipment Cost Range
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Routine Wear Parts
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Catalog
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {EQUIPMENT_LIFESPAN_ROWS.map((row) => (
                    <tr key={row.equipment} className="hover:bg-slate-50 transition-colors">
                      <th scope="row" className="py-3.5 px-4 font-bold text-slate-950 bg-white">
                        {row.equipment}
                      </th>
                      <td className="py-3.5 px-4 font-semibold text-cyan-800 whitespace-nowrap">
                        {row.lifespan}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.equipmentRange}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{row.wearParts}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Link
                          to="/shop/$category"
                          params={{ category: row.shopSlug }}
                          className="font-bold text-cyan-700 hover:underline inline-flex items-center gap-1"
                        >
                          View Models <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Commercial Context + Cite This Study */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-14">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-3">
            <div className="inline-flex p-2.5 rounded-xl bg-slate-100 text-slate-800">
              <Building2 className="size-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-black text-slate-950">
              Commercial Facility Note (Hotels, HOAs &amp; Aquatic Centers)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Commercial pools (50,000–150,000+ gallons) operate under strict 6-hour turnover and
              NSF/ANSI 50 filtration rules with 24/7 circulation, typically budgeting{" "}
              <strong>$12,000–$35,000+ annually</strong> for chemicals, commercial pump energy,
              VGB drain-cover compliance, and seasonal wear-part stock. Request volume trade pricing
              at{" "}
              <a href="mailto:sales@psws.us" className="text-cyan-700 font-bold hover:underline">
                sales@psws.us
              </a>{" "}
              or{" "}
              <a href="tel:+18022650320" className="text-cyan-700 font-bold hover:underline">
                +1 (802) 265-0320
              </a>
              .
            </p>
          </div>

          <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                <BookOpen className="size-4" aria-hidden="true" /> Methodology &amp; Media Citation
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cost benchmarks are calculated from U.S. EIA residential electric averages
                ($0.16/kWh), hydraulic Pump Affinity Law formulas, CPO water-balance dosing rates,
                and equipment pricing across our 4,982+ SKU catalog. Journalists and bloggers may
                cite this study freely with attribution:
              </p>
              <p className="text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl p-3 text-cyan-200 break-words">
                {citationText}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCitation}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-black transition-colors w-fit"
            >
              {copiedCitation ? (
                <>
                  <Check className="size-4" aria-hidden="true" /> Citation Copied
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden="true" /> Copy Study Citation
                </>
              )}
            </button>
          </div>
        </section>

        {/* Searchable Native <details> FAQs */}
        <section className="mb-12">
          <div className="flex items-center gap-2.5 mb-5">
            <HelpCircle className="size-6 text-cyan-700" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              2027 Pool Cost Study FAQ
            </h2>
          </div>

          <div className="space-y-3">
            {STUDY_FAQS.map((faq, idx) => (
              <details
                key={faq.q}
                open={idx === 0}
                className="group rounded-2xl bg-white border border-slate-200 shadow-sm open:border-cyan-300 transition-colors"
              >
                <summary className="cursor-pointer list-none px-5 sm:px-6 py-4 flex items-center justify-between gap-4 font-bold text-slate-950 text-sm sm:text-base">
                  <span>{faq.q}</span>
                  <ChevronRight
                    className="size-4 text-slate-400 shrink-0 transition-transform group-open:rotate-90"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-5 sm:px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
