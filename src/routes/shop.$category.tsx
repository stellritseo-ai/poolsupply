import {
  createFileRoute,
  Link,
  useParams,
  useNavigate,
  redirect,
  notFound,
} from "@tanstack/react-router";
import { CATEGORY_LANDINGS, LANDING_SLUGS, getCategoryLanding } from "@/lib/category-landing-content";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getShopProductsPagedDb, getShopCategoryBrandsDb } from "@/lib/api/products.functions";
import { Product } from "@/lib/products";
import { useCart } from "@/components/site/cart-context";
import {
  Star,
  ShoppingBag,
  Eye,
  Filter,
  ArrowUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  SlidersHorizontal,
  Check,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";

// Alias slugs → single canonical slug (prevents duplicate-content category pages while preserving Phase 5 landing pages)
const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  // Legacy / generic slugs → the dedicated Phase 5 landing page that lists the same products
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
};

export const Route = createFileRoute("/shop/$category")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; page?: number; p?: number } => {
    const q = typeof search.q === "string" ? search.q.trim() : "";
    const rawPage = Number(search.page);
    const rawP = Number(search.p);
    const out: { q?: string; page?: number; p?: number } = {};
    if (q) out.q = q;
    if (Number.isInteger(rawPage) && rawPage > 1) out.page = rawPage;
    if (Number.isInteger(rawP) && rawP >= 1) out.p = rawP;
    return out;
  },
  beforeLoad: ({ params, search }) => {
    const slug = (params.category || "").toLowerCase();
    const canonical = CATEGORY_SLUG_ALIASES[slug];
    // Normalize ?p= query parameter into canonical ?page= parameter (Phase 1 Requirement #6 & #10)
    if (search.p !== undefined) {
      const normalizedPage = search.p > 1 ? search.p : undefined;
      throw redirect({
        to: "/shop/$category",
        params: { category: canonical || slug },
        search: {
          ...(search.q ? { q: search.q } : {}),
          ...(normalizedPage ? { page: normalizedPage } : {}),
        },
        statusCode: 301,
      });
    }
    if (canonical || slug !== params.category) {
      throw redirect({
        to: "/shop/$category",
        params: { category: canonical || slug },
        search: {
          ...(search.q ? { q: search.q } : {}),
          ...(search.page && search.page > 1 ? { page: search.page } : {}),
        },
        statusCode: 301,
      });
    }
  },
  loaderDeps: ({ search: { q, page } }) => ({
    q: q as string | undefined,
    page: page as number | undefined,
  }),
  loader: async ({ params, deps }) => {
    const activePage = deps.page && deps.page > 1 ? deps.page : 1;
    let initialResult: { products: Product[]; total: number; pages: number } | null = null;
    let fetchFailed = false;
    try {
      const res = await getShopProductsPagedDb({
        data: {
          category: params.category || "all",
          page: activePage,
          limit: PAGE_SIZE,
          search: deps.q || undefined,
          sort: "rating-desc",
        },
      });
      if (res.success) {
        initialResult = {
          products: (res.products || []) as Product[],
          total: res.total || 0,
          pages: res.pages || 1,
        };
      } else {
        fetchFailed = true;
      }
    } catch {
      fetchFailed = true;
    }
    const initialProducts = initialResult?.products || [];

    // Unknown slug with no products → real 404 (avoids infinite indexable soft-404 pages)
    if (!fetchFailed && !deps.q && initialProducts.length === 0 && !isKnownCategory(params.category)) {
      throw notFound();
    }

    return { initialProducts, initialResult, searchQ: deps.q, initialPage: activePage };
  },
  head: (ctx) => {
    const params = ctx?.params;
    const loaderData = ctx?.loaderData;
    if (!params?.category) return { meta: [], links: [], scripts: [] };
    const name = getCategoryName(params.category);
    const categoryContent = getCategoryContent(params.category);
    const activePage = loaderData?.initialPage && loaderData.initialPage > 1 ? loaderData.initialPage : 1;
    const pageSuffix = activePage > 1 ? ` (Page ${activePage})` : "";
    const isAll = params.category === "all";
    const subject = isAll ? "Wholesale Pool Supplies & Equipment Catalog" : name;
    const title = categoryContent?.seoTitle
      ? `${categoryContent.seoTitle}${pageSuffix}`
      : `${subject}${pageSuffix} | Wholesale Pool Equipment | Pool Supply Wholesalers`;
    const description =
      categoryContent?.metaDescription ||
      `Shop ${subject.toLowerCase()} at wholesale pricing with free nationwide shipping from Pool Supply Wholesalers. Browse Pentair, Hayward, Jandy, Raypak, and Waterway equipment.`;
    const baseCategoryUrl = `https://poolsupplywholesalers.com/shop/${params.category}`;
    const categoryUrl = activePage > 1 ? `${baseCategoryUrl}?page=${activePage}` : baseCategoryUrl;
    const schemaProducts = (loaderData?.initialProducts || []).slice(0, 12);

    const breadcrumbLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://poolsupplywholesalers.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Shop",
          item: "https://poolsupplywholesalers.com/shop/all",
        },
        { "@type": "ListItem", position: 3, name: name, item: categoryUrl },
      ],
    };

    // Build ItemList and CollectionPage schema for AI Search & Google Shopping USA
    const itemListLd = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Top ${name} USA`,
      description: `Browse our top selling ${name} with fast nationwide USA shipping.`,
      url: categoryUrl,
      numberOfItems: schemaProducts.length,
      itemListElement: schemaProducts.map((prod: any, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: prod.name,
          url: `https://poolsupplywholesalers.com/products/${prod.id}`,
          image: prod.img,
          brand: { "@type": "Brand", name: prod.brand },
          offers: {
            "@type": "Offer",
            price: prod.price,
            priceCurrency: "USD",
            validFrom: "2024-01-01",
            priceValidUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
              .toISOString()
              .split("T")[0],
            availability: prod.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            areaServed: {
              "@type": "Country",
              name: "US",
            },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: {
                "@type": "MonetaryAmount",
                value: "0",
                currency: "USD",
              },
              shippingDestination: {
                "@type": "DefinedRegion",
                addressCountry: "US",
              },
            },
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "US",
              returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
              merchantReturnDays: 30,
              returnMethod: "https://schema.org/ReturnByMail",
              returnFees: "https://schema.org/FreeReturn",
            },
          }
        }
      }))
    };

    const collectionPageLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: title,
      description: description,
      url: categoryUrl,
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".category-intro", ".faq-answer"],
      },
      mainEntity: itemListLd,
    };

    const scripts: Array<{ type: string; children: string }> = [
      { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
      { type: "application/ld+json", children: JSON.stringify(collectionPageLd) },
    ];

    if (categoryContent?.faqs && categoryContent.faqs.length > 0) {
      const faqLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: categoryContent.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      };
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify(faqLd),
      });
    }

    // If there is a search parameter, we noindex to avoid infinite crawl spaces
    const isSearchActive = !!(loaderData?.searchQ);

    return {
      meta: [
        { title },
        { name: "description", content: description },
        {
          name: "keywords",
          content: `wholesale ${name} USA, buy ${name} wholesale USA, ${name} wholesale supplier USA, commercial ${name} United States, wholesale pool equipment USA, discount ${name} online, trade price ${name}, pentair ${name}, hayward ${name}, nationwide pool supply shipping`,
        },
        {
          name: "robots",
          content: isSearchActive
            ? "noindex, follow"
            : "index, follow, max-image-preview:large, max-snippet:-1",
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: categoryUrl },
        { property: "og:type", content: "website" },
        { property: "og:image", content: "https://poolsupplywholesalers.com/about-hero.png" },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: `${name} — Pool Supply Wholesalers` },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@poolsupplywholesalers" },
        { name: "twitter:creator", content: "@poolsupplywholesalers" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: "https://poolsupplywholesalers.com/about-hero.png" },
      ],
      links: (() => {
        const totalPages = loaderData?.initialResult?.pages || 1;
        const links: Array<{ rel: string; href: string }> = [
          { rel: "canonical", href: categoryUrl },
        ];
        if (activePage > 1) {
          links.push({
            rel: "prev",
            href: activePage - 1 > 1 ? `${baseCategoryUrl}?page=${activePage - 1}` : baseCategoryUrl,
          });
        }
        if (activePage < totalPages) {
          links.push({ rel: "next", href: `${baseCategoryUrl}?page=${activePage + 1}` });
        }
        return links;
      })(),
      scripts,
    };
  },
  component: CategoryPage,
});

