import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  BookOpen,
  Search,
  ExternalLink,
  ChevronRight,
  Wrench,
  Gauge,
  Flame,
  Filter,
  ShieldAlert,
  HelpCircle,
  ArrowRight,
  Phone,
  Mail,
  FileDown,
} from "lucide-react";

const PAGE_URL = "https://www.poolsupplywholesalers.com/pool-equipment-manuals";

interface ManufacturerManualEntry {
  brand: string;
  brandSlug: string;
  skuCount: number;
  categoryFocus: string;
  officialDocsUrl: string;
  officialDocsLabel: string;
  partNumberFormat: string;
  keySeries: string[];
  sampleParts: Array<{ id: string; sku: string; label: string }>;
}

const MANUFACTURER_MANUALS: ManufacturerManualEntry[] = [
  {
    brand: "Pentair",
    brandSlug: "pentair",
    skuCount: 692,
    categoryFocus: "Variable-Speed Pumps, Filters, MasterTemp Heaters, IntelliCenter Automation",
    officialDocsUrl: "https://www.pentair.com/en-us/pool-spa/education-support/manuals-guides.html",
    officialDocsLabel: "Pentair Official Manuals & Guides",
    partNumberFormat:
      "6-digit numeric SKUs (e.g., 522104, 014358) for pumps, automation & heaters; R-prefix (e.g., R171096) for Rainbow chlorinators and test kits; 35xxxx / 19xxxx for pump & filter replacement parts.",
    keySeries: [
      "IntelliFlo / IntelliFlo3 VSF",
      "WhisperFlo & SuperFlo",
      "Clean & Clear Plus / Quad DE",
      "MasterTemp & UltraTemp",
      "IntelliCenter & ScreenLogic",
      "IntelliChlor Salt Systems",
    ],
    sampleParts: [
      { id: "p-522104", sku: "522104", label: "ScreenLogic Bundle Control System" },
      { id: "p-r171096", sku: "R171096", label: "Rainbow #320 Inline Chlorinator" },
    ],
  },
  {
    brand: "Hayward",
    brandSlug: "hayward",
    skuCount: 789,
    categoryFocus: "TriStar & Super Pumps, SwimClear Filters, OmniLogic, AquaRite Salt, H-Series Heaters",
    officialDocsUrl: "https://hayward.com/support/product-manuals",
    officialDocsLabel: "Hayward Official Product Manuals",
    partNumberFormat:
      "SP / SPX prefixes for pump, valve & skimmer parts; W3 prefix for online-channel equipment; GLX for Goldline/AquaRite salt cells & boards; HL / PL / HPC for OmniLogic & ProLogic automation; FDXL for Universal H-Series heater parts.",
    keySeries: [
      "TriStar VS & Super Pump VS",
      "SwimClear & ProGrid Filters",
      "Universal H-Series / H-Series Low NOx",
      "OmniLogic, OmniPL & ProLogic",
      "AquaRite & TurboCell",
      "ColorLogic LED Lighting",
    ],
    sampleParts: [
      { id: "p-pl-plus", sku: "PL-PLUS", label: "ProLogic P-4 Subpanel & Chlorinator" },
      { id: "p-hpc-4", sku: "HPC-4", label: "E-Command 4-Relay Control Base" },
    ],
  },
  {
    brand: "Jandy",
    brandSlug: "jandy",
    skuCount: 198,
    categoryFocus: "AquaLink RS / iAquaLink Automation, JXi Heaters, FloPro & ePump, NeverLube Valves",
    officialDocsUrl: "https://www.jandy.com/en/support/manuals-and-guides",
    officialDocsLabel: "Jandy Official Manuals & Guides",
    partNumberFormat:
      "R0xxxx (e.g., R0456500) for factory replacement kits & sensors; RS / IQ / PDA prefixes for AquaLink automation bundles; JXI for gas heaters; VSFHP / VSPHP for variable-speed pumps.",
    keySeries: [
      "AquaLink RS & iAquaLink",
      "JXi & LXi Gas Heaters",
      "ePump & FloPro Variable Speed",
      "CL / CV Cartridge & DEV DE Filters",
      "TruClear & AquaPure Salt",
      "NeverLube 2-Way / 3-Way Valves",
    ],
    sampleParts: [
      { id: "p-iq904-ps", sku: "IQ904-PS", label: "AquaLink RS PS4 Bundle with iAquaLink" },
      { id: "p-rs-ps12", sku: "RS-PS12", label: "AquaLink RS12 Pool & Spa System" },
    ],
  },
  {
    brand: "Raypak",
    brandSlug: "raypak",
    skuCount: 74,
    categoryFocus: "Digital Gas Pool Heaters (206A–406A), Avia Heaters, E3T Electric & Commercial Boilers",
    officialDocsUrl: "https://www.raypak.com/resources/",
    officialDocsLabel: "Raypak Official Literature & Manuals",
    partNumberFormat:
      "6-digit + F suffix (e.g., 018304F, 017143F) for official Raypak factory replacement kits; P-R206A / P-R266A / P-R406A (and ASME 264A/404A) model designations encode BTU class, ignition type, and heat-exchanger alloy.",
    keySeries: [
      "Digital 206A / 266A / 336A / 406A",
      "ASME Commercial R264A / R404A",
      "Avia Smart Pool Heater",
      "E3T Titanium Electric Heaters",
      "Crosswind Heat Pumps",
    ],
    sampleParts: [
      { id: "p-018039", sku: "018039", label: "Raypak P-R404A-EP-C Heater" },
      { id: "p-018304f", sku: "018304F", label: "Raypak 150°F Auto-Reset Limit Kit" },
    ],
  },
  {
    brand: "CMP (Custom Molded Products)",
    brandSlug: "cmp",
    skuCount: 504,
    categoryFocus: "PowerClean Chlorinators, VGB Drain Covers, Skimmers, Valves, Jet & Lighting Fittings",
    officialDocsUrl: "https://www.c-m-p.com/support/",
    officialDocsLabel: "CMP Official Support & Spec Sheets",
    partNumberFormat:
      "Hyphenated 11-digit SKUs (xxxxx-xxx-xxx, e.g., 25280-615-000) where the first 5 digits identify the product family, the middle 3 digits identify configuration/color, and the final 3 digits denote packaging or revision.",
    keySeries: [
      "PowerClean Ultra / Max Chlorinators",
      "DEL Ozone & UV Sanitizers",
      "VGB Compliant Main Drains",
      "Pool Defender Skimmers & Fittings",
      "Brilliant Wonders LED Waterfalls",
    ],
    sampleParts: [
      { id: "p-25280-615-000", sku: "25280-615-000", label: "CMP PowerClean Max 15 lb Chlorinator" },
      { id: "p-25280-110-000", sku: "25280-110-000", label: "CMP PowerClean Ultra Chlorinator" },
    ],
  },
  {
    brand: "Waterway Plastics",
    brandSlug: "waterway",
    skuCount: 87,
    categoryFocus: "Crystal Water & ProClean Filters, Champion/Power Defender Pumps, Oasis Controls, Unions",
    officialDocsUrl: "https://waterwayplastics.com/support/",
    officialDocsLabel: "Waterway Official Manuals & Parts Diagrams",
    partNumberFormat:
      "3-part hyphenated part numbers (xxx-xxxx-xx, e.g., 570-0425-07) or series prefixes like PD- (Power Defender pumps) and PCCF- (ProClean Plus cartridge filters).",
    keySeries: [
      "Crystal Water Cartridge & DE Filters",
      "ProClean Plus Cartridge Filters",
      "Power Defender Variable-Speed Pumps",
      "Carefree Sand Filters",
      "Oasis Pool Controls",
    ],
    sampleParts: [
      { id: "p-570-0425-07", sku: "570-0425-07", label: "Crystal Water 425 sq. ft. Cartridge Filter" },
      { id: "p-770-1000-ps", sku: "770-1000-PS", label: "Waterway Oasis Pool Control" },
    ],
  },
  {
    brand: "S.R. Smith",
    brandSlug: "s-r-smith",
    skuCount: 109,
    categoryFocus: "ADA Pool Lifts, Commercial Ladders, Handrails, Diving Boards, Treo/Mod-Lite LED",
    officialDocsUrl: "https://www.srsmith.com/en-us/support/",
    officialDocsLabel: "S.R. Smith Official Install Manuals & Spec Sheets",
    partNumberFormat:
      "Alphanumeric product codes specifying voltage, cord length, and mount style (e.g., PLX-PW60 for 60W poolLUX transformers; FLED-TM-C-150 for 150 ft Treo Micro color LED lights).",
    keySeries: [
      "aXs2 / PAL2 / Splash! ADA Pool Lifts",
      "Commercial Railings & Anchors",
      "Treo, Kelo & Mod-Lite 12V LED",
      "poolLUX LED Transformers",
      "Frontier & Flyte-Deck Diving Boards",
    ],
    sampleParts: [
      { id: "p-plx-pw60", sku: "PLX-PW60", label: "poolLUX Power 60W LED Transformer" },
      { id: "p-fled-tm-c-150", sku: "FLED-TM-C-150", label: "Treo Micro 12V RGB LED Light (150 ft)" },
    ],
  },
  {
    brand: "Maytronics (Dolphin)",
    brandSlug: "maytronics",
    skuCount: 44,
    categoryFocus: "Dolphin Active, Explorer, Liberty Cordless & Commercial Wave Robotic Cleaners",
    officialDocsUrl: "https://www.maytronics.com/en-us/support/",
    officialDocsLabel: "Maytronics Dolphin Official Manuals",
    partNumberFormat:
      "9999xxxx-xx for complete cleaner assemblies (e.g., 99996231-USWI); 9995xxxx / 9991xxxx for genuine replacement power supplies, filter baskets, climbing rings, and tracks.",
    keySeries: [
      "Dolphin Active 20 / 30 / 40 / 60",
      "Dolphin Explorer E30 / E50",
      "Dolphin Liberty 200 / 300 Cordless",
      "Dolphin Wave Commercial Series",
    ],
    sampleParts: [
      { id: "p-99996231-uswi", sku: "99996231-USWI", label: "Dolphin Active 30 Wi-Fi Robotic Cleaner" },
      { id: "p-99996614-us", sku: "99996614-US", label: "Dolphin Active 60 Wi-Fi Robotic Cleaner" },
    ],
  },
  {
    brand: "Polaris",
    brandSlug: "polaris",
    skuCount: 32,
    categoryFocus: "Pressure-Side Cleaners (280 / 380 / 3900), EPIC & ALPHA iQ Robotic Cleaners, Booster Pumps",
    officialDocsUrl: "https://www.polarispool.com/en/support/manuals",
    officialDocsLabel: "Polaris Official Manuals & Parts Diagrams",
    partNumberFormat:
      "Hyphenated numeric codes (e.g., 6-120-00, C-6, K-16) for pressure-side cleaner wear parts and kits; F-prefix (e.g., FALPHAIQP, FEPIC8642) for Fluidra/Polaris robotic units.",
    keySeries: [
      "Polaris 280 / 380 / 3900 Sport",
      "Polaris ALPHA iQ+ Robotic",
      "Polaris EPIC 8520 / 8640 / 8642 iQ",
      "PB4-60 & PB4SQ Booster Pumps",
    ],
    sampleParts: [
      { id: "p-falphaiqp", sku: "FALPHAIQP", label: "Polaris ALPHA iQ+ Robotic Cleaner" },
      { id: "p-fepic8642-fp", sku: "FEPIC8642-FP", label: "Polaris EPIC 8642 iQ with Caddy" },
    ],
  },
  {
    brand: "Intermatic",
    brandSlug: "intermatic-incorporated",
    skuCount: 26,
    categoryFocus: "T101 / T104 Mechanical Pool Timers, Freeze Protection Controls, MultiWave & Enclosures",
    officialDocsUrl: "https://www.intermatic.com/Support/Product-Documentation",
    officialDocsLabel: "Intermatic Official Wiring Diagrams & Manuals",
    partNumberFormat:
      "T101 (120V SPST) vs. T104 (208–277V DPST) base series; suffix M = mechanism only, R = metal outdoor enclosure, P3 = plastic Type 3R pool enclosure.",
    keySeries: [
      "T101 / T104 Mechanical Time Switches",
      "PE153 / PE653 Digital Controls",
      "PF1102 / PF1103 Freeze Protection",
      "PX100 / PX300 Pool Light Transformers",
    ],
    sampleParts: [
      { id: "p-t104p3", sku: "T104P3", label: "Intermatic T104P3 240V Pool Timer" },
      { id: "p-t104m", sku: "T104M", label: "Intermatic T104M Replacement Mechanism" },
    ],
  },
];

