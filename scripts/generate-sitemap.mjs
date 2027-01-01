import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(process.cwd(), "public");
const CATALOG_PATH = path.join(process.cwd(), "src/lib/catalog-products.json");
const BASE_URL = "https://www.poolsupplywholesalers.com";
const TODAY = new Date().toISOString().split("T")[0];

console.log("Generating sitemaps...");

function escapeXml(unsafe) {
  if (!unsafe) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Narrow/tall product images (< 100px wide) flagged by Google Merchant Center ("Image too small").
// Pad cleanly onto an 800x800 pure white square JPEG canvas via Cloudinary without altering other cached image URLs.
const SMALL_IMAGE_PRODUCT_IDS = new Set([
  "p-14235ncm",
  "p-551236",
  "p-406103a",
  "p-c003402-cs40p",
  "p-c004599-cs40p",
  "p-9018",
  "p-403303a",
  "p-c003403-cs40p",
  "p-c200s",
]);

function toGoogleCompatibleImageUrl(imgUrl, productId = "") {
  if (!imgUrl || typeof imgUrl !== "string") return "";
  const clean = imgUrl.trim().replace(/ /g, "%20");
  if (!clean) return "";
  if (clean.includes("res.cloudinary.com") && clean.includes("/image/upload/")) {
    let url = clean;
    const needsPad = SMALL_IMAGE_PRODUCT_IDS.has(String(productId || "").toLowerCase());
    if (needsPad) {
      url = url.replace("/image/upload/", "/image/upload/c_pad,w_800,h_800,b_white,f_jpg,q_auto/");
      return url.replace(/\.(avif|webp)(\?.*)?$/i, ".jpg$2");
    }
    if (!url.includes("/f_jpg") && !url.includes("/f_png")) {
      url = url.replace("/image/upload/", "/image/upload/f_jpg,q_auto/");
    }
    return url.replace(/\.avif(\?.*)?$/i, ".jpg$1");
  }
  return clean.startsWith("http")
    ? clean
    : `${BASE_URL}${clean.startsWith("/") ? "" : "/"}${clean}`;
}

function resolveBrand(rawBrand, productName) {
  const name = String(productName || "");
  let brand = String(rawBrand || "")
    .replace(/Swim Distributors/gi, "Pool Supply Wholesalers")
    .replace(/Horizon\s+SPA\s*&\s*Pool(\s+Parts)?/gi, "Pool Supply Wholesalers")
    .trim();
  if (!brand || /^fluidra$/i.test(brand) || /^pool supply wholesalers$/i.test(brand)) {
    if (/\b(jandy|aqualink|truclear|flopro|jxi|epump|neverlube|versa\s*plumb)\b/i.test(name)) return "Jandy";
    if (/\bpolaris\b/i.test(name)) return "Polaris";
    if (/\b(zodiac|baracuda|nature2|fusion\s*soft|cyclonic)\b/i.test(name)) return "Zodiac";
    if (/\b(pentair|intelliflo|mastertemp|intellicenter|intellichlor|whisperflo|superflo|clean\s*&\s*clear)\b/i.test(name)) return "Pentair";
    if (/\b(hayward|tristar|omnilogic|aquarite|swimclear|super\s*pump|maxflo|progrid)\b/i.test(name)) return "Hayward";
    if (/\b(raypak|rheem|avia)\b/i.test(name)) return "Raypak";
  }
  return brand || "Pool Supply Wholesalers";
}

function scrubDistributorText(text) {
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

const ABBREV_RULES = [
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

function cleanProductName(rawName, brand) {
  let cleaned = scrubDistributorText(rawName || "");
  const letters = cleaned.replace(/[^a-zA-Z]/g, "");
  if (letters.length >= 10 && letters === letters.toUpperCase()) {
    cleaned = cleaned.toLowerCase().replace(/(^|\s|[-/])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
  }
  for (const [pattern, replacement] of ABBREV_RULES) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  if (brand && cleaned.toLowerCase().startsWith(brand.toLowerCase() + " ")) {
    const trailingBrand = new RegExp(`\\s+${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    cleaned = cleaned.replace(trailingBrand, "");
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

function getEffectivePrice(p) {
  const sale = Number(p.salePrice || 0);
  if (sale > 0) return sale;
  return Number(p.price || 0);
}

function getProductSitemapPriority(p) {
  const price = getEffectivePrice(p);
  const cat = String(p.category || "").toLowerCase();
  const isCoreEquipment = /(pump|heat|filter|automation|salt|chlorin|cleaner|light)/.test(cat);
  if (isCoreEquipment && price >= 300) return "0.9";
  if (isCoreEquipment || price >= 100) return "0.75";
  return "0.6";
}

function getGoogleProductCategory(cat) {
  const c = String(cat || "").toLowerCase();
  if (c.includes("pump")) return "Home & Garden > Pool & Spa > Pool & Spa Accessories > Pool Pumps";
  if (c.includes("heat")) return "Home & Garden > Pool & Spa > Pool & Spa Accessories > Pool Heaters";
  if (c.includes("filter")) return "Home & Garden > Pool & Spa > Pool & Spa Accessories > Pool Filters";
  if (c.includes("cleaner")) return "Home & Garden > Pool & Spa > Pool & Spa Accessories > Pool Vacuums";
  if (c.includes("light")) return "Home & Garden > Pool & Spa > Pool & Spa Accessories > Pool & Spa Lighting";
  if (c.includes("chemical") || c.includes("salt") || c.includes("chlorin")) return "Home & Garden > Pool & Spa > Pool & Spa Chemicals";
  return "Home & Garden > Pool & Spa > Pool & Spa Accessories";
}

function extractSlugsFromTs(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, "utf-8");
  const matches = [...content.matchAll(/slug:\s*["']([^"']+)["']/g)].map((m) => m[1]);
  return [...new Set(matches.filter((s) => s !== "string"))];
}

// 1. Generate static pages (canonical, no 301s, no 404s)
const pages = [
  { path: "", changefreq: "daily", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/why-us", changefreq: "monthly", priority: "0.8" },
  { path: "/reviews", changefreq: "weekly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
  { path: "/finder", changefreq: "weekly", priority: "0.8" },
  { path: "/pool-heating-time-calculator", changefreq: "weekly", priority: "0.85" },
  { path: "/pool-chemical-calculator", changefreq: "weekly", priority: "0.85" },
  { path: "/pool-maintenance-cost-study", changefreq: "weekly", priority: "0.85" },
  { path: "/pool-equipment-manuals", changefreq: "weekly", priority: "0.85" },
  { path: "/hubs", changefreq: "weekly", priority: "0.8" },
  { path: "/hubs/nashville-tn", changefreq: "weekly", priority: "0.8" },
  { path: "/hubs/dallas-tx", changefreq: "weekly", priority: "0.8" },
  { path: "/hubs/orlando-fl", changefreq: "weekly", priority: "0.8" },
  { path: "/hubs/los-angeles-ca", changefreq: "weekly", priority: "0.8" },
  { path: "/shipping-policy", changefreq: "monthly", priority: "0.6" },
  { path: "/return-policy", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.4" },
  { path: "/terms-and-conditions", changefreq: "yearly", priority: "0.4" },
];

const pagesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${BASE_URL}${p.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-pages.xml"), pagesXml);
console.log(`Saved sitemap-pages.xml (${pages.length} URLs)`);

// 2. Read catalog & generate categories and brands
const SITEMAP_IDS_PATH = path.join(process.cwd(), "scripts/catalog-sitemap-ids.json");
let products = [];
try {
  const productMap = new Map();
  if (fs.existsSync(CATALOG_PATH)) {
    const localData = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8"));
    for (const p of localData) {
      if (p && p.id) productMap.set(String(p.id), p);
    }
  }
  if (fs.existsSync(SITEMAP_IDS_PATH)) {
    const dbData = JSON.parse(fs.readFileSync(SITEMAP_IDS_PATH, "utf-8"));
    for (const p of dbData) {
      if (p && p.id) {
        const existing = productMap.get(String(p.id));
        productMap.set(String(p.id), existing ? { ...existing, ...p } : p);
      }
    }
  }
  products = Array.from(productMap.values());
  console.log(`Loaded ${products.length} total canonical products for sitemap & Merchant Center generation`);
} catch (err) {
  console.error("Failed to read catalog products:", err);
}

const SHOP_CATEGORY_SLUG_ALIASES = {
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

const BRAND_CATEGORY_SLUG_ALIASES = {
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

const categories = new Set();
const brands = new Set();
const brandCategoryPairs = new Map();

products.forEach((p) => {
  const rawBrand = resolveBrand(p.brand, p.name);
  const brandSlug = rawBrand
    ? rawBrand
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
    : "";

  if (p.category) {
    const rawCatSlug = p.category
      .toLowerCase()
      .replace(/\s+&\s+/g, "-and-")
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (rawCatSlug && rawCatSlug !== "search-catalog") {
      const canonicalShopCat = SHOP_CATEGORY_SLUG_ALIASES[rawCatSlug] || rawCatSlug;
      categories.add(canonicalShopCat);

      if (brandSlug) {
        brands.add(brandSlug);
        const canonicalBrandCat = BRAND_CATEGORY_SLUG_ALIASES[rawCatSlug] || rawCatSlug;
        const pairKey = `${brandSlug}:::${canonicalBrandCat}`;
        if (brandCategoryPairs.has(pairKey)) {
          brandCategoryPairs.get(pairKey).count += 1;
        } else {
          brandCategoryPairs.set(pairKey, { brandSlug, catSlug: canonicalBrandCat, count: 1 });
        }
      }
    } else if (brandSlug) {
      brands.add(brandSlug);
    }
  } else if (brandSlug) {
    brands.add(brandSlug);
  }
});

categories.add("all"); // Master catalog category
// Canonical parent category hubs + all 17 Phase 5 SEO Category Landing Pages (NO 301 alias slugs!)
[
  "pool-spa",
  "maintenance-cleaning",
  "commercial-pool-pumps",
  "variable-speed-pool-pumps",
  "pool-pump-motors",
  "pool-heaters",
  "gas-pool-heaters",
  "pool-heat-pumps",
  "commercial-pool-filters",
  "cartridge-pool-filters",
  "de-pool-filters",
  "pool-lights",
  "led-pool-lights",
  "pool-automation-systems",
  "salt-chlorine-generators",
  "robotic-pool-cleaners",
  "pool-chemicals",
  "pool-plumbing-and-parts",
  "pool-safety-equipment",
].forEach((s) => categories.add(s));

const catBrandXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Top Category Hubs -->
${Array.from(categories)
  .map(
    (cat) => `  <url>
    <loc>${BASE_URL}/shop/${encodeURIComponent(cat)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`,
  )
  .join("\n")}

  <!-- Top Brand Hubs -->
${Array.from(brands)
  .map(
    (brand) => `  <url>
    <loc>${BASE_URL}/brands/${encodeURIComponent(brand)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
  )
  .join("\n")}

  <!-- Long-Tail Brand + Category Landing Hubs (SEO Silo) -->
${Array.from(brandCategoryPairs.values())
  .map(
    (pair) => `  <url>
    <loc>${BASE_URL}/brands/${encodeURIComponent(pair.brandSlug)}/${encodeURIComponent(pair.catSlug)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-categories.xml"), catBrandXml);
console.log(`Saved sitemap-categories.xml (${categories.size} categories, ${brands.size} brands, ${brandCategoryPairs.size} brand-category hubs)`);

// 3. Generate products sitemap with Google Image extension (JPG-compatible & tiered priority)
const productsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${products
  .map((p) => {
    const brandName = resolveBrand(p.brand, p.name);
    const displayName = cleanProductName(p.name, brandName);
    const priority = getProductSitemapPriority(p);
    let imageXml = "";
    if (
      p.img &&
      typeof p.img === "string" &&
      !p.img.toLowerCase().includes("commingsoon") &&
      !p.img.toLowerCase().includes("comingsoon")
    ) {
      const imgUrl = toGoogleCompatibleImageUrl(p.img, p.id);
      if (imgUrl) {
        imageXml = `
    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(displayName || "Pool Equipment")}</image:title>
    </image:image>`;
      }
    }
    return `  <url>
    <loc>${BASE_URL}/products/${escapeXml(p.id)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>${imageXml}
  </url>`;
  })
  .join("\n")}
</urlset>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-products.xml"), productsXml);
console.log(`Saved sitemap-products.xml (${products.length} products)`);

// 4. Generate blog, buying guides, and comparison articles
const blogSlugs = extractSlugsFromTs(path.join(process.cwd(), "src/lib/blog-content.ts"));
const guideSlugs = extractSlugsFromTs(path.join(process.cwd(), "src/lib/guides-content.ts"));
const comparisonSlugs = extractSlugsFromTs(path.join(process.cwd(), "src/lib/comparisons-content.ts"));

console.log(`Found ${blogSlugs.length} blog articles, ${guideSlugs.length} guides, ${comparisonSlugs.length} comparisons`);

const articlesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Hub Landing Pages -->
  <url>
    <loc>${BASE_URL}/blog</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${BASE_URL}/guides</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${BASE_URL}/comparisons</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>

  <!-- In-Depth Blog Articles & Reports -->
${blogSlugs
  .map(
    (slug) => `  <url>
    <loc>${BASE_URL}/blog/${slug}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
  )
  .join("\n")}

  <!-- Buying Guides -->
${guideSlugs
  .map(
    (slug) => `  <url>
    <loc>${BASE_URL}/guides/${slug}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`,
  )
  .join("\n")}

  <!-- Head-to-Head Comparisons -->
${comparisonSlugs
  .map(
    (slug) => `  <url>
    <loc>${BASE_URL}/comparisons/${slug}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-blog.xml"), articlesXml);
console.log(`Saved sitemap-blog.xml (${blogSlugs.length + guideSlugs.length + comparisonSlugs.length + 3} URLs)`);

// 5. Generate Master Sitemap Index
const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/sitemap-pages.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-categories.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-products.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-blog.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
</sitemapindex>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapIndex);
console.log("Master sitemap index generated successfully!");

// 6. Generate Google Merchant Center RSS 2.0 XML Product Feed (Live Checkout Sale Price + JPEG Images)
const merchantEligibleProducts = products.filter((p) => {
  const priceNum = getEffectivePrice(p);
  const hasValidImage =
    p.img &&
    typeof p.img === "string" &&
    !p.img.toLowerCase().includes("commingsoon") &&
    !p.img.toLowerCase().includes("comingsoon");
  return p.id && p.name && priceNum > 0 && hasValidImage;
});

const merchantXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Pool Supply Wholesalers Product Feed</title>
    <link>${BASE_URL}</link>
    <description>Commercial and residential pool equipment, pumps, heaters, filters, automation, and genuine OEM replacement parts from Pool Supply Wholesalers.</description>
${merchantEligibleProducts
  .map((p) => {
    const imgUrl = toGoogleCompatibleImageUrl(p.img, p.id);
    const brandName = resolveBrand(p.brand, p.name);
    const displayName = cleanProductName(p.name, brandName);
    const mpn = p.partNumber || p.sku || p.id;
    const effectivePrice = getEffectivePrice(p);
    const rawDesc =
      scrubDistributorText(p.description) ||
      `${displayName} (${brandName} ${mpn}) — Genuine OEM ${p.category || "Pool Equipment"} available with free US shipping from Pool Supply Wholesalers.`;
    const cleanDesc = String(rawDesc).replace(/\s+/g, " ").trim().slice(0, 4900);
    const availability = Number(p.stock || 0) > 0 ? "in_stock" : "out_of_stock";
    const gtinDigits = p.gtin ? String(p.gtin).replace(/\D/g, "") : "";
    const hasValidGtin = [8, 12, 13, 14].includes(gtinDigits.length);
    const gtinTag = hasValidGtin
      ? `      <g:gtin>${escapeXml(gtinDigits)}</g:gtin>\n      <g:identifier_exists>yes</g:identifier_exists>`
      : `      <g:identifier_exists>no</g:identifier_exists>`;
    const isStoreFallbackBrand = /^pool supply wholesalers$/i.test(brandName);
    const titleNeedsBrand =
      !isStoreFallbackBrand && !displayName.toLowerCase().includes(brandName.toLowerCase());
    const titleNeedsMpn = mpn && !displayName.toLowerCase().includes(String(mpn).toLowerCase());
    const feedTitle = [
      titleNeedsBrand ? brandName : "",
      displayName.replace(/\bNew\s+Style\b/gi, "Updated Style"),
      titleNeedsMpn ? mpn : "",
    ]
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 150);
    const cleanProductType =
      !p.category || /^search\s+catalog$/i.test(p.category.trim())
        ? "Pool & Spa Equipment"
        : p.category;
    return `    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <g:title>${escapeXml(feedTitle)}</g:title>
      <g:description>${escapeXml(cleanDesc)}</g:description>
      <g:link>${BASE_URL}/products/${escapeXml(p.id)}</g:link>
      <g:image_link>${escapeXml(imgUrl)}</g:image_link>
      <g:brand>${escapeXml(brandName)}</g:brand>
      <g:mpn>${escapeXml(mpn)}</g:mpn>
${gtinTag}
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${effectivePrice.toFixed(2)} USD</g:price>
      <g:google_product_category>${escapeXml(getGoogleProductCategory(cleanProductType))}</g:google_product_category>
      <g:product_type>${escapeXml(cleanProductType)}</g:product_type>
      <g:shipping>
        <g:country>US</g:country>
        <g:service>Standard Ground / LTL Freight</g:service>
        <g:price>0.00 USD</g:price>
      </g:shipping>
    </item>`;
  })
  .join("\n")}
  </channel>
</rss>`;

fs.writeFileSync(path.join(PUBLIC_DIR, "merchant-center-feed.xml"), merchantXml);
console.log(
  `Saved merchant-center-feed.xml (${merchantEligibleProducts.length} eligible products out of ${products.length}; ${products.length - merchantEligibleProducts.length} excluded due to placeholder image or $0 price)`,
);