const KNOWN_CATEGORY_SLUGS = new Set([
  "all", "pool-spa", "parts-hardware", "chemicals", "maintenance-cleaning",
  "safety-accessibility", "pumps", "lights", "cleaners", "heaters", "filters",
  "electric-heat-pumps", "automation", "blowers", "chlorine-feeders", "salt-systems",
  "skid-systems", "bulk", "motors", "plumbing", "pool-kits", "algaecides", "balancers",
  "cal-hypo", "dichlor", "deck-products", "maintenance", "plaster", "ladders-and-rails",
]);

function isKnownCategory(slug: string): boolean {
  const s = (slug || "").toLowerCase();
  return KNOWN_CATEGORY_SLUGS.has(s) || LANDING_SLUGS.includes(s);
}

function getCategoryName(slug: string): string {
  const landing = getCategoryLanding(slug);
  if (landing) return landing.name;
  switch (slug.toLowerCase()) {
    case "all":
      return "All Products";
    case "pool-and-spa":
    case "pool-spa":
      return "Pool & Spa";
    case "parts-and-hardware":
    case "parts-hardware":
      return "Parts & Hardware";
    case "chemicals":
      return "Chemicals";
    case "maintenance-and-cleaning":
    case "maintenance-cleaning":
      return "Maintenance & Cleaning";
    case "safety-and-accessibility":
    case "safety-accessibility":
      return "Safety & Accessibility";
    case "pool-pumps":
    case "pumps":
      return "Pool Pumps";
    case "pool-lights":
    case "lights":
      return "Pool Lights";
    case "pool-cleaners":
    case "cleaners":
      return "Pool Cleaners";
    case "pool-heaters":
    case "heaters":
      return "Pool Heaters";
    case "pool-filters":
    case "filters":
      return "Pool Filters";
    case "electric-heat-pumps":
      return "Electric Heat Pumps";
    case "automation-systems":
    case "automation":
      return "Automation Systems";
    case "blowers":
      return "Blowers";
    case "chlorine-feeders":
      return "Chlorine Feeders";
    case "salt-systems":
      return "Salt Systems";
    case "skid-systems":
      return "Skid Systems";
    case "bulk":
      return "Bulk";
    case "motors":
      return "Motors";
    case "plumbing":
      return "Plumbing";
    case "pool-kits":
      return "Pool Kits";
    case "algaecides":
      return "Algaecides";
    case "balancers":
      return "Balancers";
    case "cal-hypo":
      return "Cal-Hypo";
    case "dichlor":
      return "Dichlor";
    case "deck-products":
      return "Deck Products";
    case "maintenance":
      return "Maintenance";
    case "plaster":
      return "Plaster";
    case "ladders-and-rails":
      return "Ladders & Rails";
    default:
      return slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
}

export interface FacetOption {
  label: string;
  value: string;
}

export interface FacetGroup {
  name: string;
  options: FacetOption[];
}

export function getCategoryFacetGroups(categorySlug: string): FacetGroup[] {
  const slug = (categorySlug || "").toLowerCase();
  const landing = getCategoryLanding(slug);
  if (landing) return landing.facets;
  if (slug === "pumps" || slug === "pool-pumps") {
    return [
      {
        name: "Horsepower (HP)",
        options: [
          { label: "1.5 HP", value: "1.5 HP" },
          { label: "2.0 HP", value: "2.0 HP" },
          { label: "2.7 HP", value: "2.7 HP" },
          { label: "3.0 HP", value: "3.0 HP" },
        ],
      },
      {
        name: "Speed Type",
        options: [
          { label: "Variable Speed", value: "Variable Speed" },
          { label: "Single Speed", value: "Single Speed" },
        ],
      },
      {
        name: "Voltage",
        options: [
          { label: "115V / 230V Dual", value: "115" },
          { label: "230V Dedicated", value: "230" },
        ],
      },
      {
        name: "Pipe Size",
        options: [
          { label: '2" Ports', value: '2"' },
          { label: '2.5" Ports', value: '2.5"' },
        ],
      },
    ];
  }
  if (slug === "heaters" || slug === "pool-heaters" || slug === "electric-heat-pumps") {
    return [
      {
        name: "Fuel Type",
        options: [
          { label: "Natural Gas", value: "Natural Gas" },
          { label: "Propane (LP)", value: "Propane" },
          { label: "Heat Pump (Electric)", value: "Heat Pump" },
        ],
      },
      {
        name: "Heating Capacity",
        options: [
          { label: "400,000 BTU (400K)", value: "400" },
          { label: "250,000 BTU (250K)", value: "250" },
          { label: "150,000 BTU (150K)", value: "150" },
        ],
      },
      {
        name: "Emissions",
        options: [
          { label: "Low NOx", value: "Low NOx" },
        ],
      },
    ];
  }
  if (slug === "filters" || slug === "pool-filters") {
    return [
      {
        name: "Filter Media",
        options: [
          { label: "Cartridge Filter", value: "Cartridge" },
          { label: "Sand Filter", value: "Sand" },
          { label: "D.E. Filter", value: "D.E." },
        ],
      },
      {
        name: "Filtration Area",
        options: [
          { label: "100 - 200 Sq Ft", value: "100" },
          { label: "300 - 450 Sq Ft", value: "400" },
          { label: "500+ Sq Ft", value: "500" },
        ],
      },
    ];
  }
  if (slug === "cleaners" || slug === "pool-cleaners") {
    return [
      {
        name: "Cleaner Type",
        options: [
          { label: "Robotic Cleaner", value: "Robotic" },
          { label: "Pressure Side", value: "Pressure" },
          { label: "Suction Side", value: "Suction" },
        ],
      },
    ];
  }
  if (slug === "automation" || slug === "automation-systems") {
    return [
      {
        name: "System Platform",
        options: [
          { label: "Pentair IntelliCenter", value: "IntelliCenter" },
          { label: "Hayward OmniLogic", value: "OmniLogic" },
          { label: "Jandy AquaLink", value: "AquaLink" },
        ],
      },
      {
        name: "Connectivity",
        options: [
          { label: "Built-in Wi-Fi", value: "Wi-Fi" },
        ],
      },
    ];
  }
  return [
    {
      name: "Equipment Specifications",
      options: [
        { label: "Variable Speed", value: "Variable Speed" },
        { label: "1.5 HP", value: "1.5 HP" },
        { label: "3.0 HP", value: "3.0 HP" },
        { label: "Natural Gas", value: "Natural Gas" },
        { label: "Cartridge Filter", value: "Cartridge" },
        { label: "Robotic Cleaner", value: "Robotic" },
      ],
    },
  ];
}

type CategoryContent = {
  heading: string;
  intro: string;
  subcategories?: string[];
  faqs?: Array<{ q: string; a: string }>;
  seoTitle?: string;
  metaDescription?: string;
  buyingAdvice?: Array<{ title: string; body: string }>;
  related?: string[];
};

function getCategoryContent(slug: string): CategoryContent | null {
  const landing = getCategoryLanding(slug);
  if (landing) {
    return {
      heading: landing.h1,
      intro: landing.intro,
      subcategories: landing.subcategories,
      faqs: landing.faqs,
      seoTitle: landing.seoTitle,
      metaDescription: landing.metaDescription,
      buyingAdvice: landing.buyingAdvice,
      related: landing.related,
    };
  }
  const content = {
    "pool-pumps": {
      heading: "Wholesale Pool Pumps & Motors",
      intro:
        "Keep your commercial or residential pool operating at peak efficiency with our complete selection of pool pumps. We stock everything from energy-efficient variable speed pumps to heavy-duty commercial single speed models. Whether you need a direct replacement for an existing setup or are upgrading to comply with new energy regulations, our inventory from top brands like Pentair, Hayward, and Jandy ensures reliable water circulation.",
      subcategories: [
        "Variable Speed Pumps",
        "Single Speed Pumps",
        "Commercial Pumps",
        "Replacement Motors",
      ],
      faqs: [
        {
          q: "Do I need a variable speed pool pump?",
          a: "Yes, in most cases. Department of Energy (DOE) regulations mandate that most new pool pumps must be variable speed to meet minimum efficiency standards. They also save up to 80% on energy costs compared to single speed models.",
        },
        {
          q: "How do I size a pool pump?",
          a: "Sizing depends on your pool's volume and the required turnover rate. Generally, you want a pump that can circulate all the water in your pool in 6-8 hours. A pump that is too large will waste energy and potentially damage your filter.",
        },
      ],
    },
    "pool-heaters": {
      heading: "Pool Heaters & Heat Pumps at Trade Prices",
      intro:
        "Extend your swimming season with high-performance pool heating solutions. Our selection includes gas heaters (natural gas and propane), energy-efficient electric heat pumps, and replacement heating elements. Sourced from industry leaders like Raypak, Pentair MasterTemp, and Jandy JXi, these heaters offer rapid heat-up times and superior energy efficiency for both residential and commercial applications.",
      subcategories: [
        "Natural Gas Heaters",
        "Propane Heaters",
        "Electric Heat Pumps",
        "Heater Parts",
      ],
      faqs: [
        {
          q: "What size heater do I need for my pool?",
          a: "Heater size is measured in BTUs. As a general rule, you need 100,000 BTUs per 10,000 gallons of pool water, but this varies based on your climate, whether you use a pool cover, and how quickly you want the water to heat.",
        },
        {
          q: "Gas heater vs. Heat pump: Which is better?",
          a: "Gas heaters heat water quickly and work regardless of air temperature, making them ideal for quick heating and colder climates. Heat pumps are more energy-efficient and cost less to operate, but they rely on ambient heat and work best when air temperatures are above 50°F.",
        },
      ],
    },
    "pool-filters": {
      heading: "Commercial & Residential Pool Filters",
      intro:
        "Maintain crystal clear water with our professional-grade pool filtration systems. We offer a full range of cartridge filters, sand filters, and D.E. (Diatomaceous Earth) filters for any pool size. Choose from trusted models like the Pentair Clean & Clear, Hayward SwimClear, and Jandy DEV series for superior particulate removal and extended cleaning cycles.",
      subcategories: ["Cartridge Filters", "Sand Filters", "D.E. Filters", "Filter Elements"],
      faqs: [
        {
          q: "Which type of pool filter is best?",
          a: "D.E. filters offer the finest filtration (down to 2-5 microns) but require the most maintenance. Cartridge filters provide excellent filtration (10-20 microns) and are easy to maintain by hosing off. Sand filters are the easiest to maintain (just backwash) but offer the least fine filtration (20-40 microns).",
        },
        {
          q: "How often should I clean my pool filter?",
          a: "Clean your filter when the pressure gauge reads 8-10 PSI above the clean starting pressure. For cartridge filters, this is typically every 3-6 months; for sand and D.E. filters, backwashing is usually required every 1-3 months depending on usage.",
        },
      ],
    },
    "automation-systems": {
      heading: "Smart Pool Automation Systems",
      intro:
        "Take complete control of your pool and spa equipment from anywhere with advanced automation systems. Our smart controllers allow you to manage pumps, heaters, lighting, and water features from your smartphone. Upgrade to Pentair IntelliCenter, Hayward OmniLogic, or Jandy AquaLink systems for the ultimate in convenience, energy savings, and modern pool management.",
      subcategories: ["Smart Controllers", "Valve Actuators", "Wireless Remotes", "Control Boards"],
      faqs: [
        {
          q: "Can I upgrade my existing pool to an automation system?",
          a: "Yes. Most existing pools can be retrofitted with an automation system. The main requirement is ensuring your new controller is compatible with your existing variable speed pump and heater.",
        },
        {
          q: "Do pool automation systems save money?",
          a: "Absolutely. Automation allows you to run equipment only when needed, optimize pump speeds for different tasks, and prevent heaters from running unnecessarily, significantly reducing energy consumption.",
        },
      ],
    },
    "salt-systems": {
      heading: "Salt Chlorine Generators & Cells",
      intro:
        "Enjoy softer, clearer water without the harsh smell of traditional liquid chlorine. Our wholesale salt chlorine generators automatically convert dissolved salt into pure chlorine, maintaining perfect sanitization levels. We carry complete systems and replacement salt cells for popular brands like Pentair IntelliChlor, Hayward AquaRite, and AutoPilot.",
      subcategories: [
        "Complete Salt Systems",
        "Replacement Salt Cells",
        "Flow Switches",
        "Control Modules",
      ],
      faqs: [
        {
          q: "How long does a salt cell last?",
          a: "A typical salt cell lasts 3-7 years (or roughly 10,000 hours of operation) depending on usage, water chemistry balance, and how often it is cleaned.",
        },
        {
          q: "Do salt pools still use chlorine?",
          a: "Yes. A salt system is actually a small chlorine factory on your equipment pad. It uses electrolysis to separate the chlorine from the salt molecule (NaCl), providing a steady stream of pure chlorine to the pool.",
        },
      ],
    },
    "pool-cleaners": {
      heading: "Robotic, Suction & Pressure Pool Cleaners",
      intro:
        "Keep your pool floor and walls spotless with our range of automatic pool cleaners. We stock advanced robotic cleaners that operate independently of your pool system, powerful pressure-side cleaners for heavy debris, and reliable suction-side cleaners. Featuring industry favorites like Dolphin, Polaris, and Pentair Kreepy Krauly.",
      subcategories: [
        "Robotic Cleaners",
        "Pressure-Side Cleaners",
        "Suction-Side Cleaners",
        "Cleaner Parts",
      ],
      faqs: [
        {
          q: "Are robotic pool cleaners worth it?",
          a: "Yes. Robotic cleaners are the most energy-efficient option as they don't rely on your pool pump. They also have their own filtration system, which reduces the load on your main pool filter.",
        },
        {
          q: "What's the difference between suction and pressure cleaners?",
          a: "Suction cleaners connect to your skimmer or dedicated suction line and use the pump's suction to move and vacuum debris into your pool filter. Pressure cleaners connect to the return line (often requiring a booster pump) and use water pressure to push debris into an attached bag, saving your main filter from filling up.",
        },
      ],
    },
    "pool-lights": {
      heading: "Commercial & Residential Pool Lighting Systems",
      intro:
        "Illuminate your pool and spa with ultra-bright, energy-efficient LED and color-changing pool lights. From commercial-grade stainless steel fixtures to low-voltage 12V LED retrofits, we carry full light assemblies, replacement bulbs, and niche adapters from Pentair IntelliBrite, Hayward ColorLogic, and Jandy WaterColors.",
      subcategories: [
        "Color-Changing LED Lights",
        "White LED Lights",
        "12V Low Voltage Lights",
        "120V High Voltage Lights",
        "Replacement LED Engines & Niches",
      ],
      faqs: [
        {
          q: "Should I choose 12V or 120V pool lighting?",
          a: "12V low-voltage lighting is strongly recommended for safety and is required by electrical code in many jurisdictions for new pool builds and major remodels. 12V fixtures require a step-down transformer installed at your equipment pad, eliminating hazardous high voltage near the water.",
        },
        {
          q: "Can I replace my old halogen pool light with an LED light?",
          a: "Yes. Modern LED pool lights like Pentair IntelliBrite and Hayward ColorLogic are engineered to fit directly into existing standard wet niches, allowing you to drop power consumption from 300W-500W down to under 50W without draining the pool.",
        },
      ],
    },
    "electric-heat-pumps": {
      heading: "High-Efficiency Electric Pool Heat Pumps",
      intro:
        "Cut pool heating costs by up to 70% with high-COP electric swimming pool heat pumps. Designed for long swimming seasons and steady temperature maintenance, heat pumps extract ambient heat from the air and transfer it into your pool water with whisper-quiet, emissions-free operation.",
      subcategories: [
        "Heat-Only Electric Heat Pumps",
        "Heat & Cool Dual Mode Units",
        "Commercial Titanium Heat Pumps",
        "Digital Defrost Heat Pumps",
      ],
      faqs: [
        {
          q: "How does a pool heat pump compare to a gas pool heater?",
          a: "While gas heaters heat water rapidly regardless of outside weather, electric heat pumps operate at 400% to 600% thermal efficiency (COP of 4.0-6.0) and cost a fraction as much to run over a full season. Heat pumps perform best when ambient outdoor temperatures are above 50°F.",
        },
        {
          q: "What electrical service is needed for a pool heat pump?",
          a: "Most residential pool heat pumps (110k-140k BTU) require a dedicated 230V single-phase circuit with a 40-amp to 50-amp breaker. Commercial units may require 3-phase power.",
        },
      ],
    },
    "motors": {
      heading: "Replacement Pool Pump Motors & End Frames",
      intro:
        "Restore full water circulation without replacing your entire pump housing. We stock genuine Century (A.O. Smith), US Motors, and Nidec replacement pool pump motors across square flange (56J) and C-face round flange (56C) configurations, including DOE-compliant variable speed drop-in replacements.",
      subcategories: [
        "Square Flange Motors (56J)",
        "C-Face Round Flange Motors (56C)",
        "Variable Speed Replacement Motors",
        "Motor Capacitors & Shaft Seals",
      ],
      faqs: [
        {
          q: "How do I know whether my pump uses a square flange or C-face motor?",
          a: "Check the mounting face where the motor bolts to the pump housing. Square flange motors (such as on Pentair WhisperFlo and Hayward Super II) have 4 bolt holes in a rectangular/square pattern. C-face motors (such as on Hayward Super Pump) have a circular flange with 4 threaded mounting holes.",
        },
        {
          q: "Should I replace the shaft seal when installing a new motor?",
          a: "Yes, always. Reusing an old mechanical shaft seal is the leading cause of premature motor failure. A fresh heavy-duty carbon-ceramic shaft seal kit prevents pool water from leaking into the motor front bearing.",
        },
      ],
    },
    "parts-and-hardware": {
      heading: "Commercial Pool Plumbing, Valves & Hardware",
      intro:
        "Build, plumb, and maintain high-reliability commercial circulation systems. We distribute Schedule 40 and heavy-duty Schedule 80 PVC fittings, Jandy NeverLube diverter valves, check valves, unions, pressure gauges, and replacement O-rings at wholesale contractor pricing.",
      subcategories: [
        "2-Way & 3-Way Diverter Valves",
        "Spring Check Valves",
        "High-Temp Unions & Flanges",
        "O-Rings, Gaskets & Rebuild Kits",
      ],
      faqs: [
        {
          q: "Why should I use high-temp CPVC unions on pump suction and discharge?",
          a: "Standard white PVC unions can soften and warp under the heat generated if a pump temporarily runs dry or loses prime. High-temperature CPVC unions withstand up to 140°F+ without deforming, preventing air leaks and catastrophic equipment leaks.",
        },
        {
          q: "Do Jandy NeverLube valves really never require grease?",
          a: "Yes. NeverLube diverter valves use self-lubricating CPVC internal seals that never require silicone grease or maintenance, resisting chemical breakdown and high chlorine concentrations for decades.",
        },
      ],
    },
    "chemicals": {
      heading: "Commercial Pool Chemicals & Water Sanitizers",
      intro:
        "Maintain balanced, crystal-clear water with professional chemical solutions. We stock commercial-grade trichlor tablets, shock oxidizers, cyanuric acid stabilizers, pH adjusters, algaecides, and clarifying enzymes in bulk quantities for service professionals and commercial facilities.",
      subcategories: [
        "Chlorine Tablets & Shock",
        "pH Increasers & Reducers",
        "Algaecides & Clarifiers",
        "Cyanuric Acid Stabilizers",
        "Calcium Hardness Increasers",
      ],
      faqs: [
        {
          q: "What is the ideal chemical balance for a commercial swimming pool?",
          a: "Commercial pools should maintain Free Chlorine at 2.0-4.0 ppm, pH between 7.4 and 7.6, Total Alkalinity between 80 and 120 ppm, Calcium Hardness between 200 and 400 ppm, and Cyanuric Acid between 30 and 50 ppm (or 0 for indoor pools).",
        },
        {
          q: "How does cyanuric acid (CYA) protect pool chlorine?",
          a: "CYA acts as a sunshield for free chlorine molecules. Without CYA stabilizer, ultraviolet radiation from the sun degrades up to 90% of free chlorine in outdoor swimming pools within two hours.",
        },
      ],
    },
    "maintenance-and-cleaning": {
      heading: "Professional Pool Maintenance & Cleaning Equipment",
      intro:
        "Equip your service trucks or facility with professional-grade telescopic poles, commercial vacuum heads, heavy-duty skimmer nets, wire algae brushes, and digital water testing photometers engineered for daily commercial durability.",
      subcategories: [
        "Heavy-Duty Vacuum Heads & Hoses",
        "Commercial Skimmer & Leaf Rakes",
        "Algae & Stainless Steel Brushes",
        "Fiberglass Telescopic Poles",
        "Commercial Water Test Kits",
      ],
      faqs: [
        {
          q: "What is the best vacuum head for commercial vinyl or gunite pools?",
          a: "For gunite or concrete pools, heavy flexible wheeled vacuum heads weighted with lead strips provide maximum suction across uneven plaster. For vinyl liner pools, brush-lined vacuum heads prevent scratching or puncturing the liner.",
        },
      ],
    },
    "safety-and-accessibility": {
      heading: "ADA Compliant Pool Lifts & Safety Equipment",
      intro:
        "Ensure commercial facility compliance with Title III ADA regulations and local municipal pool safety codes. We distribute battery-powered ADA pool lifts, safety vacuum release systems (SVRS), life rings, safety rope lines, and VGB-compliant anti-entrapment drain covers.",
      subcategories: [
        "ADA Commercial Pool Lifts",
        "VGB Anti-Entrapment Drain Covers",
        "Safety Vacuum Release Systems (SVRS)",
        "Life Rings & Rescue Poles",
        "Safety Divider Ropes & Floats",
      ],
      faqs: [
        {
          q: "Are commercial public pools legally required to have an ADA pool lift?",
          a: "Yes. Under the Americans with Disabilities Act (ADA), public accommodations including hotels, motels, fitness clubs, and municipal aquatic centers must provide an accessible means of water entry, most commonly an ADA-compliant fixed or anchor-mounted pool lift.",
        },
      ],
    },
  };

  // Normalize slug to match keys
  let normalizedSlug = slug.toLowerCase();
  if (normalizedSlug === "pumps") normalizedSlug = "pool-pumps";
  if (normalizedSlug === "heaters") normalizedSlug = "pool-heaters";
  if (normalizedSlug === "filters") normalizedSlug = "pool-filters";
  if (normalizedSlug === "cleaners") normalizedSlug = "pool-cleaners";
  if (normalizedSlug === "lights") normalizedSlug = "pool-lights";
  if (normalizedSlug === "automation") normalizedSlug = "automation-systems";
  if (normalizedSlug === "parts-hardware") normalizedSlug = "parts-and-hardware";
  if (normalizedSlug === "maintenance-cleaning") normalizedSlug = "maintenance-and-cleaning";
  if (normalizedSlug === "safety-accessibility") normalizedSlug = "safety-and-accessibility";

  return (content[normalizedSlug as keyof typeof content] as CategoryContent) || null;
}

const PAGE_SIZE = 35;

function CategoryPage() {
  const { category } = useParams({ from: "/shop/$category" });
  const { q: urlSearch, page: urlPage } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop/$category" });
  const loaderData = Route.useLoaderData();
  const categoryName = getCategoryName(category);
  const categoryContent = getCategoryContent(category);

  // State: filters & pagination. Page is URL-driven (?page=N) so every page is a crawlable link.
  const page = urlPage && urlPage > 1 ? urlPage : 1;
  const setPage = useCallback(
    (n: number) => {
      const next = n > 1 ? n : undefined;
      if ((next ?? 1) === page) return;
      navigate({
        search: (prev: any) => ({ ...prev, page: next }),
        replace: true,
        resetScroll: false,
      });
    },
    [navigate, page],
  );
  const [searchQuery, setSearchQuery] = useState(urlSearch || "");
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch || "");
  const [sortBy, setSortBy] = useState<"rating-desc" | "price-asc" | "price-desc" | "name-asc">(
    "rating-desc",
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedFacets, setSelectedFacets] = useState<string[]>([]);
  const [brandSearch, setBrandSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Faceted groups and quick filter chips for the active category (Step 3)
  const categoryFacetGroups = useMemo(() => getCategoryFacetGroups(category), [category]);
  const quickFacets = useMemo(() => {
    const list: FacetOption[] = [];
    for (const g of categoryFacetGroups) {
      for (const opt of g.options) {
        if (!list.some((x) => x.value === opt.value)) {
          list.push(opt);
        }
      }
    }
    return list.slice(0, 10);
  }, [categoryFacetGroups]);

  const toggleFacet = (val: string) => {
    setSelectedFacets((prev) =>
      prev.includes(val) ? prev.filter((f) => f !== val) : [...prev, val],
    );
    setPage(1);
  };

  // Debounce search input (500ms)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 500);
  }, []);

  // Reset page when filters change (skip the initial mount so a deep-linked ?page=N survives)
  const filtersMountedRef = useRef(false);
  useEffect(() => {
    if (!filtersMountedRef.current) {
      filtersMountedRef.current = true;
      return;
    }
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, debouncedSearch, sortBy, selectedBrands, inStockOnly, selectedFacets]);

  // Sync URL search param (also clears search when ?q is removed)
  useEffect(() => {
    setSearchQuery(urlSearch || "");
    setDebouncedSearch(urlSearch || "");
  }, [urlSearch]);

  // Reset brand & facet selection when category route changes
  useEffect(() => {
    setSelectedBrands([]);
    setSelectedFacets([]);
    setBrandSearch("");
  }, [category]);

  // ── Category Brands Query for Sidebar ─────────────────────────────────────
  const { data: brandsData, isLoading: isLoadingBrands } = useQuery({
    queryKey: ["shop-category-brands", category],
    queryFn: async () => {
      const res = await getShopCategoryBrandsDb({
        data: {
          category: category || "all",
        },
      });
      return res?.brands || [];
    },
    staleTime: 10 * 60 * 1000,
  });

  const availableBrands = useMemo(() => {
    return brandsData || [];
  }, [brandsData]);

  const filteredBrandsList = useMemo(() => {
    if (!brandSearch.trim()) return availableBrands;
    const term = brandSearch.toLowerCase().trim();
    return availableBrands.filter((b) => b.toLowerCase().includes(term));
  }, [availableBrands, brandSearch]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
    setPage(1);
  };

  // ── Server-Side Products Query ────────────────────────────────────────────
  // The default view (page 1, default sort, no filters) matches what the loader
  // fetched, so seed it — this makes the grid render during SSR for crawlers.
  const isDefaultView =
    page === (loaderData?.initialPage || 1) &&
    sortBy === "rating-desc" &&
    selectedBrands.length === 0 &&
    selectedFacets.length === 0 &&
    !inStockOnly &&
    (debouncedSearch || "") === (loaderData?.searchQ || "");
  const seededResult =
    isDefaultView && loaderData?.initialResult
      ? { success: true, ...loaderData.initialResult }
      : undefined;

  const {
    data: result,
    isLoading,
    isFetching,
    isPlaceholderData,
  } = useQuery({
    queryKey: [
      "shop-products",
      category,
      page,
      debouncedSearch,
      sortBy,
      selectedBrands,
      inStockOnly,
      selectedFacets,
    ],
    queryFn: async () => {
      const res = await getShopProductsPagedDb({
        data: {
          page,
          limit: PAGE_SIZE,
          category: category || "all",
          search: debouncedSearch || undefined,
          sort: sortBy,
          brands: selectedBrands.length > 0 ? selectedBrands : undefined,
          inStockOnly: inStockOnly || undefined,
          facets: selectedFacets.length > 0 ? selectedFacets : undefined,
        },
      });
      return res;
    },
    initialData: seededResult as any,
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });

  const products: Product[] = result?.products || [];
  const total: number = result?.total || 0;
  const totalPages: number = result?.pages || 1;

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 140, behavior: "smooth" });
    }
  };

  const startItem = total > 0 ? (page - 1) * PAGE_SIZE + 1 : 0;
  const endItem = Math.min(page * PAGE_SIZE, total);

  // Reusable Brand Filter Component for Desktop and Mobile
  const BrandFilterSection = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          Filter by Brand
          {availableBrands.length > 0 && (
            <span className="text-xs font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
              {availableBrands.length}
            </span>
          )}
        </h3>
        {selectedBrands.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedBrands([])}
            className="text-xs font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
          >
            Clear ({selectedBrands.length})
          </button>
        )}
      </div>

      {availableBrands.length > 6 && (
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search brands..."
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            className="w-full pl-8 pr-6 h-8 text-xs border border-slate-200 bg-slate-50/70 rounded-lg focus:outline-none focus:border-cyan-500 focus:bg-white transition-all font-medium placeholder:text-slate-400"
          />
          {brandSearch && (
            <button
              onClick={() => setBrandSearch("")}
              className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {isLoadingBrands ? (
        <div className="space-y-2 py-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
          ))}
        </div>
      ) : filteredBrandsList.length > 0 ? (
        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
          {filteredBrandsList.map((brand) => {
            const isChecked = selectedBrands.includes(brand);
            return (
              <label
                key={brand}
                className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs font-medium cursor-pointer select-none transition-colors ${
                  isChecked
                    ? "bg-cyan-50 text-cyan-900 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleBrand(brand)}
                  className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 size-3.5"
                />
                <span className="truncate">{brand}</span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic py-1">
          {brandSearch ? "No matching brands" : "No brands found"}
        </p>
      )}
    </div>
  );

  // Reusable Equipment Facets Component for Desktop & Mobile Sidebar (Step 3)
  const CategoryFacetsSection = () => (
    <div className="space-y-4 pt-4 border-t border-slate-200/80">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          Equipment Specs
          {selectedFacets.length > 0 && (
            <span className="text-xs font-bold bg-cyan-100 text-cyan-800 px-1.5 py-0.5 rounded-full">
              {selectedFacets.length}
            </span>
          )}
        </h3>
        {selectedFacets.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedFacets([])}
            className="text-xs font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
          >
            Clear ({selectedFacets.length})
          </button>
        )}
      </div>

      <div className="space-y-3.5">
        {categoryFacetGroups.map((group) => (
          <div key={group.name} className="space-y-1.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {group.name}
            </h4>
            <div className="space-y-1">
              {group.options.map((opt) => {
                const isChecked = selectedFacets.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 px-2 py-1 rounded-lg text-xs font-medium cursor-pointer select-none transition-colors ${
                      isChecked
                        ? "bg-cyan-50 text-cyan-900 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleFacet(opt.value)}
                      className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 size-3.5"
                    />
                    <span className="truncate">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header alwaysDark />

      <main className="flex-1 pt-28 pb-20">
        {/* Category Hero */}
        <section className="bg-gradient-to-b from-surface to-background border-b border-border/50 py-8 md:py-10 mb-6 md:mb-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <span className="text-xs sm:text-xs uppercase tracking-[0.25em] text-[oklch(0.50_0.14_232)] font-bold">
                Wholesale Catalog
              </span>
              <h1 className="mt-1.5 text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
                {categoryContent?.heading || categoryName}
              </h1>
              <p className="category-intro mt-2 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed font-medium">
                {categoryContent?.intro ||
                  `Browse ${categoryName.toLowerCase()} from leading pool equipment manufacturers at wholesale pricing with free nationwide shipping.`}
              </p>
            </div>

            {/* Top Right Search Bar */}
            <div className="w-full md:w-[440px] lg:w-[480px] shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={`Search ${categoryName}...`}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-10 pr-9 h-11 border border-slate-200 bg-white shadow-2xs rounded-2xl text-xs sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedSearch("");
                      setPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            </div>

            {/* Top Brands for this Category (SEO Silo) */}
            {category !== "all" && availableBrands.length > 0 && (
              <div className="w-full mt-6 pt-6 border-t border-slate-200/80">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Shop {categoryName} by Brand:
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {availableBrands.slice(0, 10).map((bName) => {
                    const bSlug = bName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
                    return (
                      <Link
                        key={bName}
                        to="/brands/$brand/$category"
                        params={{ brand: bSlug, category: category }}
                        className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-cyan-500 hover:text-cyan-700 text-slate-700 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-2xs group"
                      >
                        <span>{bName} {categoryName}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Equipment Spec Facets (Step 3: Long-Tail Search Capture) */}
            {quickFacets.length > 0 && (
              <div className="w-full mt-5 pt-5 border-t border-slate-200/80">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Filter by Sizing & Equipment Specs:
                  </span>
                  {selectedFacets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedFacets([])}
                      className="text-xs font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                    >
                      Reset Specs ({selectedFacets.length})
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {quickFacets.map((facet) => {
                    const isSelected = selectedFacets.includes(facet.value);
                    return (
                      <button
                        key={facet.value}
                        type="button"
                        onClick={() => toggleFacet(facet.value)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-2xs border cursor-pointer ${
                          isSelected
                            ? "bg-cyan-600 border-cyan-600 text-white shadow-sm"
                            : "bg-white border-slate-200 text-slate-700 hover:border-cyan-500 hover:text-cyan-700"
                        }`}
                      >
                        {isSelected && <Check className="size-3 stroke-[3]" />}
                        <span>{facet.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-6 flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer"
            >
              <Filter className="size-4 text-cyan-600" />
              {mobileFiltersOpen ? "Hide Filters" : "Filter Products"}
              {(selectedBrands.length > 0 || inStockOnly || selectedFacets.length > 0) && (
                <span className="size-5 rounded-full bg-cyan-600 text-white text-xs grid place-items-center font-bold">
                  {selectedBrands.length + selectedFacets.length + (inStockOnly ? 1 : 0)}
                </span>
              )}
            </button>
            <span className="text-xs font-bold text-slate-500">{total.toLocaleString()} items</span>
          </div>

          <div className="grid lg:grid-cols-[260px_1fr] gap-8 items-start">
            {/* Sidebar Filters */}
            <aside
              className={`space-y-6 lg:sticky lg:top-28 p-5 lg:p-0 rounded-2xl lg:rounded-none bg-white lg:bg-transparent border lg:border-none border-slate-200 shadow-sm lg:shadow-none ${mobileFiltersOpen ? "block mb-6 lg:mb-0" : "hidden lg:block"}`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-border font-bold text-sm text-foreground">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="size-4 text-cyan-600" /> Filters
                </span>
                {(selectedBrands.length > 0 || inStockOnly || searchQuery || selectedFacets.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrands([]);
                      setSelectedFacets([]);
                      setInStockOnly(false);
                      setSearchQuery("");
                      setDebouncedSearch("");
                      setPage(1);
                    }}
                    className="text-xs text-cyan-600 hover:text-cyan-700 font-bold cursor-pointer"
                  >
                    Reset All
                  </button>
                )}
              </div>

              {/* Sort */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Sort By
                </h3>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as any);
                    setPage(1);
                  }}
                  className="w-full border border-slate-200 bg-white rounded-xl px-3 py-2 font-bold text-slate-800 text-xs cursor-pointer focus:ring-0 shadow-2xs"
                >
                  <option value="rating-desc">Best Sellers</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                  <option value="name-asc">Name: A → Z</option>
                </select>
              </div>

              {/* Brands Filter */}
              <BrandFilterSection />

              {/* Equipment Specification Facets (Step 3) */}
              <CategoryFacetsSection />

              {/* Stock Filter */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Availability
                </h3>
                <label className="flex items-center gap-2.5 text-sm font-medium text-foreground/80 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="rounded border-border text-primary focus:ring-primary size-4"
                  />
                  In Stock Only
                </label>
              </div>
            </aside>

            {/* Products Area */}
            <div className="space-y-6">
              {/* Active Filter Chips (Brands & Equipment Facets) */}
              {(selectedBrands.length > 0 || selectedFacets.length > 0) && (
                <div className="flex items-center gap-2 flex-wrap pb-2">
                  <span className="text-xs font-semibold text-slate-500">Active Filters:</span>
                  {selectedBrands.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold"
                    >
                      <span className="text-[10px] text-cyan-600 font-extrabold uppercase">Brand:</span>
                      {b}
                      <button
                        type="button"
                        onClick={() => toggleBrand(b)}
                        className="hover:text-rose-600 cursor-pointer"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                  {selectedFacets.map((f) => {
                    const matchedOpt = quickFacets.find((x) => x.value === f);
                    const label = matchedOpt ? matchedOpt.label : f;
                    return (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                      >
                        <span className="text-[10px] text-emerald-600 font-extrabold uppercase">Spec:</span>
                        {label}
                        <button
                          type="button"
                          onClick={() => toggleFacet(f)}
                          className="hover:text-rose-600 cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrands([]);
                      setSelectedFacets([]);
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer ml-1"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Toolbar */}
              <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-border/50">
                <div className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  {isFetching && <Loader2 className="size-3.5 animate-spin text-cyan-500" />}
                  {isLoading ? (
                    <span>Loading products…</span>
                  ) : (
                    <>
                      Showing <span className="font-bold text-foreground">{startItem}</span> to{" "}
                      <span className="font-bold text-foreground">{endItem}</span> of{" "}
                      <span className="font-bold text-foreground">{total.toLocaleString()}</span>{" "}
                      products
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* Quick search bar */}
                  <div className="relative hidden sm:block w-56 sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Quick filter items..."
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      className="w-full pl-8 pr-3 h-8.5 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground/80">
                    <ArrowUpDown className="size-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground hidden sm:inline">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as any);
                        setPage(1);
                      }}
                      className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-bold text-slate-800 cursor-pointer focus:ring-0 text-xs shadow-2xs"
                    >
                      <option value="rating-desc">Best Sellers</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="name-asc">Name: A → Z</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Grid */}
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-6">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl sm:rounded-3xl bg-slate-100 animate-pulse"
                      style={{ height: 320 }}
                    />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <div
                  className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-6 transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : "opacity-100"}`}
                >
                  {products.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-surface rounded-3xl border border-dashed border-border p-6">
                  <p className="text-sm font-semibold text-muted-foreground">
                    No products found matching filters
                  </p>
                  <p className="text-xs text-muted-foreground/75 mt-1">
                    Try clearing selected filters or check another category.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedSearch("");
                      setSelectedBrands([]);
                      setInStockOnly(false);
                      setPage(1);
                    }}
                    className="mt-4 px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-700 transition-colors cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div className="pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80">
                  <div className="text-xs font-bold text-slate-500">
                    Page <span className="text-slate-900 font-extrabold">{page}</span> of{" "}
                    <span className="text-slate-900 font-extrabold">
                      {totalPages.toLocaleString()}
                    </span>{" "}
                    · {total.toLocaleString()} total products
                  </div>

                  <nav aria-label="Pagination" className="flex items-center gap-1.5">
                    {page > 1 ? (
                      <Link
                        to="/shop/$category"
                        params={{ category }}
                        search={(prev: any) => ({ ...prev, page: page - 1 > 1 ? page - 1 : undefined })}
                        rel="prev"
                        onClick={() => window.scrollTo({ top: 140, behavior: "smooth" })}
                        className="size-9 rounded-xl border border-slate-200 bg-white grid place-items-center text-slate-700 hover:bg-slate-50 transition-all shadow-2xs"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="size-4" />
                      </Link>
                    ) : (
                      <span className="size-9 rounded-xl border border-slate-200 bg-white grid place-items-center text-slate-700 opacity-30">
                        <ChevronLeft className="size-4" />
                      </span>
                    )}

                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (pNum) => pNum === 1 || pNum === totalPages || Math.abs(pNum - page) <= 2,
                      )
                      .map((pNum, idx, arr) => {
                        const prev = arr[idx - 1];
                        return (
                          <div key={pNum} className="flex items-center gap-1.5">
                            {prev && pNum - prev > 1 && (
                              <span className="px-1 text-slate-400 text-xs font-bold select-none">
                                ...
                              </span>
                            )}
                            <Link
                              to="/shop/$category"
                              params={{ category }}
                              search={(s: any) => ({ ...s, page: pNum > 1 ? pNum : undefined })}
                              aria-current={page === pNum ? "page" : undefined}
                              onClick={() => window.scrollTo({ top: 140, behavior: "smooth" })}
                              className={`size-9 rounded-xl text-xs font-extrabold transition-all shadow-2xs grid place-items-center ${
                                page === pNum
                                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-500/25"
                                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {pNum}
                            </Link>
                          </div>
                        );
                      })}

                    {page < totalPages ? (
                      <Link
                        to="/shop/$category"
                        params={{ category }}
                        search={(s: any) => ({ ...s, page: page + 1 })}
                        rel="next"
                        onClick={() => window.scrollTo({ top: 140, behavior: "smooth" })}
                        className="size-9 rounded-xl border border-slate-200 bg-white grid place-items-center text-slate-700 hover:bg-slate-50 transition-all shadow-2xs"
                        aria-label="Next page"
                      >
                        <ChevronRight className="size-4" />
                      </Link>
                    ) : (
                      <span className="size-9 rounded-xl border border-slate-200 bg-white grid place-items-center text-slate-700 opacity-30">
                        <ChevronRight className="size-4" />
                      </span>
                    )}
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* SEO Content Section - Displayed below products to avoid pushing commerce down */}
      {categoryContent &&
        !isPlaceholderData &&
        page === 1 &&
        !searchQuery &&
        selectedBrands.length === 0 && (
          <section className="border-t border-slate-200 bg-slate-50 py-16 mt-8">
            <div className="container mx-auto px-4 max-w-6xl">
              <div className="max-w-4xl mx-auto space-y-12">
                <div className="space-y-4">
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                    About {categoryName}
                  </h2>
                  {!categoryContent.seoTitle && (
                    <p className="category-intro text-slate-600 leading-relaxed text-lg">
                      {categoryContent.intro}
                    </p>
                  )}
                </div>

                {categoryContent.buyingAdvice && categoryContent.buyingAdvice.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-slate-900">
                      {categoryName} Buying Advice
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      {categoryContent.buyingAdvice.map((tip) => (
                        <div
                          key={tip.title}
                          className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm"
                        >
                          <h4 className="font-bold text-slate-900 mb-1.5 text-sm">{tip.title}</h4>
                          <p className="text-slate-600 text-xs leading-relaxed">{tip.body}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">
                      Preliminary guidance only. Confirm specifications against the manufacturer's
                      documentation and local code, and consult a qualified pool professional for
                      installation. Use our{" "}
                      <Link to="/finder" className="text-cyan-700 font-semibold hover:underline">
                        Equipment Sizing Wizard
                      </Link>{" "}
                      for formula-based estimates.
                    </p>
                  </div>
                )}

                {categoryContent.subcategories && categoryContent.subcategories.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-slate-900">Types of {categoryName}</h3>
                    <div className="flex flex-wrap gap-2">
                      {categoryContent.subcategories.map((sub, idx) => (
                        <span
                          key={idx}
                          className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 shadow-sm"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {categoryContent.faqs && categoryContent.faqs.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h3>
                    <div className="space-y-4">
                      {categoryContent.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
                        >
                          <h4 className="font-bold text-slate-900 mb-2">{faq.q}</h4>
                          <p className="faq-answer text-slate-600 text-sm leading-relaxed">{faq.a}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {categoryContent.related && categoryContent.related.length > 0 && (
                  <nav aria-label="Related categories" className="space-y-3">
                    <h3 className="text-xl font-bold text-slate-900">Related Categories</h3>
                    <div className="flex flex-wrap gap-2">
                      {categoryContent.related.map((rel) => (
                        <Link
                          key={rel}
                          to="/shop/$category"
                          params={{ category: rel }}
                          className="bg-white border border-slate-200 hover:border-cyan-500 hover:text-cyan-700 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 shadow-sm transition-colors"
                        >
                          {CATEGORY_LANDINGS[rel]?.name || getCategoryName(rel)}
                        </Link>
                      ))}
                      <Link
                        to="/guides"
                        className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-cyan-600 transition-colors"
                      >
                        Buying Guides
                      </Link>
                    </div>
                  </nav>
                )}
              </div>
            </div>
          </section>
        )}

      <Footer />
    </div>
  );
}