// ASTM D1785 Schedule 40 PVC Pipe IDs & hydraulic flow rate formula: Q = 2.448 × d² × v
const PVC_FLOW_TABLE = [
  {
    nominal: '1.5" Sch 40 PVC',
    insideDiameter: '1.610"',
    suctionMaxGpm: "38 GPM",
    returnMaxGpm: "51 GPM",
    typicalUse: "Older residential skimmer lines, spas, small booster lines",
  },
  {
    nominal: '2.0" Sch 40 PVC',
    insideDiameter: '2.067"',
    suctionMaxGpm: "63 GPM",
    returnMaxGpm: "84 GPM",
    typicalUse: "Standard residential pool equipment pads, 1.5–2.7 THP VS pumps",
  },
  {
    nominal: '2.5" Sch 40 PVC',
    insideDiameter: '2.469"',
    suctionMaxGpm: "90 GPM",
    returnMaxGpm: "119 GPM",
    typicalUse: "Large residential pools, high-flow water features, spillover spas",
  },
  {
    nominal: '3.0" Sch 40 PVC',
    insideDiameter: '3.068"',
    suctionMaxGpm: "138 GPM",
    returnMaxGpm: "184 GPM",
    typicalUse: "Commercial pool mains, hotel/HOA filter manifolds",
  },
  {
    nominal: '4.0" Sch 40 PVC',
    insideDiameter: '4.026"',
    suctionMaxGpm: "238 GPM",
    returnMaxGpm: "317 GPM",
    typicalUse: "Large municipal & commercial suction/return headers",
  },
];

