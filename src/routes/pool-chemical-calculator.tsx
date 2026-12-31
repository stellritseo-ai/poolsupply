import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  FlaskConical,
  Droplets,
  ShieldAlert,
  ChevronRight,
  ArrowRight,
  HelpCircle,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/pool-chemical-calculator";

type PoolSystem = "chlorine" | "saltwater" | "commercial";
type ChlorineType = "liquid10" | "liquid125" | "calhypo65" | "calhypo73" | "dichlor56";
type AcidType = "muriatic31" | "muriatic145" | "dryacid";
type CyaType = "granular" | "liquid";
type CalciumType = "cal77" | "cal100";

const TARGET_PRESETS: Record<
  PoolSystem,
  {
    label: string;
    fc: number;
    ph: number;
    ta: number;
    cya: number;
    ch: number;
    salt: number;
  }
> = {
  chlorine: {
    label: "Residential Chlorine Pool",
    fc: 3.0,
    ph: 7.5,
    ta: 90,
    cya: 40,
    ch: 300,
    salt: 0,
  },
  saltwater: {
    label: "Saltwater Chlorinator Pool",
    fc: 3.0,
    ph: 7.5,
    ta: 80,
    cya: 70,
    ch: 300,
    salt: 3200,
  },
  commercial: {
    label: "Commercial / Public Pool",
    fc: 3.0,
    ph: 7.4,
    ta: 90,
    cya: 30,
    ch: 300,
    salt: 0,
  },
};

const TARGET_RANGES_TABLE = [
  {
    parameter: "Free Chlorine (FC)",
    chlorine: "2.0 – 4.0 ppm",
    saltwater: "2.0 – 4.0 ppm",
    commercial: "2.0 – 5.0 ppm (check state code)",
    notes: "Maintain FC at least 7.5% of CYA to prevent algae.",
  },
  {
    parameter: "pH",
    chlorine: "7.4 – 7.6",
    saltwater: "7.4 – 7.6",
    commercial: "7.2 – 7.6",
    notes: "Salt cells naturally push pH upward; test twice weekly.",
  },
  {
    parameter: "Total Alkalinity (TA)",
    chlorine: "80 – 120 ppm",
    saltwater: "60 – 90 ppm",
    commercial: "80 – 120 ppm",
    notes: "Lower TA helps slow pH drift in saltwater pools.",
  },
  {
    parameter: "Cyanuric Acid (CYA)",
    chlorine: "30 – 50 ppm",
    saltwater: "60 – 80 ppm",
    commercial: "0 – 30 ppm (restricted in some states)",
    notes: "Protects chlorine from UV loss; indoor pools use 0 ppm.",
  },
  {
    parameter: "Calcium Hardness (CH)",
    chlorine: "250 – 350 ppm (plaster)",
    saltwater: "250 – 350 ppm (plaster)",
    commercial: "250 – 400 ppm",
    notes: "Vinyl/fiberglass pools can run 150–250 ppm.",
  },
  {
    parameter: "Salt (NaCl)",
    chlorine: "N/A",
    saltwater: "2,700 – 3,400 ppm",
    commercial: "Per salt cell OEM spec",
    notes: "Check your salt cell manual (Pentair ~3,600, Hayward ~3,200, Jandy ~3,000 ppm).",
  },
];

