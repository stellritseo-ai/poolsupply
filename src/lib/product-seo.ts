import type { Product, Review } from "./products";

/**
 * Shared Product SEO normalization helpers:
 * - Resolves shopper-facing manufacturer brand (e.g., Fluidra -> Jandy / Polaris / Zodiac)
 * - Scrubs leaked third-party distributor strings ("Horizon SPA & Pool Parts", "Swim Distributors", "search catalog")
 * - Expands common distributor abbreviations into searchable human English without inventing specs
 * - Transforms Cloudinary .avif URLs to Google-compatible JPEG (f_jpg,q_auto) for JSON-LD, OG tags & Merchant Center
 * - Filters out legacy synthetic seeded reviews so AggregateRating schema is emitted ONLY for genuine customer reviews
 */

const SYNTHETIC_AUTHORS = new Set([
  "verified trade pro",
  "verified pool owner",
  "john d.",
  "sarah m.",
]);

export function isSyntheticSeededReview(r: Review | null | undefined): boolean {
  if (!r) return true;
  const id = String(r.id || "").toLowerCase();
  const author = String(r.author || "").trim().toLowerCase();
  const date = String(r.date || "").trim().toLowerCase();
  if (/^rev-[12]-p-/.test(id)) return true;
  if (SYNTHETIC_AUTHORS.has(author)) return true;
  if (date === "verified purchase") return true;
  return false;
}

export function getVerifiedRealReviews(reviews?: Review[] | null): Review[] {
  if (!Array.isArray(reviews)) return [];
  return reviews.filter((r) => !isSyntheticSeededReview(r));
}

export function getEffectiveProductPrice(product?: Partial<Product> | null): number {
  if (!product) return 0;
  const sale = Number(product.salePrice || 0);
  if (sale > 0) return sale;
  const base = Number(product.price || 0);
  return base > 0 ? base : 0;
}

export const SITE_ORIGIN = "https://www.poolsupplywholesalers.com";

export const SHOP_CATEGORY_SLUG_ALIASES: Record<string, string> = {
  pumps: "commercial-pool-pumps",
  "pool-pumps": "commercial-pool-pumps",
  filters: "commercial-pool-filters",
  "pool-filters": "commercial-pool-filters",
  heaters: "pool-heaters",
  lights: "pool-lights",
  automation: "pool-automation-systems",
  "automation-systems": "pool-automation-systems",
  cleaners: "robotic-pool-cleaners",
  "pool-cleaners": "robotic-pool-cleaners",
  "salt-systems": "salt-chlorine-generators",
  chemicals: "pool-chemicals",
  motors: "pool-pump-motors",
  "electric-heat-pumps": "pool-heat-pumps",
  plumbing: "pool-plumbing-and-parts",
  "parts-hardware": "pool-plumbing-and-parts",
  "parts-and-hardware": "pool-plumbing-and-parts",
  "safety-accessibility": "pool-safety-equipment",
  "safety-and-accessibility": "pool-safety-equipment",
  "pool-and-spa": "pool-spa",
  "maintenance-and-cleaning": "maintenance-cleaning",
  "search-catalog": "all",
};

export const BRAND_CATEGORY_SLUG_ALIASES: Record<string, string> = {
  "pool-pumps": "pumps",
  "commercial-pool-pumps": "pumps",
  "variable-speed-pool-pumps": "pumps",
  "pool-heaters": "heaters",
  "gas-pool-heaters": "heaters",
  "pool-heat-pumps": "heaters",
  "pool-filters": "filters",
  "commercial-pool-filters": "filters",
  "cartridge-pool-filters": "filters",
  "de-pool-filters": "filters",
  "pool-lights": "lights",
  "led-pool-lights": "lights",
  "pool-cleaners": "cleaners",
  "robotic-pool-cleaners": "cleaners",
  "automation-systems": "automation",
  "pool-automation-systems": "automation",
  "salt-chlorine-generators": "salt-systems",
  "pool-pump-motors": "motors",
  "pool-chemicals": "chemicals",
  "pool-plumbing-and-parts": "plumbing",
  "pool-safety-equipment": "ladders-and-rails",
};