const FILTER_SPEC_TABLE = [
  {
    type: "Cartridge Filter",
    filtration: "10–15 microns",
    residentialRate: "Up to 1.0 GPM / sq. ft.",
    commercialRate: "0.375 GPM / sq. ft. (NSF 50)",
    maintenance: "Hose-rinse every 3–6 months; no backwash water loss",
  },
  {
    type: "High-Rate Sand Filter",
    filtration: "20–40 microns",
    residentialRate: "15–20 GPM / sq. ft.",
    commercialRate: "15 GPM / sq. ft. (NSF 50)",
    maintenance: "Backwash at +8–10 PSI rise; replace media every 5–7 years",
  },
  {
    type: "D.E. (Diatomaceous Earth)",
    filtration: "2–5 microns",
    residentialRate: "Up to 2.0 GPM / sq. ft.",
    commercialRate: "2.0 GPM / sq. ft. (NSF 50)",
    maintenance: "Backwash & recharge D.E. powder; grid teardown 1–2× per season",
  },
];

const MANUALS_FAQS = [
  {
    q: "How do I find the exact OEM replacement part number for my pool pump or heater?",
    a: "Locate the manufacturer data plate or rating label on the equipment housing (not the motor label if you need wet-end pump parts). Match the exact model number and revision/serial date against the manufacturer's exploded parts diagram, then search by the OEM part number (such as Pentair 6-digit codes, Hayward SPX/GLX codes, Jandy R0 kits, or Raypak 0xxxxxF numbers) rather than generic dimensions.",
  },
  {
    q: "What is the maximum safe water velocity in Schedule 40 PVC pool plumbing?",
    a: "Standard pool hydraulics and APSP/PHTA guidelines recommend keeping suction-line velocity at or below 6 feet per second (e.g., 38 GPM max for 1.5\" PVC, 63 GPM max for 2\" PVC) to reduce entrapment risk and cavitation, and return-line velocity at or below 8 feet per second (51 GPM for 1.5\" PVC, 84 GPM for 2\" PVC).",
  },
  {
    q: "Do gas pool heaters lose output at higher elevations?",
    a: "Yes. Standard atmospheric and fan-assisted gas pool heaters are typically rated from sea level to 2,000 feet. Above 2,000 feet, most manufacturers require high-altitude derating (commonly ~4% BTU reduction per 1,000 feet above sea level) or a factory high-altitude orifice/kit. Always verify your exact heater manual and local mechanical code.",
  },
  {
    q: "How do I choose between a standard Buna pump shaft seal and a salt/ozone Viton seal?",
    a: "Standard Buna-N mechanical shaft seals work for traditional fresh-chlorinated pools, while salt-chlorine pools, ozonated systems, and commercial spas running higher water temperatures benefit from Viton / silicon-carbide (PS-38xx / salt-rated) shaft seals that resist chemical swelling and dry-run heat damage.",
  },
  {
    q: "Can Pool Supply Wholesalers help cross-reference an obsolete OEM part number?",
    a: "Yes. Email the equipment brand, full model number, and a clear photo of the rating plate to sales@psws.us or call +1 (802) 265-0320 (Mon–Fri, 8:00 AM – 5:00 PM CT) and our Nashville parts desk will check current OEM supersessions across our 4,982+ SKU catalog.",
  },
];