const CHEM_FAQS = [
  {
    q: "How much pool salt do I need to raise salt levels in a saltwater pool?",
    a: "Use the exact weight formula: Pounds of Salt = Pool Gallons × 8.34 × (Target ppm − Current ppm) ÷ 1,000,000. For example, raising a 20,000-gallon pool by 800 ppm requires 20,000 × 8.34 × 0.0008 = 133.4 lbs (about 3.3 bags of 40-lb pool salt). Always test current salinity with a reliable salt test kit or meter before adding salt.",
  },
  {
    q: "How much liquid chlorine does it take to raise free chlorine by 1 ppm?",
    a: "Per 10,000 gallons of water, 12.8 fl oz of 10% liquid chlorine (or 10.2 fl oz of 12.5% commercial liquid chlorine) raises Free Chlorine by 1 ppm. Add liquid chlorine slowly in front of a return jet with the circulation pump running.",
  },
  {
    q: "In what order should I balance swimming pool chemicals?",
    a: "Standard pool operator order is: (1) Total Alkalinity first (so pH buffers cleanly), (2) pH second, (3) Calcium Hardness, (4) Cyanuric Acid / Stabilizer, and (5) Free Chlorine / Salt. Wait at least 30–60 minutes of circulation between separate chemical additions and NEVER mix dry chlorine and acid together.",
  },
  {
    q: "Why does muriatic acid dosage vary slightly from pool to pool?",
    a: "pH change depends on your water's Total Alkalinity (buffering capacity) and cyanuric acid level. Always add 50%–75% of the calculated muriatic acid dose first, circulate for 2–4 hours, and retest with a Taylor DPD drop test kit before adding the remainder.",
  },
  {
    q: "How do I lower Cyanuric Acid (CYA) or Salt if levels are too high?",
    a: "There is no standard chemical additive that reliably removes excess CYA or dissolved salt. The only consistent method is a partial drain and refill with fresh water (for example, draining 25% of pool water reduces CYA and salt concentrations by approximately 25%).",
  },
];

function formatFluidOz(flOz: number): string {
  if (flOz <= 0.05) return "0 fl oz";
  const gallons = flOz / 128;
  const quarts = flOz / 32;
  if (flOz >= 128) {
    return `${gallons.toFixed(2)} gal (${Math.round(flOz)} fl oz)`;
  }
  if (flOz >= 32) {
    return `${Math.round(flOz)} fl oz (${quarts.toFixed(2)} qt)`;
  }
  return `${flOz.toFixed(1)} fl oz`;
}

function formatWeightOz(oz: number): string {
  if (oz <= 0.05) return "0 oz";
  if (oz >= 16) {
    const lbs = oz / 16;
    return `${lbs.toFixed(2)} lbs (${Math.round(oz)} oz)`;
  }
  return `${oz.toFixed(1)} oz`;
}