export function toCanonicalShopCategorySlug(raw?: string | null): string {
  const slug = String(raw || "all")
    .toLowerCase()
    .replace(/\s+&\s+/g, "-and-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) return "all";
  return SHOP_CATEGORY_SLUG_ALIASES[slug] || slug;
}

export function toCanonicalBrandCategorySlug(raw?: string | null): string {
  const slug = String(raw || "")
    .toLowerCase()
    .replace(/\s+&\s+/g, "-and-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) return "pumps";
  return BRAND_CATEGORY_SLUG_ALIASES[slug] || slug;
}

export function toGoogleCompatibleImageUrl(imgUrl?: string | null): string {
  const fallback = `${SITE_ORIGIN}/about-hero.png`;
  if (!imgUrl || typeof imgUrl !== "string") return fallback;
  const clean = imgUrl.trim().replace(/ /g, "%20");
  if (
    !clean ||
    clean.toLowerCase().includes("commingsoon") ||
    clean.toLowerCase().includes("comingsoon") ||
    clean.includes("placeholder")
  ) {
    return fallback;
  }
  // Cloudinary supports on-the-fly JPEG delivery via f_jpg,q_auto + .jpg extension
  // (avoids strict Google Merchant Center / Rich Results URL-extension checks on .avif)
  if (clean.includes("res.cloudinary.com") && clean.includes("/image/upload/")) {
    let url = clean;
    if (!url.includes("/f_jpg") && !url.includes("/f_png")) {
      url = url.replace("/image/upload/", "/image/upload/f_jpg,q_auto/");
    }
    return url.replace(/\.avif(\?.*)?$/i, ".jpg$1");
  }
  if (clean.startsWith("http")) return clean;
  if (clean.startsWith("/")) return `${SITE_ORIGIN}${clean}`;
  return fallback;
}

export function resolveProductBrand(rawBrand?: string, productName?: string): string {
  const name = String(productName || "");
  let brand = String(rawBrand || "")
    .replace(/Swim Distributors/gi, "Pool Supply Wholesalers")
    .replace(/Horizon\s+SPA\s*&\s*Pool(\s+Parts)?/gi, "Pool Supply Wholesalers")
    .trim();

  // Map Fluidra umbrella brand to the specific manufacturer shoppers search on Google
  if (!brand || /^fluidra$/i.test(brand) || /^pool supply wholesalers$/i.test(brand)) {
    if (/\b(jandy|aqualink|truclear|flopro|jxi|epump|neverlube|versa\s*plumb|pro\s*series\s*jandy)\b/i.test(name)) {
      return "Jandy";
    }
    if (/\bpolaris\b/i.test(name)) {
      return "Polaris";
    }
    if (/\b(zodiac|baracuda|nature2|fusion\s*soft|cyclonic)\b/i.test(name)) {
      return "Zodiac";
    }
    if (/\b(pentair|intelliflo|mastertemp|intellicenter|intellichlor|whisperflo|superflo|clean\s*&\s*clear|kreepy\s*krauly)\b/i.test(name)) {
      return "Pentair";
    }
    if (/\b(hayward|tristar|omnilogic|aquarite|swimclear|super\s*pump|maxflo|progrid)\b/i.test(name)) {
      return "Hayward";
    }
    if (/\b(raypak|rheem|avia)\b/i.test(name)) {
      return "Raypak";
    }
  }

  return brand || "Pool Supply Wholesalers";
}

const ABBREVIATION_RULES: Array<[RegExp, string]> = [
  [/\bPool\s+Htr\b/gi, "Pool Heater"],
  [/\bHtr\b/gi, "Heater"],
  [/\bNat\.?\s+Gas\b/gi, "Natural Gas"],
  [/\bLp\s+Gas\b/gi, "Propane Gas"],
  [/\bW\/\s*Gasket\b/gi, "with Gasket"],
  [/\bW\/\s*O-?Ring\b/gi, "with O-Ring"],
  [/\bW\/\s*Union(s)?\b/gi, "with Union$1"],
  [/\bW\/\s*Lid\b/gi, "with Lid"],
  [/\bW\/\s*/gi, "with "],
  [/\bSlpl\b/gi, "Seal Plate"],
  [/\bAlmd\b/gi, "Almond"],
  [/\bThd\.?(?=\s|$|\.)/gi, "Threaded"],
  [/\bAssy\.?\b/gi, "Assembly"],
  [/\bRepl\.?\b/gi, "Replacement"],
  [/\bBskt\.?\b/gi, "Basket"],
  [/\bVlv\.?\b/gi, "Valve"],
  [/\bPmp\.?\b/gi, "Pump"],
  [/\bMtr\.?\b/gi, "Motor"],
  [/\bHsg\.?\b/gi, "Housing"],
  [/\bCvr\.?\b/gi, "Cover"],
  [/\bCtrl\.?\b/gi, "Control"],
  [/\bTstat\.?\b/gi, "Thermostat"],
  [/\bIntfl\b/gi, "IntelliFlo"],
  [/\bWfe\b/gi, "WhisperFlo"],
  [/\bSqft\b/gi, "Sq. Ft."],
  [/\bGpm\b/gi, "GPM"],
  [/\bBtu\b/gi, "BTU"],
  [/\bLed\b/gi, "LED"],
  [/\bPvc\b/gi, "PVC"],
  [/\bAsme\b/gi, "ASME"],
  [/\bOem\b/gi, "OEM"],
];

function toReadableCase(text: string): string {
  // Only normalize strings that are overwhelmingly ALL CAPS (e.g. "THERMAL CUT OFF FUSE RAYPAK")
  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 10 && letters === letters.toUpperCase()) {
    return text
      .toLowerCase()
      .replace(/(^|\s|[-/])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
  }
  return text;
}

export function scrubDistributorText(text?: string | null): string {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/â„¢/g, "™")
    .replace(/Â®/g, "®")
    .replace(/Â°/g, "°")
    .replace(/â€“/g, "–")
    .replace(/â€”/g, "—")
    .replace(/â€™/g, "'")
    .replace(/â€œ|â€/g, '"')
    .replace(/Â(?=\s|$)/g, "")
    .replace(/\bproductfooter\.?/gi, "")
    .replace(/Engineered for Horizon\s+SPA\s*&\s*Pool(\s+Parts)?\s+search\s+catalog\s+installations\.?/gi, "Engineered for commercial and residential swimming pool installations.")
    .replace(/Horizon\s+SPA\s*&\s*Pool(\s+Parts)?/gi, "Pool Supply Wholesalers")
    .replace(/Swim Distributors/gi, "Pool Supply Wholesalers")
    .replace(/\bsearch\s+catalog\s+installations\b/gi, "pool equipment installations")
    .replace(/\bsearch\s+catalog\b/gi, "pool equipment")
    .replace(/\bFluidra\s+(Jandy|Polaris|Zodiac)\b/gi, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanProductDisplayName(rawName?: string | null, brand?: string): string {
  if (!rawName || typeof rawName !== "string") return "";
  let cleaned = scrubDistributorText(rawName);
  cleaned = toReadableCase(cleaned);
  for (const [pattern, replacement] of ABBREVIATION_RULES) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  // Remove redundant brand suffix if name already begins with brand (e.g. "Raypak Thermal Cut Off Fuse Raypak")
  if (brand && cleaned.toLowerCase().startsWith(brand.toLowerCase() + " ")) {
    const trailingBrand = new RegExp(`\\s+${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    cleaned = cleaned.replace(trailingBrand, "");
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

export function extractVerifiedGtin(product?: Partial<Product> | null): string | undefined {
  if (!product) return undefined;
  const specs = product.specs || {};
  const candidates = [
    (product as any).gtin,
    (product as any).upc,
    specs["GTIN"],
    specs["UPC"],
    specs["UPC Code"],
    specs["Barcode"],
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    const digits = String(raw).replace(/\D/g, "");
    if ([8, 12, 13, 14].includes(digits.length)) {
      return digits;
    }
  }
  return undefined;
}