export const Route = createFileRoute("/pool-equipment-manuals")({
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
          name: "OEM Pool Equipment Manuals & Technical Specs",
          item: PAGE_URL,
        },
      ],
    };

    const collectionLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "OEM Pool Equipment Manuals, Part Numbers & Technical Spec Hub",
      url: PAGE_URL,
      description:
        "Reference directory for official Pentair, Hayward, Jandy, Raypak, CMP, Waterway, S.R. Smith, Maytronics, Polaris, and Intermatic pool equipment manuals, OEM part-number decoding, Schedule 40 PVC flow tables, and filter sizing specs.",
      publisher: {
        "@type": "Organization",
        name: "Pool Supply Wholesalers",
        url: "https://www.poolsupplywholesalers.com",
      },
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: MANUALS_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    return {
      meta: [
        {
          title:
            "OEM Pool Equipment Manuals, Part Numbers & Hydraulic Spec Charts | Pool Supply Wholesalers",
        },
        {
          name: "description",
          content:
            "Official manufacturer manual links, OEM part-number decoding for Pentair, Hayward, Jandy, Raypak, CMP & Waterway, plus Schedule 40 PVC GPM flow-rate and NSF 50 filter sizing reference charts.",
        },
        {
          name: "keywords",
          content:
            "pool equipment manuals, pentair parts diagram, hayward spx part number lookup, jandy manual, raypak heater parts chart, schedule 40 pvc pool pipe gpm chart, nsf 50 filter flow rate table",
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        {
          property: "og:title",
          content: "OEM Pool Equipment Manuals & Hydraulic Spec Reference Hub | Pool Supply Wholesalers",
        },
        {
          property: "og:description",
          content:
            "Search official pool equipment manuals, decode OEM part-number prefixes, and check exact Schedule 40 PVC flow-rate and filter sizing charts.",
        },
        { property: "og:url", content: PAGE_URL },
        { property: "og:type", content: "website" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(collectionLd) },
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
      ],
    };
  },
  component: PoolEquipmentManualsPage,
});