export const Route = createFileRoute("/pool-chemical-calculator")({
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
          name: "Pool Chemical & Salt Dosage Calculator",
          item: PAGE_URL,
        },
      ],
    };

    const appLd = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Pool Chemical & Salt Dosage Calculator",
      url: PAGE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description:
        "Calculate exact swimming pool chemical dosages for liquid chlorine, cal-hypo, muriatic acid, soda ash, baking soda, CYA stabilizer, calcium hardness, and saltwater pool salt (lbs & 40-lb bags).",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: CHEM_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    return {
      meta: [
        {
          title:
            "Pool Chemical & Salt Dosage Calculator (Chlorine, pH, Alkalinity, CYA & Salt) | Pool Supply Wholesalers",
        },
        {
          name: "description",
          content:
            "Free pool chemical and salt dosage calculator. Calculate exact liquid chlorine, cal-hypo, muriatic acid, baking soda, CYA stabilizer, calcium hardness, and 40-lb salt bags for any pool size.",
        },
        {
          name: "keywords",
          content:
            "pool chemical calculator, pool salt calculator, how much liquid chlorine to add, muriatic acid pool calculator, pool alkalinity baking soda calculator, cya stabilizer calculator",
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        {
          property: "og:title",
          content: "Pool Chemical & Salt Dosage Calculator | Pool Supply Wholesalers",
        },
        {
          property: "og:description",
          content:
            "Calculate exact chlorine, muriatic acid, soda ash, baking soda, stabilizer, calcium, and salt dosages for residential, saltwater, and commercial pools.",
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
  component: PoolChemicalCalculatorPage,
});

function PoolChemicalCalculatorPage() {
  const [poolSystem, setPoolSystem] = useState<PoolSystem>("saltwater");
  const [gallons, setGallons] = useState(20000);

  // Current & Target water readings
  const [currentFc, setCurrentFc] = useState(1.0);
  const [targetFc, setTargetFc] = useState(3.0);
  const [chlorineType, setChlorineType] = useState<ChlorineType>("liquid125");

  const [currentPh, setCurrentPh] = useState(7.9);
  const [targetPh, setTargetPh] = useState(7.5);
  const [acidType, setAcidType] = useState<AcidType>("muriatic31");

  const [currentTa, setCurrentTa] = useState(60);
  const [targetTa, setTargetTa] = useState(80);

  const [currentCya, setCurrentCya] = useState(40);
  const [targetCya, setTargetCya] = useState(70);
  const [cyaType, setCyaType] = useState<CyaType>("granular");

  const [currentCh, setCurrentCh] = useState(220);
  const [targetCh, setTargetCh] = useState(300);
  const [calciumType, setCalciumType] = useState<CalciumType>("cal77");

  const [currentSalt, setCurrentSalt] = useState(2400);
  const [targetSalt, setTargetSalt] = useState(3200);

  const applyPreset = (system: PoolSystem) => {
    setPoolSystem(system);
    const p = TARGET_PRESETS[system];
    setTargetFc(p.fc);
    setTargetPh(p.ph);
    setTargetTa(p.ta);
    setTargetCya(p.cya);
    setTargetCh(p.ch);
    if (system === "saltwater") {
      setTargetSalt(p.salt);
    }
  };

  const resetDefaults = () => {
    applyPreset("saltwater");
    setGallons(20000);
    setCurrentFc(1.0);
    setCurrentPh(7.9);
    setCurrentTa(60);
    setCurrentCya(40);
    setCurrentCh(220);
    setCurrentSalt(2400);
    setChlorineType("liquid125");
    setAcidType("muriatic31");
    setCyaType("granular");
    setCalciumType("cal77");
  };

  const results = useMemo(() => {
    const safeGallons = Math.max(200, Number(gallons) || 0);
    const scale10k = safeGallons / 10000;

    // 1. Free Chlorine (raise only)
    const deltaFc = Math.max(0, (Number(targetFc) || 0) - (Number(currentFc) || 0));
    let fcDoseText = "No chlorine needed";
    let fcLabel = "";
    if (deltaFc > 0) {
      if (chlorineType === "liquid10") {
        fcLabel = "10% Liquid Chlorine";
        fcDoseText = formatFluidOz(deltaFc * 12.8 * scale10k);
      } else if (chlorineType === "liquid125") {
        fcLabel = "12.5% Liquid Chlorine";
        fcDoseText = formatFluidOz(deltaFc * 10.2 * scale10k);
      } else if (chlorineType === "calhypo65") {
        fcLabel = "Cal-Hypo 65% Granular";
        fcDoseText = formatWeightOz(deltaFc * 2.0 * scale10k);
      } else if (chlorineType === "calhypo73") {
        fcLabel = "Cal-Hypo 73% Granular";
        fcDoseText = formatWeightOz(deltaFc * 1.8 * scale10k);
      } else {
        fcLabel = "Dichlor 56% Granular";
        fcDoseText = formatWeightOz(deltaFc * 2.4 * scale10k);
      }
    }

    // 2. pH (lower with acid OR raise with soda ash)
    const diffPh = (Number(targetPh) || 7.5) - (Number(currentPh) || 7.5);
    let phAction: "none" | "lower" | "raise" = "none";
    let phLabel = "pH on target";
    let phDoseText = "No adjustment needed";
    if (diffPh < -0.05) {
      phAction = "lower";
      const steps = Math.abs(diffPh) / 0.2;
      if (acidType === "muriatic31") {
        phLabel = "Muriatic Acid (31.45% / 20° Baumé)";
        phDoseText = formatFluidOz(steps * 12.0 * scale10k);
      } else if (acidType === "muriatic145") {
        phLabel = "Muriatic Acid (14.5% Half-Strength)";
        phDoseText = formatFluidOz(steps * 26.0 * scale10k);
      } else {
        phLabel = "Dry Acid (Sodium Bisulfate)";
        phDoseText = formatWeightOz(steps * 16.0 * scale10k);
      }
    } else if (diffPh > 0.05) {
      phAction = "raise";
      const steps = diffPh / 0.2;
      phLabel = "Soda Ash (Sodium Carbonate)";
      phDoseText = formatWeightOz(steps * 6.0 * scale10k);
    }

    // 3. Total Alkalinity (raise with baking soda; note lower via acid + aeration)
    const diffTa = (Number(targetTa) || 0) - (Number(currentTa) || 0);
    let taDoseText = "No baking soda needed";
    let taNote = "";
    if (diffTa > 0) {
      const ozBakingSoda = (diffTa / 10) * 22.4 * scale10k;
      taDoseText = formatWeightOz(ozBakingSoda);
      taNote = "Sodium Bicarbonate (Baking Soda)";
    } else if (diffTa < -10) {
      taDoseText = "Lower via muriatic acid + aeration";
      taNote = "Lower pH to ~7.2 with acid, aerate back to 7.6, repeat";
    }

    // 4. CYA / Stabilizer
    const diffCya = (Number(targetCya) || 0) - (Number(currentCya) || 0);
    let cyaDoseText = "No stabilizer needed";
    let cyaLabel = "";
    if (diffCya > 0) {
      if (cyaType === "granular") {
        cyaLabel = "Granular Cyanuric Acid (100%)";
        cyaDoseText = formatWeightOz((diffCya / 10) * 13.34 * scale10k);
      } else {
        cyaLabel = "Liquid Pool Stabilizer";
        cyaDoseText = formatFluidOz((diffCya / 10) * 32.0 * scale10k);
      }
    } else if (diffCya < -5 && Number(currentCya) > 0) {
      const drainPct = Math.min(90, Math.round((Math.abs(diffCya) / Number(currentCya)) * 100));
      cyaLabel = "Partial Drain & Refill Required";
      cyaDoseText = `Replace ~${drainPct}% of pool water`;
    }

    // 5. Calcium Hardness
    const diffCh = (Number(targetCh) || 0) - (Number(currentCh) || 0);
    let chDoseText = "No calcium increaser needed";
    let chLabel = "";
    if (diffCh > 0) {
      if (calciumType === "cal77") {
        chLabel = "Calcium Chloride (77% Flake)";
        chDoseText = formatWeightOz((diffCh / 10) * 19.2 * scale10k);
      } else {
        chLabel = "Calcium Chloride (100% Anhydrous)";
        chDoseText = formatWeightOz((diffCh / 10) * 14.72 * scale10k);
      }
    } else if (diffCh < -50 && Number(currentCh) > 0) {
      const drainPct = Math.min(90, Math.round((Math.abs(diffCh) / Number(currentCh)) * 100));
      chLabel = "Partial Drain & Refill";
      chDoseText = `Replace ~${drainPct}% with low-calcium water`;
    }

    // 6. Pool Salt (Exact formula: Gallons × 8.34 × Δppm ÷ 1,000,000)
    const diffSalt = Math.max(0, (Number(targetSalt) || 0) - (Number(currentSalt) || 0));
    const saltLbs =
      poolSystem === "saltwater" ? safeGallons * 8.34 * (diffSalt / 1_000_000) : 0;
    const saltBags40 = saltLbs / 40;

    return {
      safeGallons,
      deltaFc,
      fcLabel,
      fcDoseText,
      phAction,
      phLabel,
      phDoseText,
      diffTa,
      taNote,
      taDoseText,
      diffCya,
      cyaLabel,
      cyaDoseText,
      diffCh,
      chLabel,
      chDoseText,
      diffSalt,
      saltLbs,
      saltBags40,
    };
  }, [
    gallons,
    poolSystem,
    currentFc,
    targetFc,
    chlorineType,
    currentPh,
    targetPh,
    acidType,
    currentTa,
    targetTa,
    currentCya,
    targetCya,
    cyaType,
    currentCh,
    targetCh,
    calciumType,
    currentSalt,
    targetSalt,
  ]);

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
          <span className="text-slate-900 font-semibold">Pool Chemical &amp; Salt Calculator</span>
        </nav>

        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-[#04243e] to-slate-900 text-white p-7 sm:p-10 lg:p-12 shadow-xl border border-slate-800 mb-10">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-4">
              <FlaskConical className="size-3.5" aria-hidden="true" /> CPO-Standard Water Balance Tool
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
              Pool Chemical &amp; Salt Dosage Calculator
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl">
              Enter your pool volume and latest water test readings to calculate exact dosages for
              liquid chlorine, cal-hypo, muriatic acid, soda ash, baking soda, CYA stabilizer,
              calcium hardness, and 40-lb pool salt bags.
            </p>
          </div>
        </section>

        {/* Interactive Calculator Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          {/* Left: Semantic Accessible Form */}
          <form
            aria-labelledby="calc-heading"
            onSubmit={(e) => e.preventDefault()}
            className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h2 id="calc-heading" className="text-xl sm:text-2xl font-black text-slate-950">
                1. Pool Size &amp; Test Readings
              </h2>
              <button
                type="button"
                onClick={resetDefaults}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Reset Example
              </button>
            </div>

            {/* Pool Type Radio Group (3 options -> visible radio buttons per Modern Web Guidance) */}
            <fieldset className="space-y-3">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Pool Sanitizer System (Loads Recommended Targets)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(Object.keys(TARGET_PRESETS) as PoolSystem[]).map((sys) => {
                  const selected = poolSystem === sys;
                  return (
                    <label
                      key={sys}
                      className={`cursor-pointer rounded-xl border px-3.5 py-3 min-h-[48px] flex items-center gap-2.5 text-sm font-bold transition-colors ${
                        selected
                          ? "border-cyan-600 bg-cyan-50 text-cyan-950"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="pool_system"
                        value={sys}
                        checked={selected}
                        onChange={() => applyPreset(sys)}
                        className="accent-cyan-600 size-4 shrink-0"
                      />
                      <span>{TARGET_PRESETS[sys].label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Pool Volume */}
            <div className="space-y-1.5">
              <label htmlFor="pool-gallons" className="block text-sm font-bold text-slate-800">
                Pool Volume (Gallons)
              </label>
              <input
                id="pool-gallons"
                name="pool_gallons"
                type="number"
                inputMode="numeric"
                min={200}
                max={1000000}
                step={500}
                value={gallons}
                onChange={(e) => setGallons(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-slate-300 px-4 py-2.5 text-base font-semibold text-slate-950 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <p className="text-xs text-slate-500">
                Not sure of your volume? Use our{" "}
                <Link to="/finder" className="text-cyan-700 font-semibold hover:underline">
                  Equipment Sizing Wizard
                </Link>{" "}
                to calculate gallons from pool dimensions.
              </p>
            </div>

            {/* Chemical Input Rows */}
            <fieldset className="space-y-5">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Current vs. Target Chemistry Readings
              </legend>

              {/* Free Chlorine */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900">Free Chlorine (ppm)</span>
                  <div className="w-full sm:w-56">
                    <label htmlFor="chlorine-type" className="sr-only">
                      Chlorine chemical type
                    </label>
                    <select
                      id="chlorine-type"
                      name="chlorine_type"
                      value={chlorineType}
                      onChange={(e) => setChlorineType(e.target.value as ChlorineType)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
                    >
                      <option value="liquid125">Liquid Chlorine 12.5%</option>
                      <option value="liquid10">Liquid Chlorine 10%</option>
                      <option value="calhypo65">Cal-Hypo 65% Granular</option>
                      <option value="calhypo73">Cal-Hypo 73% Granular</option>
                      <option value="dichlor56">Dichlor 56% Granular</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="fc-current" className="block text-xs font-bold text-slate-600 mb-1">
                      Current FC (ppm)
                    </label>
                    <input
                      id="fc-current"
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="0"
                      max="30"
                      value={currentFc}
                      onChange={(e) => setCurrentFc(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="fc-target" className="block text-xs font-bold text-slate-600 mb-1">
                      Target FC (ppm)
                    </label>
                    <input
                      id="fc-target"
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="0"
                      max="30"
                      value={targetFc}
                      onChange={(e) => setTargetFc(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* pH */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900">pH Level</span>
                  <div className="w-full sm:w-56">
                    <label htmlFor="acid-type" className="sr-only">
                      Acid type for lowering pH
                    </label>
                    <select
                      id="acid-type"
                      name="acid_type"
                      value={acidType}
                      onChange={(e) => setAcidType(e.target.value as AcidType)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
                    >
                      <option value="muriatic31">Muriatic Acid 31.45% (20° Bé)</option>
                      <option value="muriatic145">Muriatic Acid 14.5% (Half-Str)</option>
                      <option value="dryacid">Dry Acid (Sodium Bisulfate)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ph-current" className="block text-xs font-bold text-slate-600 mb-1">
                      Current pH
                    </label>
                    <input
                      id="ph-current"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="6.2"
                      max="8.8"
                      value={currentPh}
                      onChange={(e) => setCurrentPh(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="ph-target" className="block text-xs font-bold text-slate-600 mb-1">
                      Target pH
                    </label>
                    <input
                      id="ph-target"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="6.8"
                      max="8.0"
                      value={targetPh}
                      onChange={(e) => setTargetPh(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Total Alkalinity */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <span className="block text-sm font-black text-slate-900">
                  Total Alkalinity (ppm) — Baking Soda
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ta-current" className="block text-xs font-bold text-slate-600 mb-1">
                      Current TA (ppm)
                    </label>
                    <input
                      id="ta-current"
                      type="number"
                      inputMode="numeric"
                      step="10"
                      min="0"
                      max="300"
                      value={currentTa}
                      onChange={(e) => setCurrentTa(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="ta-target" className="block text-xs font-bold text-slate-600 mb-1">
                      Target TA (ppm)
                    </label>
                    <input
                      id="ta-target"
                      type="number"
                      inputMode="numeric"
                      step="10"
                      min="40"
                      max="180"
                      value={targetTa}
                      onChange={(e) => setTargetTa(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Cyanuric Acid (CYA) */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900">Cyanuric Acid / CYA (ppm)</span>
                  <div className="w-full sm:w-56">
                    <label htmlFor="cya-type" className="sr-only">
                      Stabilizer type
                    </label>
                    <select
                      id="cya-type"
                      name="cya_type"
                      value={cyaType}
                      onChange={(e) => setCyaType(e.target.value as CyaType)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
                    >
                      <option value="granular">Granular Stabilizer (100% CYA)</option>
                      <option value="liquid">Liquid Pool Stabilizer</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cya-current" className="block text-xs font-bold text-slate-600 mb-1">
                      Current CYA (ppm)
                    </label>
                    <input
                      id="cya-current"
                      type="number"
                      inputMode="numeric"
                      step="5"
                      min="0"
                      max="200"
                      value={currentCya}
                      onChange={(e) => setCurrentCya(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="cya-target" className="block text-xs font-bold text-slate-600 mb-1">
                      Target CYA (ppm)
                    </label>
                    <input
                      id="cya-target"
                      type="number"
                      inputMode="numeric"
                      step="5"
                      min="0"
                      max="100"
                      value={targetCya}
                      onChange={(e) => setTargetCya(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Calcium Hardness */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-black text-slate-900">Calcium Hardness (ppm)</span>
                  <div className="w-full sm:w-56">
                    <label htmlFor="calcium-type" className="sr-only">
                      Calcium chloride strength
                    </label>
                    <select
                      id="calcium-type"
                      name="calcium_type"
                      value={calciumType}
                      onChange={(e) => setCalciumType(e.target.value as CalciumType)}
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800"
                    >
                      <option value="cal77">Calcium Chloride 77% Flake</option>
                      <option value="cal100">Calcium Chloride 100% Anhydrous</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ch-current" className="block text-xs font-bold text-slate-600 mb-1">
                      Current CH (ppm)
                    </label>
                    <input
                      id="ch-current"
                      type="number"
                      inputMode="numeric"
                      step="10"
                      min="0"
                      max="1000"
                      value={currentCh}
                      onChange={(e) => setCurrentCh(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="ch-target" className="block text-xs font-bold text-slate-600 mb-1">
                      Target CH (ppm)
                    </label>
                    <input
                      id="ch-target"
                      type="number"
                      inputMode="numeric"
                      step="10"
                      min="100"
                      max="600"
                      value={targetCh}
                      onChange={(e) => setTargetCh(Number(e.target.value))}
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Saltwater Pool Salt (Only shown when saltwater selected) */}
              {poolSystem === "saltwater" && (
                <div className="rounded-2xl bg-cyan-50/70 border border-cyan-200 p-4 space-y-3">
                  <span className="flex items-center gap-1.5 text-sm font-black text-cyan-950">
                    <Sparkles className="size-4 text-cyan-700" aria-hidden="true" />
                    Pool Salt Level (ppm NaCl)
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="salt-current" className="block text-xs font-bold text-cyan-900 mb-1">
                        Current Salt (ppm)
                      </label>
                      <input
                        id="salt-current"
                        type="number"
                        inputMode="numeric"
                        step="100"
                        min="0"
                        max="6000"
                        value={currentSalt}
                        onChange={(e) => setCurrentSalt(Number(e.target.value))}
                        className="w-full min-h-[48px] rounded-xl border border-cyan-300 bg-white px-3.5 text-base font-semibold"
                      />
                    </div>
                    <div>
                      <label htmlFor="salt-target" className="block text-xs font-bold text-cyan-900 mb-1">
                        Target Salt (ppm)
                      </label>
                      <input
                        id="salt-target"
                        type="number"
                        inputMode="numeric"
                        step="100"
                        min="1500"
                        max="5000"
                        value={targetSalt}
                        onChange={(e) => setTargetSalt(Number(e.target.value))}
                        className="w-full min-h-[48px] rounded-xl border border-cyan-300 bg-white px-3.5 text-base font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}
            </fieldset>
          </form>

          {/* Right: Live Calculated Dosages */}
          <aside
            aria-live="polite"
            className="lg:col-span-5 rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-xl p-6 sm:p-8 flex flex-col justify-between gap-6 h-fit lg:sticky lg:top-24"
          >
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                  Calculated Dosing Plan
                </p>
                <h2 className="text-2xl font-black mt-1">
                  For {results.safeGallons.toLocaleString()} Gallons
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Add chemicals separately in the recommended order below with pump running.
                </p>
              </div>

              <div className="space-y-3">
                {/* 1. Alkalinity */}
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-bold uppercase tracking-wider">Step 1 · Total Alkalinity</span>
                    <span>{results.diffTa > 0 ? `+${results.diffTa} ppm` : "In range"}</span>
                  </div>
                  <p className="text-lg font-black text-white">{results.taDoseText}</p>
                  {results.taNote && <p className="text-xs text-cyan-300 mt-0.5">{results.taNote}</p>}
                </div>

                {/* 2. pH */}
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-bold uppercase tracking-wider">Step 2 · pH Balance</span>
                    <span>
                      {results.phAction === "lower"
                        ? "Lower pH"
                        : results.phAction === "raise"
                          ? "Raise pH"
                          : "On target"}
                    </span>
                  </div>
                  <p className="text-lg font-black text-white">{results.phDoseText}</p>
                  <p className="text-xs text-cyan-300 mt-0.5">{results.phLabel}</p>
                </div>

                {/* 3. Calcium Hardness */}
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-bold uppercase tracking-wider">Step 3 · Calcium Hardness</span>
                    <span>{results.diffCh > 0 ? `+${results.diffCh} ppm` : "In range"}</span>
                  </div>
                  <p className="text-lg font-black text-white">{results.chDoseText}</p>
                  {results.chLabel && <p className="text-xs text-cyan-300 mt-0.5">{results.chLabel}</p>}
                </div>

                {/* 4. CYA */}
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-bold uppercase tracking-wider">Step 4 · Stabilizer (CYA)</span>
                    <span>{results.diffCya > 0 ? `+${results.diffCya} ppm` : "In range"}</span>
                  </div>
                  <p className="text-lg font-black text-white">{results.cyaDoseText}</p>
                  {results.cyaLabel && <p className="text-xs text-cyan-300 mt-0.5">{results.cyaLabel}</p>}
                </div>

                {/* 5. Free Chlorine */}
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-bold uppercase tracking-wider">Step 5 · Free Chlorine</span>
                    <span>{results.deltaFc > 0 ? `+${results.deltaFc.toFixed(1)} ppm` : "In range"}</span>
                  </div>
                  <p className="text-lg font-black text-white">{results.fcDoseText}</p>
                  {results.fcLabel && <p className="text-xs text-cyan-300 mt-0.5">{results.fcLabel}</p>}
                </div>

                {/* 6. Salt (when saltwater) */}
                {poolSystem === "saltwater" && (
                  <div className="rounded-2xl bg-cyan-950/70 border border-cyan-500/40 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-cyan-300 mb-1">
                      <span className="font-bold uppercase tracking-wider">Step 6 · Pool Salt (NaCl)</span>
                      <span>{results.diffSalt > 0 ? `+${results.diffSalt} ppm` : "On target"}</span>
                    </div>
                    <p className="text-xl font-black text-white">
                      {results.saltLbs > 0.5
                        ? `${Math.round(results.saltLbs)} lbs (${results.saltBags40.toFixed(1)} × 40-lb bags)`
                        : "No salt needed"}
                    </p>
                    <p className="text-xs text-cyan-200/80 mt-0.5">
                      Use 99.8% pure solar or evaporated pool salt — brush until dissolved.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Direct Catalog Links */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <Link
                to="/shop/$category"
                params={{ category: "pool-chemicals" }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-black transition-colors"
              >
                Shop Wholesale Pool Chemicals <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/brands/$brand"
                  params={{ brand: "taylor-technologies" }}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors"
                >
                  Taylor Test Kits
                </Link>
                <Link
                  to="/shop/$category"
                  params={{ category: "salt-chlorine-generators" }}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors"
                >
                  Salt Chlorinators
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Target Water Chemistry Reference Table */}
        <section className="mb-14">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0">
                <Droplets className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  Recommended Pool Water Chemistry Target Ranges
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Quick-reference ranges for traditional residential chlorine, saltwater chlorinator,
                  and commercial swimming pools.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="chem-targets-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[660px]">
                <caption id="chem-targets-caption" className="sr-only">
                  Recommended swimming pool water chemistry target ranges by pool sanitizer type
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Parameter
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Chlorine Pool
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Saltwater Pool
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Commercial Pool
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Operator Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {TARGET_RANGES_TABLE.map((row) => (
                    <tr key={row.parameter} className="hover:bg-cyan-50/40 transition-colors">
                      <th scope="row" className="py-3.5 px-4 font-bold text-slate-950 whitespace-nowrap bg-white">
                        {row.parameter}
                      </th>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{row.chlorine}</td>
                      <td className="py-3.5 px-4 font-semibold text-cyan-800 whitespace-nowrap">
                        {row.saltwater}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{row.commercial}</td>
                      <td className="py-3.5 px-4 text-slate-600">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Safety Rules */}
        <section className="mb-14 rounded-3xl bg-amber-50/90 border border-amber-200 p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="size-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-3">
              <h2 className="text-xl font-black text-amber-950">
                Essential Pool Chemical Safety &amp; Dosing Guidelines
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-amber-950/90">
                {[
                  "NEVER mix chlorine and muriatic acid (or different dry chlorine types) together — toxic chlorine gas can form immediately.",
                  "Always add chemical to water (never water to acid or dry chlorine) and wear eye and glove protection.",
                  "Run the circulation pump during dosing and wait 30–60 minutes between adding different chemical groups.",
                  "Split large pH or alkalinity adjustments into two stages, retesting with a reliable DPD drop kit between doses.",
                ].map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Searchable Native <details> FAQs */}
        <section className="mb-12">
          <div className="flex items-center gap-2.5 mb-5">
            <HelpCircle className="size-6 text-cyan-700" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              Pool Chemical &amp; Salt Dosing FAQ
            </h2>
          </div>

          <div className="space-y-3">
            {CHEM_FAQS.map((faq, idx) => (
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

        {/* Related Technical Tools */}
        <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-950">
              More Free Pool Engineering &amp; Sizing Tools
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Built for contractors, commercial operators, and homeowners by Pool Supply Wholesalers
              (Nashville, TN · sales@psws.us · +1 (802) 265-0320).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 text-sm font-bold">
            <Link
              to="/finder"
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Equipment Sizing Wizard
            </Link>
            <Link
              to="/pool-heating-time-calculator"
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-900 hover:bg-slate-200 transition-colors"
            >
              Heating Time Calculator
            </Link>
            <Link
              to="/pool-equipment-manuals"
              className="px-4 py-2.5 rounded-xl bg-cyan-50 text-cyan-900 border border-cyan-200 hover:bg-cyan-100 transition-colors"
            >
              OEM Manuals &amp; Spec Hub
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
