/**
 * Phase 6 — Manufacturer landing page content.
 *
 * Only publicly known, non-promotional facts are included. Pool Supply Wholesalers does NOT claim
 * authorized-dealer status or manufacturer endorsement on these pages; brand names are trademarks
 * of their respective owners. Warranty terms are never restated here — shoppers are directed to
 * the manufacturer's own published warranty for the exact model.
 */

export interface BrandProfile {
  slug: string;
  name: string;
  /** Short factual overview of the manufacturer and what it makes */
  overview: string;
  /** Product families / series commonly associated with the brand (model-line names only) */
  productLines: Array<{ category: string; series: string[] }>;
  /** Official manufacturer website (for technical documentation) — omitted when unverified */
  officialSite?: string;
  /** Brand-specific guidance for finding replacement parts */
  replacementPartTips: string[];
  /** Internal buying-guide links relevant to the brand */
  guides: Array<{ label: string; to: string }>;
  /** Category landing slugs most relevant to this brand */
  categories: string[];
}

export const BRAND_PROFILES: Record<string, BrandProfile> = {
  pentair: {
    slug: "pentair",
    name: "Pentair",
    overview:
      "Pentair is a water-treatment manufacturer whose pool and spa line includes variable speed pumps, filters, heaters, automation controllers, salt chlorine generators and underwater lighting. Many Pentair parts are identified by a numeric part number (for example, 014358), which is the most reliable way to match a replacement component.",
    productLines: [
      { category: "Pumps", series: ["IntelliFlo", "IntelliFlo VSF", "WhisperFlo", "SuperFlo"] },
      { category: "Filters", series: ["Clean & Clear", "Clean & Clear Plus", "Quad DE"] },
      { category: "Heaters & Heat Pumps", series: ["MasterTemp", "UltraTemp"] },
      { category: "Automation", series: ["IntelliCenter", "EasyTouch", "IntelliTouch"] },
      { category: "Sanitization", series: ["IntelliChlor"] },
      { category: "Lighting", series: ["IntelliBrite"] },
    ],
    officialSite: "https://www.pentair.com/",
    replacementPartTips: [
      "Match the Pentair part number printed on the old component or in the exploded parts diagram.",
      "For pumps, record the full model, horsepower and voltage from the data plate before ordering motors or wet-end parts.",
      "Replace O-rings and seals whenever you open a union or housing.",
    ],
    guides: [
      { label: "Pool Pump Buying Guide", to: "/guides/pool-pump-buying-guide" },
      { label: "Pool Filter Buying Guide", to: "/guides/pool-filter-buying-guide" },
      { label: "Pentair vs Hayward Pool Pumps", to: "/comparisons/pentair-vs-hayward-pool-pumps" },
    ],
    categories: [
      "variable-speed-pool-pumps",
      "commercial-pool-filters",
      "pool-heaters",
      "pool-automation-systems",
    ],
  },
  hayward: {
    slug: "hayward",
    name: "Hayward",
    overview:
      "Hayward manufactures residential and commercial pool equipment including pumps, filters, heaters, automation, salt chlorine generators and lighting. Hayward model numbers typically combine letters and digits (for example, SP3206VSP), so always match the complete model or part number rather than a partial one.",
    productLines: [
      { category: "Pumps", series: ["Super Pump", "TriStar", "MaxFlo", "EcoStar"] },
      { category: "Filters", series: ["SwimClear", "Star-Clear", "ProGrid"] },
      { category: "Heaters", series: ["Universal H-Series"] },
      { category: "Automation", series: ["OmniLogic", "ProLogic"] },
      { category: "Sanitization", series: ["AquaRite"] },
      { category: "Lighting", series: ["ColorLogic"] },
    ],
    officialSite: "https://www.hayward-pool.com/",
    replacementPartTips: [
      "Use the part number from the Hayward parts diagram for your exact model; many parts differ between generations.",
      "Check whether your pump uses a square-flange or C-face motor before ordering a motor.",
      "Confirm filter cartridge or grid models against the filter's nameplate.",
    ],
    guides: [
      { label: "Pool Pump Buying Guide", to: "/guides/pool-pump-buying-guide" },
      { label: "Pool Heater Buying Guide", to: "/guides/pool-heater-buying-guide" },
      { label: "Pentair vs Hayward Pool Pumps", to: "/comparisons/pentair-vs-hayward-pool-pumps" },
    ],
    categories: [
      "variable-speed-pool-pumps",
      "cartridge-pool-filters",
      "gas-pool-heaters",
      "salt-chlorine-generators",
    ],
  },
  jandy: {
    slug: "jandy",
    name: "Jandy",
    overview:
      "Jandy is a pool equipment brand covering pumps, filters, heaters, heat pumps, valves, automation and lighting. Jandy valves and plumbing components are widely used on equipment pads, so matching the exact valve or actuator part number matters when servicing an existing system.",
    productLines: [
      { category: "Pumps", series: ["FloPro", "ePump"] },
      { category: "Filters", series: ["CV", "CL", "DEV"] },
      { category: "Heaters & Heat Pumps", series: ["JXi", "Pro Series"] },
      { category: "Valves", series: ["NeverLube", "Jandy Valve Actuators"] },
      { category: "Automation", series: ["AquaLink"] },
      { category: "Lighting", series: ["WaterColors"] },
    ],
    officialSite: "https://www.jandy.com/",
    replacementPartTips: [
      "Match valve and actuator part numbers rather than appearance — several versions look similar.",
      "Record the heater model and serial number before ordering ignition or control parts.",
      "Check the pump generation before ordering drive or motor parts.",
    ],
    guides: [
      { label: "Pool Automation Buying Guide", to: "/guides/pool-automation-buying-guide" },
      { label: "Jandy vs Pentair Pool Heaters", to: "/comparisons/jandy-vs-pentair-pool-heaters" },
      { label: "Pool Heater Buying Guide", to: "/guides/pool-heater-buying-guide" },
    ],
    categories: [
      "pool-heat-pumps",
      "pool-automation-systems",
      "pool-plumbing-and-parts",
      "commercial-pool-filters",
    ],
  },
  raypak: {
    slug: "raypak",
    name: "Raypak",
    overview:
      "Raypak manufactures gas-fired pool and spa heaters, including high-capacity models used at commercial facilities. When choosing a heater, compare BTU input, fuel type (natural gas or propane), venting and indoor/outdoor rating, and have installation reviewed against local code.",
    productLines: [{ category: "Heaters", series: ["Digital gas pool heaters", "Commercial-capacity gas heaters"] }],
    officialSite: "https://www.raypak.com/",
    replacementPartTips: [
      "Record the full heater model and serial number from the rating plate before ordering parts.",
      "Confirm fuel type (natural gas or propane) for burner, orifice and gas valve parts.",
      "Keep the original gasket and heat exchanger documentation when servicing.",
    ],
    guides: [
      { label: "Pool Heater Buying Guide", to: "/guides/pool-heater-buying-guide" },
      { label: "Gas vs Electric Pool Heaters", to: "/comparisons/gas-vs-electric-pool-heaters" },
      { label: "Heater BTU Sizing Guide", to: "/blog/pool-heater-btu-calculator-sizing-guide-commercial-residential" },
    ],
    categories: ["gas-pool-heaters", "pool-heaters", "pool-plumbing-and-parts"],
  },
  zodiac: {
    slug: "zodiac",
    name: "Zodiac",
    overview:
      "Zodiac Pool Systems is a pool equipment manufacturer whose lineup has included Jandy and Polaris brand equipment. Products span pumps, filters, heaters, automation, sanitization and cleaners. Use the model number printed on the equipment label when searching for parts.",
    productLines: [
      { category: "Pumps & Filters", series: ["Pumps", "Filters"] },
      { category: "Automation & Sanitization", series: ["Controls", "Salt chlorine generators"] },
      { category: "Cleaners", series: ["Robotic and pressure-side cleaners"] },
    ],
    replacementPartTips: [
      "Locate the model and serial label on the equipment and search by the full model number.",
      "Zodiac-family brands (such as Jandy and Polaris) use separate part-number schemes — search under the specific brand when possible.",
    ],
    guides: [
      { label: "Pool Automation Buying Guide", to: "/guides/pool-automation-buying-guide" },
      { label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" },
    ],
    categories: ["robotic-pool-cleaners", "pool-automation-systems", "salt-chlorine-generators"],
  },
  waterway: {
    slug: "waterway",
    name: "Waterway",
    overview:
      "Waterway Plastics manufactures pool and spa pumps, plumbing fittings, valves and jets. Waterway parts are common in spa and pool plumbing, where matching port size and thread or slip connection style is essential.",
    productLines: [
      { category: "Pumps", series: ["Pool and spa pumps"] },
      { category: "Plumbing", series: ["Fittings", "Valves", "Manifolds"] },
    ],
    replacementPartTips: [
      "Confirm whether the connection is slip or threaded and the nominal pipe size before ordering fittings.",
      "Match pump models by the label on the motor and volute.",
    ],
    guides: [
      { label: "Pool Pump Buying Guide", to: "/guides/pool-pump-buying-guide" },
      { label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" },
    ],
    categories: ["commercial-pool-pumps", "pool-plumbing-and-parts"],
  },
  maytronics: {
    slug: "maytronics",
    name: "Maytronics",
    overview:
      "Maytronics makes the Dolphin line of robotic pool cleaners. Robotic cleaners operate with their own motor and filter, so compare pool size and surface type, cable length, filter media and the manufacturer's replacement-part availability.",
    productLines: [{ category: "Cleaners", series: ["Dolphin robotic pool cleaners"] }],
    officialSite: "https://www.maytronics.com/",
    replacementPartTips: [
      "Match the Dolphin model name and number shown on the cleaner's label.",
      "Brushes, tracks and filters are wear items — order by model-specific part number.",
    ],
    guides: [
      { label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" },
      { label: "Best Robotic Pool Cleaners", to: "/blog/best-robotic-pool-cleaners-2026-commercial-residential" },
    ],
    categories: ["robotic-pool-cleaners"],
  },
  polaris: {
    slug: "polaris",
    name: "Polaris",
    overview:
      "Polaris is a pool cleaner brand offering robotic, pressure-side and related cleaner equipment and parts. Confirm the exact cleaner model before ordering hoses, wheels, bags or other wear parts.",
    productLines: [{ category: "Cleaners", series: ["Pressure-side cleaners", "Robotic cleaners"] }],
    officialSite: "https://www.polarispool.com/",
    replacementPartTips: [
      "Use the model number on the cleaner or its manual to find compatible parts.",
      "Pressure-side cleaners may require a dedicated booster pump — check the manual.",
    ],
    guides: [
      { label: "Best Robotic Pool Cleaners", to: "/blog/best-robotic-pool-cleaners-2026-commercial-residential" },
      { label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" },
    ],
    categories: ["robotic-pool-cleaners", "pool-plumbing-and-parts"],
  },
  cmp: {
    slug: "cmp",
    name: "CMP",
    overview:
      "CMP (Custom Molded Products) supplies pool and spa fittings, drains, skimmers and related hardware. Match the model number and size on existing fittings when replacing drains, covers or skimmer components.",
    productLines: [{ category: "Plumbing & Hardware", series: ["Fittings", "Drain covers", "Skimmers"] }],
    replacementPartTips: [
      "Confirm drain cover flow ratings and any applicable safety-standard marking before replacing.",
      "Match skimmer and fitting part numbers rather than only dimensions.",
    ],
    guides: [{ label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" }],
    categories: ["pool-plumbing-and-parts", "pool-safety-equipment"],
  },
  "s-r-smith": {
    slug: "s-r-smith",
    name: "S R Smith",
    overview:
      "S.R. Smith manufactures commercial and residential pool deck equipment such as ladders, handrails, diving boards, slides and accessibility lifts. Verify load ratings, anchor dimensions and applicable code requirements for your facility.",
    productLines: [{ category: "Deck & Safety", series: ["Ladders", "Handrails", "Diving boards", "Pool lifts"] }],
    officialSite: "https://www.srsmith.com/",
    replacementPartTips: [
      "Match the anchor socket and rail dimensions to the existing installation.",
      "Confirm material and finish for salt or heavily chlorinated pools.",
    ],
    guides: [{ label: "Commercial Pool Equipment Guide", to: "/guides/commercial-pool-equipment-guide" }],
    categories: ["pool-safety-equipment"],
  },
};

export function brandSlug(name: string): string {
  return (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getBrandProfile(slug: string): BrandProfile | null {
  return BRAND_PROFILES[brandSlug(slug)] || null;
}

export function titleCaseSlug(slug: string): string {
  return slug
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