function PoolEquipmentManualsPage() {
  const [query, setQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");

  const filteredManuals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MANUFACTURER_MANUALS.filter((entry) => {
      if (selectedBrand !== "all" && entry.brandSlug !== selectedBrand) return false;
      if (!q) return true;
      return (
        entry.brand.toLowerCase().includes(q) ||
        entry.categoryFocus.toLowerCase().includes(q) ||
        entry.partNumberFormat.toLowerCase().includes(q) ||
        entry.keySeries.some((s) => s.toLowerCase().includes(q)) ||
        entry.sampleParts.some(
          (p) => p.sku.toLowerCase().includes(q) || p.label.toLowerCase().includes(q),
        )
      );
    });
  }, [query, selectedBrand]);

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
          <span className="text-slate-900 font-semibold">OEM Manuals &amp; Spec Hub</span>
        </nav>

        {/* Hero Section */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-[#041d37] to-slate-900 text-white p-7 sm:p-10 lg:p-12 shadow-xl border border-slate-800 mb-10">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-4">
              <BookOpen className="size-3.5" aria-hidden="true" /> Contractor &amp; Owner Technical Reference
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
              OEM Pool Equipment Manuals, Part Numbers &amp; Hydraulic Spec Charts
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl mb-6">
              Direct links to official manufacturer documentation portals, OEM part-number prefix
              decoders across 10 major pool equipment brands, Schedule 40 PVC GPM flow-rate limits,
              and NSF/ANSI 50 filtration sizing reference tables.
            </p>

            {/* Quick Jump Links */}
            <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm font-semibold">
              <a
                href="#manufacturer-directory"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
              >
                Manufacturer Manuals (10 Brands)
              </a>
              <a
                href="#pvc-flow-chart"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
              >
                Sch 40 PVC Flow Chart
              </a>
              <a
                href="#filter-spec-chart"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
              >
                Filter Sizing Table
              </a>
              <a
                href="#seal-identification"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
              >
                Seal &amp; Motor Checklist
              </a>
              <a
                href="/pool-hydraulics-oem-spec-sheet.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold transition-colors inline-flex items-center gap-1.5"
              >
                <FileDown className="size-4" aria-hidden="true" /> Download 1-Page Spec Sheet (PDF)
              </a>
              <Link
                to="/finder"
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-cyan-200 border border-cyan-400/30 transition-colors inline-flex items-center gap-1.5"
              >
                Equipment Sizing Wizard <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 1: Interactive Manufacturer Documentation & Part Number Decoder */}
        <section id="manufacturer-directory" className="mb-14 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                Official Manufacturer Manuals &amp; OEM Part-Number Decoder
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-2xl">
                Filter by manufacturer, equipment series (e.g., <code className="text-xs bg-slate-200/80 px-1.5 py-0.5 rounded">MasterTemp</code>,{" "}
                <code className="text-xs bg-slate-200/80 px-1.5 py-0.5 rounded">AquaRite</code>,{" "}
                <code className="text-xs bg-slate-200/80 px-1.5 py-0.5 rounded">JXi</code>,{" "}
                <code className="text-xs bg-slate-200/80 px-1.5 py-0.5 rounded">T104</code>), or OEM SKU prefix.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-72">
                <label htmlFor="manual-search" className="sr-only">
                  Filter manuals by brand, series, or OEM part prefix
                </label>
                <Search
                  className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="manual-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search brand, series, or SKU..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label htmlFor="brand-filter" className="sr-only">
                  Select manufacturer
                </label>
                <select
                  id="brand-filter"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full sm:w-48 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="all">All 10 Manufacturers</option>
                  {MANUFACTURER_MANUALS.map((m) => (
                    <option key={m.brandSlug} value={m.brandSlug}>
                      {m.brand}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredManuals.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
              <p className="text-slate-700 font-semibold mb-2">
                No manufacturer entries match &ldquo;{query}&rdquo;.
              </p>
              <p className="text-sm text-slate-500 mb-4">
                Try clearing the filter or searching our full 4,982+ SKU catalog directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedBrand("all");
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredManuals.map((item) => (
                <article
                  key={item.brandSlug}
                  className="rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-black text-slate-950">{item.brand}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          {item.categoryFocus}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-800 border border-cyan-200 text-xs font-bold">
                        {item.skuCount} SKUs
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                        How to Decode {item.brand} Part Numbers
                      </p>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {item.partNumberFormat}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        Major Equipment Series Covered
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.keySeries.map((series) => (
                          <span
                            key={series}
                            className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            {series}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        Sample Catalog SKUs
                      </p>
                      <ul className="space-y-1.5">
                        {item.sampleParts.map((part) => (
                          <li key={part.id} className="text-xs sm:text-sm">
                            <Link
                              to="/products/$productId"
                              params={{ productId: part.id }}
                              className="inline-flex items-center gap-2 text-cyan-700 hover:text-cyan-900 font-semibold hover:underline"
                            >
                              <code className="px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-900 border border-cyan-200/80 text-xs font-mono">
                                {part.sku}
                              </code>
                              <span>{part.label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={item.officialDocsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 hover:text-cyan-700 transition-colors"
                    >
                      {item.officialDocsLabel}
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                    <Link
                      to="/brands/$brand"
                      params={{ brand: item.brandSlug }}
                      className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-cyan-700 hover:text-cyan-900 transition-colors"
                    >
                      Shop {item.brand} <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Schedule 40 PVC Flow-Rate Engineering Chart */}
        <section id="pvc-flow-chart" className="mb-14 scroll-mt-24">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0">
                <Gauge className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  Schedule 40 PVC Pool Plumbing Maximum Flow-Rate Chart
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Calculated from ASTM D1785 internal pipe diameters using{" "}
                  <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                    Q (GPM) = 2.448 × d² × v
                  </code>{" "}
                  at standard maximum velocities of <strong>6 ft/sec (suction)</strong> and{" "}
                  <strong>8 ft/sec (return)</strong>.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="pvc-table-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[640px]">
                <caption id="pvc-table-caption" className="sr-only">
                  Schedule 40 PVC pool pipe inside diameters and recommended maximum suction and
                  return flow rates in gallons per minute
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Nominal Pipe Size
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Inside Diameter (ID)
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Max Suction (6 ft/s)
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Max Return (8 ft/s)
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-bold">
                      Typical Application
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {PVC_FLOW_TABLE.map((row) => (
                    <tr key={row.nominal} className="hover:bg-cyan-50/40 transition-colors">
                      <th
                        scope="row"
                        className="py-3.5 px-4 font-bold text-slate-950 whitespace-nowrap bg-white"
                      >
                        {row.nominal}
                      </th>
                      <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {row.insideDiameter}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-cyan-800 whitespace-nowrap">
                        {row.suctionMaxGpm}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {row.returnMaxGpm}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{row.typicalUse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
              <span>
                Need full Total Dynamic Head (TDH), turnover GPM, and pump/filter sizing?
              </span>
              <Link
                to="/finder"
                className="font-bold text-cyan-700 hover:text-cyan-900 inline-flex items-center gap-1"
              >
                Open Interactive Equipment Sizing Wizard <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 3: Filter Sizing & Heater Spec Cards */}
        <section id="filter-spec-chart" className="mb-14 scroll-mt-24 grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                <Filter className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-950 tracking-tight">
                  Pool Filter Media &amp; Design Flow-Rate Reference
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Compare micron capture and residential vs. NSF/ANSI 50 commercial design flow rates
                  before sizing replacement tanks or cartridge sets.
                </p>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="filter-table-caption"
              className="overflow-x-auto rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <table className="w-full text-left border-collapse min-w-[580px]">
                <caption id="filter-table-caption" className="sr-only">
                  Comparison of cartridge, high-rate sand, and DE pool filter micron ratings,
                  residential and NSF 50 commercial design flow rates, and service intervals
                </caption>
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="py-3 px-4 font-bold">
                      Filter Type
                    </th>
                    <th scope="col" className="py-3 px-4 font-bold">
                      Filtration
                    </th>
                    <th scope="col" className="py-3 px-4 font-bold">
                      Residential Max
                    </th>
                    <th scope="col" className="py-3 px-4 font-bold">
                      Commercial (NSF 50)
                    </th>
                    <th scope="col" className="py-3 px-4 font-bold">
                      Service Cadence
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {FILTER_SPEC_TABLE.map((row) => (
                    <tr key={row.type} className="hover:bg-slate-50 transition-colors">
                      <th scope="row" className="py-3.5 px-4 font-bold text-slate-950 whitespace-nowrap bg-white">
                        {row.type}
                      </th>
                      <td className="py-3.5 px-4 font-semibold text-cyan-800 whitespace-nowrap">
                        {row.filtration}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {row.residentialRate}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {row.commercialRate}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{row.maintenance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Heater Sizing Quick Card */}
          <div className="rounded-3xl bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200/80 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="inline-flex p-2.5 rounded-xl bg-orange-100 text-orange-700 border border-orange-200 mb-3">
                <Flame className="size-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-2">
                Heater BTU &amp; Altitude Quick Rules
              </h2>
              <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <li>
                  <strong>Heat-Up Physics:</strong>{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded border border-orange-200 font-mono">
                    Hours = (Gal × 8.34 × ΔT) ÷ (BTU × Eff)
                  </code>
                </li>
                <li>
                  <strong>Gas Thermal Efficiency:</strong> Modern low-NOx gas heaters run ~82%–84%
                  efficiency; condensing models reach 95%–96%.
                </li>
                <li>
                  <strong>High-Altitude Derate:</strong> Above 2,000 ft elevation, verify the
                  manufacturer&apos;s high-altitude derate (~4% per 1,000 ft) or orifice kit.
                </li>
                <li>
                  <strong>Cupro-Nickel vs. Copper:</strong> Choose cupro-nickel or titanium heat
                  exchangers for salt-chlorinated or heavy commercial bather loads.
                </li>
              </ul>
            </div>

            <Link
              to="/pool-heating-time-calculator"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-bold transition-colors"
            >
              Use Pool Heating Time Calculator <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Section 4: Mechanical Pump Seal & Motor Identification Checklist */}
        <section id="seal-identification" className="mb-14 scroll-mt-24">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <Wrench className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  4-Step Field Checklist: Identifying Replacement Pump Parts &amp; Seals
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Prevent mismatched orders on service calls by capturing these four nameplate
                  details before ordering motors, shaft seals, impellers, or housing O-rings.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: "01",
                  title: "Wet-End vs. Motor Label",
                  body: "Order baskets, lid O-rings, diffusers, impellers, and seal plates from the pump housing model label — not the electric motor manufacturer tag.",
                },
                {
                  step: "02",
                  title: "Frame & Flange Match",
                  body: "Verify 56J (threaded C-face round flange) vs. 48Y / 56Y (square flange) plus exact Total Horsepower (THP = Rated HP × Service Factor) before swapping a motor.",
                },
                {
                  step: "03",
                  title: "Salt / Ozone Shaft Seals",
                  body: "Always replace the mechanical shaft seal whenever separating the motor from the seal plate. Upgrade to Viton / silicon-carbide seals for saltwater or heated spas.",
                },
                {
                  step: "04",
                  title: "Voltage & DOE Compliance",
                  body: "Confirm 115V vs. 208–230V wiring and note that most residential filtration pumps ≥ 0.711 THP now require DOE-compliant variable-speed replacement motors or pumps.",
                },
              ].map((card) => (
                <div
                  key={card.step}
                  className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 space-y-2"
                >
                  <span className="inline-block text-xs font-black text-cyan-700 bg-cyan-100/80 px-2.5 py-1 rounded-md">
                    STEP {card.step}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-950">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Searchable Native <details> Technical FAQs */}
        <section className="mb-14">
          <div className="flex items-center gap-2.5 mb-5">
            <HelpCircle className="size-6 text-cyan-700" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              OEM Manuals &amp; Replacement Parts FAQ
            </h2>
          </div>

          <div className="space-y-3">
            {MANUALS_FAQS.map((faq, idx) => (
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

        {/* Independent Supplier & Safety Disclaimer + Parts Desk CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-amber-50/80 border border-amber-200 p-6 flex items-start gap-3.5">
            <ShieldAlert className="size-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-amber-950/90 leading-relaxed space-y-1.5">
              <p className="font-bold text-amber-950">
                Documentation &amp; Independent Supplier Notice
              </p>
              <p>
                Pool Supply Wholesalers is an independent wholesale and direct equipment supplier.
                All brand names, model designations, and linked documentation portals are trademarks
                and property of their respective manufacturers. Always consult the manufacturer&apos;s
                current published installation manual, local electrical/gas codes, and NSF/ANSI 50 /
                VGB commercial safety standards before installing or servicing pool equipment.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950 text-white p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 mb-1">
                Nashville Parts Desk
              </p>
              <h3 className="text-lg font-black mb-1.5">Need Help Matching an OEM Part?</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Send your model number or equipment nameplate photo to our team (Mon–Fri, 8:00 AM –
                5:00 PM CT).
              </p>
            </div>
            <div className="space-y-2 text-xs sm:text-sm font-semibold">
              <a
                href="mailto:sales@psws.us"
                className="flex items-center gap-2 text-cyan-300 hover:text-cyan-200"
              >
                <Mail className="size-4" aria-hidden="true" /> sales@psws.us
              </a>
              <a
                href="tel:+18022650320"
                className="flex items-center gap-2 text-slate-200 hover:text-white"
              >
                <Phone className="size-4" aria-hidden="true" /> +1 (802) 265-0320
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
