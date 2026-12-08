import { createFileRoute, Link, useParams, notFound } from "@tanstack/react-router";
import { useEffect, useState, useRef, useMemo } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart, formatUSD } from "@/components/site/cart-context";
import { useCompare } from "@/components/site/compare-context";
import { ProductCard } from "@/components/site/ProductCard";
import { trackViewItem } from "@/lib/analytics";
import {
  getProductById,
  getRelatedProducts,
  syncLocalProducts,
  getProductImage,
  Review,
  Product,
} from "@/lib/products";
import {
  cleanProductDisplayName,
  extractVerifiedGtin,
  getEffectiveProductPrice,
  getVerifiedRealReviews,
  resolveProductBrand,
  scrubDistributorText,
  toGoogleCompatibleImageUrl,
} from "@/lib/product-seo";
import { addReviewDb, getProductByIdDb, getProductsDb } from "@/lib/api/products.functions";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Star,
  ShoppingBag,
  Plus,
  Minus,
  ChevronRight,
  ShieldCheck,
  Truck,
  Wrench,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  BookOpen,
  Scale,
  ArrowRight,
  Tag,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";

function getProductContextLinks(product: Product | null | undefined) {
  if (!product) return null;

  const rawCat = (product.category || "").toLowerCase();
  const catSlug = rawCat
    .replace(/\s+&\s+/g, "-and-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const brandSlug = (product.brand || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");

  const brandCatUrl = brandSlug && catSlug ? `/brands/${brandSlug}/${catSlug}` : null;
  const brandUrl = brandSlug ? `/brands/${brandSlug}` : null;

  const cards: Array<{
    type: "guide" | "comparison" | "article";
    tag: string;
    title: string;
    desc: string;
    url: string;
  }> = [];

  if (catSlug.includes("pump")) {
    cards.push({
      type: "guide",
      tag: "Sizing Guide",
      title: "Commercial & Residential Pool Pump Sizing Guide",
      desc: "Calculate required turnover rates, Gallons Per Minute (GPM), and variable speed energy savings.",
      url: "/guides/pool-pump-buying-guide",
    });
    cards.push({
      type: "comparison",
      tag: "Head-to-Head",
      title: "Pentair vs. Hayward Pool Pumps Comparison",
      desc: "Detailed comparison of flow hydraulics, decibel sound ratings, and DOE efficiency ratings.",
      url: "/comparisons/pentair-vs-hayward-pool-pumps",
    });
    cards.push({
      type: "article",
      tag: "DOE Compliance",
      title: "Variable Speed Pump Regulations & Contractor ROI",
      desc: "Federal efficiency mandates and operating cost comparison for commercial pool systems.",
      url: "/blog/how-to-choose-variable-speed-pool-pump-commercial",
    });
  } else if (catSlug.includes("heat")) {
    cards.push({
      type: "guide",
      tag: "Sizing Guide",
      title: "Pool Heater BTU Sizing & Temperature Calculator",
      desc: "Calculate required BTU output based on surface area, climate zone, and wind exposure.",
      url: "/guides/pool-heater-buying-guide",
    });
    cards.push({
      type: "comparison",
      tag: "Efficiency Comparison",
      title: "Gas Heaters vs. Electric Heat Pumps",
      desc: "Compare cupro-nickel heat exchangers, thermal efficiency, and commercial serviceability.",
      url: "/comparisons/gas-vs-electric-pool-heaters",
    });
    cards.push({
      type: "article",
      tag: "Brand Comparison",
      title: "Pentair vs. Hayward vs. Jandy Pool Heaters",
      desc: "Cupro-nickel vs titanium heat exchangers and commercial installation requirements.",
      url: "/blog/pentair-vs-hayward-vs-jandy-pool-heater-comparison-2026",
    });
  } else if (catSlug.includes("filter")) {
    cards.push({
      type: "guide",
      tag: "Selection Guide",
      title: "Cartridge, Sand & D.E. Pool Filter Buying Guide",
      desc: "Micron filtration ratings, backwash water conservation, and clean PSI pressure ranges.",
      url: "/guides/pool-filter-buying-guide",
    });
    cards.push({
      type: "comparison",
      tag: "Filtration Comparison",
      title: "Cartridge vs. Sand Pool Filters",
      desc: "Comprehensive evaluation of filtration clarity, maintenance labor, and replacement costs.",
      url: "/comparisons/cartridge-vs-sand-pool-filters",
    });
    cards.push({
      type: "article",
      tag: "Maintenance Guide",
      title: "Contractor Filter Maintenance & Cleaning",
      desc: "Commercial filtration protocols, chemical degreasing, and element replacement schedules.",
      url: "/blog/cartridge-filter-vs-sand-filter-pool-contractor-guide",
    });
  } else if (catSlug.includes("automation")) {
    cards.push({
      type: "guide",
      tag: "Setup Guide",
      title: "Smart Pool Automation Systems Guide",
      desc: "IntelliCenter, OmniLogic, and AquaLink remote smartphone control setup.",
      url: "/guides/pool-automation-buying-guide",
    });
    cards.push({
      type: "article",
      tag: "System Architecture",
      title: "Pool Automation Systems Explained",
      desc: "Automated valve actuators, salt chlorinator integration, and schedule timers.",
      url: "/blog/pool-automation-systems-explained-2026",
    });
    cards.push({
      type: "guide",
      tag: "Commercial Pad",
      title: "Commercial Pool Equipment Checklist",
      desc: "Standard build requirements for commercial aquatic facilities and municipal code.",
      url: "/blog/commercial-pool-equipment-checklist-complete-build-supply-list",
    });
  } else if (catSlug.includes("salt") || catSlug.includes("chlorin")) {
    cards.push({
      type: "guide",
      tag: "Sizing Guide",
      title: "Salt Chlorine Generator Sizing Guide",
      desc: "Electrolysis sizing, cell longevity, and maintaining optimal 3,200 ppm salinity.",
      url: "/guides/salt-chlorine-generator-buying-guide",
    });
    cards.push({
      type: "article",
      tag: "Sanitization Guide",
      title: "How to Size a Commercial Pool Salt Chlorinator",
      desc: "Pounds of pure chlorine production per 24 hours based on pool volume and bather load.",
      url: "/blog/how-to-size-pool-salt-chlorinator",
    });
    cards.push({
      type: "guide",
      tag: "Commercial Guide",
      title: "Commercial Pool Equipment Master Guide",
      desc: "Commercial sanitization protocols, automation, and hydraulic pad layout.",
      url: "/guides/commercial-pool-equipment-guide",
    });
  } else if (catSlug.includes("cleaner")) {
    cards.push({
      type: "article",
      tag: "Buyer's Guide",
      title: "Top Commercial & Residential Robotic Cleaners",
      desc: "Independent filtration, wall climbing capabilities, and dual-scrubbing brushes.",
      url: "/blog/best-robotic-pool-cleaners-2026-commercial-residential",
    });
    cards.push({
      type: "guide",
      tag: "Sizing Guide",
      title: "Complete Commercial Pool Equipment Guide",
      desc: "Selecting the right automatic cleaning system for commercial and residential pools.",
      url: "/guides/commercial-pool-equipment-guide",
    });
    cards.push({
      type: "article",
      tag: "Trade Pricing",
      title: "Wholesale vs. Retail Pool Equipment Pricing",
      desc: "Maximizing trade discounts and direct warehouse freight on commercial equipment.",
      url: "/blog/wholesale-vs-retail-pool-equipment-pricing-how-to-save",
    });
  } else {
    cards.push({
      type: "guide",
      tag: "Commercial Guide",
      title: "Complete Commercial Pool Equipment Guide",
      desc: "Comprehensive guidelines on sizing, hydraulic efficiency, and commercial code compliance.",
      url: "/guides/commercial-pool-equipment-guide",
    });
    cards.push({
      type: "article",
      tag: "Energy Report",
      title: "Pool Equipment Energy Savings Report",
      desc: "DOE compliance, hydraulic flow rates, and operating cost reductions.",
      url: "/blog/pool-equipment-energy-savings-report-2026",
    });
    cards.push({
      type: "article",
      tag: "Trade Pricing",
      title: "Wholesale vs. Retail Pool Equipment Pricing",
      desc: "How pool contractors and service companies access direct wholesale trade terms.",
      url: "/blog/wholesale-vs-retail-pool-equipment-pricing-how-to-save",
    });
  }

  return { brandCatUrl, brandUrl, cards };
}

export const Route = createFileRoute("/products/$productId")({
  loader: async ({ params }) => {
    let dbReachable = false;
    try {
      const res = await getProductByIdDb({ data: { id: params.productId } });
      dbReachable = true;
      if (res.success && res.product) {
        return { product: res.product as Product };
      }
    } catch (e) {
      console.error("Route loader error fetching product:", e);
    }
    if (dbReachable) throw notFound();
    return { product: null };
  },
  head: ({ loaderData, params }) => {
    const product = loaderData?.product || null;
    const rawName = product?.displayName || product?.name || "";
    const effectiveBrand = resolveProductBrand(product?.brand, rawName);
    const displayTitle = cleanProductDisplayName(rawName, effectiveBrand);
    const partNum = product?.partNumber || product?.specs?.["Part Number"] || "";
    const modelCode = (partNum || product?.sku || "").trim();
    const effectivePrice = getEffectiveProductPrice(product);
    const cleanDescription = scrubDistributorText(product?.description);
    const verifiedGtin = extractVerifiedGtin(product);

    // Phase 4 SEO Title Structure: [Verified Product Name] | [Manufacturer] [Model Number] | Pool Supply Wholesalers
    const buildTitle = () => {
      if (!displayTitle) return "Pool Equipment Product Details | Pool Supply Wholesalers";
      const brandAndModel = [effectiveBrand, modelCode].filter(Boolean).join(" ");
      return `${displayTitle} | ${brandAndModel} | Pool Supply Wholesalers`;
    };
    const title = buildTitle();

    // Build meta description: Include verified name, manufacturer, model number, price, and shipping policy
    const buildDescription = () => {
      if (!product)
        return "Shop commercial and residential pool equipment at wholesale pricing from Pool Supply Wholesalers.";
      const priceStr = effectivePrice ? ` for ${formatUSD(effectivePrice)}` : "";
      const skuStr = modelCode ? ` (Part #${modelCode})` : "";
      const brandPrefix = displayTitle.toLowerCase().startsWith(effectiveBrand.toLowerCase())
        ? ""
        : `${effectiveBrand} `;
      if (cleanDescription && cleanDescription.length > 40) {
        const prefix = `Buy ${brandPrefix}${displayTitle}${skuStr}${priceStr} with free US shipping. `;
        const remaining = Math.max(0, 160 - prefix.length);
        return remaining >= 35
          ? `${prefix}${cleanDescription.slice(0, remaining).trim()}`
          : cleanDescription.slice(0, 160).trim();
      }
      const detailText =
        product.details && product.details !== rawName ? scrubDistributorText(product.details) : null;
      const descSource =
        detailText ||
        cleanDescription ||
        `${effectiveBrand} ${product.category || "Pool Equipment"}`;
      const snippet = descSource.slice(0, 100).trim();
      return `Shop ${brandPrefix}${displayTitle}${skuStr}${priceStr} at Pool Supply Wholesalers. ${snippet}. Free nationwide shipping & fast warehouse dispatch.`.slice(0, 160);
    };
    const description = buildDescription();

    // Google Rich Results & OpenGraph require JPEG/PNG/WebP (never .avif)
    const imageUrl = toGoogleCompatibleImageUrl(product?.img ? getProductImage(product.img) : null);
    // Always use the product's canonical ID in the canonical tag to prevent duplicate URLs
    const canonicalProductId = product?.id || params.productId;
    const productUrl = `https://poolsupplywholesalers.com/products/${canonicalProductId}`;

    // Canonical category slug for breadcrumbs
    const catSlug = product?.category
      ? product.category
          .toLowerCase()
          .replace(/\s+&\s+/g, "-and-")
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "")
      : "all";

    // Filter out synthetic seeded reviews so AggregateRating is emitted ONLY for verified real reviews
    const realReviews = getVerifiedRealReviews(product?.reviews);

    const avgRating =
      realReviews.length > 0
        ? (realReviews.reduce((acc, r) => acc + (r.rating || 5), 0) / realReviews.length).toFixed(1)
        : undefined;

    const productFaqs = product
      ? [
          {
            q: `Is ${effectiveBrand} ${modelCode || displayTitle} a genuine OEM product?`,
            a: `Yes. Pool Supply Wholesalers supplies factory-new ${effectiveBrand} equipment and replacement components identified by manufacturer model number ${modelCode || product.sku}.`,
          },
          {
            q: `How do I confirm ${modelCode || product.sku} fits my existing pool system?`,
            a: `Compare part number ${modelCode || product.sku} against your equipment's exploded parts diagram or call our technical desk at +1 (802) 265-0320 with your serial number before ordering.`,
          },
          {
            q: `Can commercial accounts order ${modelCode || product.sku} in bulk or tax-exempt?`,
            a: `Yes. Contractors, service technicians, and aquatic facilities can request volume quotes or Net-30 tax-exempt checkout via our Commercial Desk at sales@psws.us.`,
          },
        ]
      : [];

    const jsonLd = product
      ? [
          {
            "@context": "https://schema.org/",
            "@type": "Product",
            name: displayTitle || "Pool Equipment",
            image: [imageUrl],
            description: cleanDescription || description,
            ...(product.sku ? { sku: product.sku } : {}),
            ...(modelCode ? { mpn: modelCode } : {}),
            ...(verifiedGtin
              ? {
                  gtin: verifiedGtin,
                  ...(verifiedGtin.length === 12
                    ? { gtin12: verifiedGtin }
                    : verifiedGtin.length === 13
                      ? { gtin13: verifiedGtin }
                      : {}),
                }
              : {}),
            productID: product.id,
            category:
              product.parentCategory && product.subCategory
                ? `${product.parentCategory} > ${product.subCategory}`
                : product.category || "Pool Equipment",
            brand: {
              "@type": "Brand",
              name: effectiveBrand,
            },
            manufacturer: {
              "@type": "Organization",
              name: effectiveBrand,
              url: `https://poolsupplywholesalers.com/brands/${effectiveBrand.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`,
            },
            offers: {
              "@type": "Offer",
              url: productUrl,
              priceCurrency: "USD",
              validFrom: "2024-01-01",
              price: effectivePrice.toFixed(2),
              priceValidUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
                .toISOString()
                .split("T")[0],
              itemCondition: "https://schema.org/NewCondition",
              availability:
                (product.stock ?? 0) > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              seller: {
                "@type": "Organization",
                name: "Pool Supply Wholesalers",
                url: "https://poolsupplywholesalers.com",
              },
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: "0",
                  currency: "USD",
                },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: {
                    "@type": "QuantitativeValue",
                    minValue: 0,
                    maxValue: 1,
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: 1,
                    maxValue: 5,
                    unitCode: "DAY",
                  },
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
            },
            ...(avgRating && realReviews.length > 0
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: avgRating,
                    bestRating: "5",
                    worstRating: "1",
                    reviewCount: realReviews.length,
                  },
                  review: realReviews.slice(0, 5).map((r: Review) => ({
                    "@type": "Review",
                    reviewRating: {
                      "@type": "Rating",
                      ratingValue: r.rating || 5,
                      bestRating: "5",
                      worstRating: "1",
                    },
                    author: {
                      "@type": "Person",
                      name: r.author || "Verified Customer",
                    },
                    name: r.title || "",
                    reviewBody: r.content || "",
                    datePublished:
                      r.date && /^\d{4}-\d{2}-\d{2}/.test(r.date)
                        ? r.date
                        : new Date().toISOString().split("T")[0],
                  })),
                }
              : {}),
          },
          {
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
                name: product.category || "Pool Equipment",
                item: `https://poolsupplywholesalers.com/shop/${catSlug}`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: displayTitle || "Product",
                item: productUrl,
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: productFaqs.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.a,
              },
            })),
          },
        ]
      : null;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        {
          name: "keywords",
          content:
            scrubDistributorText(product?.seoKeywords) ||
            `${effectiveBrand} ${modelCode}, ${displayTitle || "pool equipment"}, ${effectiveBrand} ${product?.category || "pool parts"}, wholesale pool supplies USA`,
        },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: imageUrl },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        { property: "og:url", content: productUrl },
        { property: "og:type", content: "product" },
        { property: "og:site_name", content: "Pool Supply Wholesalers" },
        { property: "og:locale", content: "en_US" },
        { property: "product:price:amount", content: effectivePrice.toFixed(2) },
        { property: "product:price:currency", content: "USD" },
        {
          property: "product:availability",
          content: (product?.stock ?? 0) > 0 ? "in stock" : "out of stock",
        },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@poolsupplywholesalers" },
        { name: "twitter:creator", content: "@poolsupplywholesalers" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: imageUrl },
      ],
      links: [{ rel: "canonical", href: productUrl }],
      scripts: jsonLd
        ? jsonLd.map((ld) => ({
            type: "application/ld+json",
            children: JSON.stringify(ld),
          }))
        : [],
    };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const loaderData = Route.useLoaderData();
  const queryClient = useQueryClient();

  // Query product directly by ID from database (no localhost fallback)
  const { data: dbProduct, isLoading: isQueryLoading } = useQuery({
    queryKey: ["product-detail", productId],
    queryFn: async () => {
      const res = await getProductByIdDb({ data: { id: productId } });
      if (res.success && res.product) {
        return res.product as Product;
      }
      return null;
    },
    initialData: loaderData?.product || undefined,
    staleTime: 30 * 1000,
  });

  const rawProduct = dbProduct || loaderData?.product || null;
  const product = useMemo(() => {
    if (!rawProduct) return null;
    const rawName = rawProduct.displayName || rawProduct.name || "";
    const cleanBrand = resolveProductBrand(rawProduct.brand, rawName);
    const cleanTitle = cleanProductDisplayName(rawName, cleanBrand);
    const cleanDesc = scrubDistributorText(rawProduct.description);
    return {
      ...rawProduct,
      brand: cleanBrand,
      displayName: cleanTitle || rawName,
      description: cleanDesc || rawProduct.description,
      reviews: getVerifiedRealReviews(rawProduct.reviews),
    };
  }, [rawProduct]);
  const isLoading = isQueryLoading && !product;
  const contextLinks = useMemo(() => getProductContextLinks(product), [product]);

  // Category related products query
  const { data: categoryProducts } = useQuery({
    queryKey: ["shop-products-related", product?.category],
    queryFn: async () => {
      if (!product?.category) return [];
      const res = await getProductsDb({ data: { category: product.category, limit: 16 } });
      return res.success && res.products ? (res.products as Product[]) : [];
    },
    enabled: !!product?.category,
    staleTime: 10 * 60 * 1000,
  });

  const { add } = useCart();
  const { toggle: toggleCompare, has: isCompared } = useCompare();
  const [qty, setQty] = useState(1);
  const reviewsEndRef = useRef<HTMLDivElement>(null);

  // Track GA4 view_item event when product loads
  useEffect(() => {
    if (!product) return;
    trackViewItem(product);
  }, [product?.id]);

  // Custom reviews logic with localStorage persistence
  const [reviews, setReviews] = useState<Review[]>([]);
  const [writeOpen, setWriteOpen] = useState(false);
  const [newAuthor, setNewAuthor] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!product) return;

    // Scroll to top of the page when product/productId changes
    window.scrollTo({ top: 0, behavior: "instant" });

    setReviews(product.reviews || []);
    setQty(1); // Reset quantity on product change
    setSuccessMsg("");
    setWriteOpen(false);
  }, [productId, product?.id, product?.reviews]);

  const effectivePrice = product
    ? product.salePrice && product.salePrice > 0
      ? product.salePrice
      : product.price
    : 0;
  const savings =
    product && product.msrp && product.msrp > effectivePrice ? product.msrp - effectivePrice : 0;
  const savingsPercent =
    product && product.msrp && product.msrp > effectivePrice
      ? Math.round((savings / product.msrp) * 100)
      : 0;
  const relatedAll = product
    ? getRelatedProducts(
        product,
        8,
        categoryProducts && categoryProducts.length > 0 ? categoryProducts : undefined,
      )
    : [];
  const related = relatedAll.slice(0, 4);
  const relatedAccessories = relatedAll.slice(4, 8);

  // Calculate average rating only when real reviews exist
  const avgRating =
    reviews.length > 0
      ? +(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

  const handleAddReview = async (e: React.FormEvent) => {
    if (!product) return;
    e.preventDefault();
    if (!newAuthor.trim() || !newTitle.trim() || !newContent.trim()) return;

    const review: Review = {
      id: `r-user-${Date.now()}`,
      author: newAuthor,
      rating: newRating,
      date: new Date().toISOString().split("T")[0],
      title: newTitle,
      content: newContent,
    };

    const updated = [review, ...reviews];
    setReviews(updated);
    localStorage.setItem(`aquapro_reviews_${product.id}`, JSON.stringify(updated));

    // Also update the global product list in localStorage for immediate sync (optional, but good for local cache)
    const storedProducts = localStorage.getItem("aquapro_db_products");
    if (storedProducts) {
      try {
        const parsedProducts = JSON.parse(storedProducts);
        if (Array.isArray(parsedProducts)) {
          const updatedProducts = parsedProducts.map((p) => {
            if (p.id === product.id) {
              return {
                ...p,
                reviews: [review, ...(p.reviews || [])],
              };
            }
            return p;
          });
          syncLocalProducts(updatedProducts);
        }
      } catch (err) {
        console.error("Failed to sync new review to global product database", err);
      }
    }

    try {
      await addReviewDb({ data: { productId: product.id, review } });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product-detail", product.id] });
      queryClient.invalidateQueries({ queryKey: ["shop-products-related"] });
    } catch (err) {
      console.error("Failed to sync new review to DB:", err);
    }

    // Clear form
    setNewAuthor("");
    setNewRating(5);
    setNewTitle("");
    setNewContent("");
    setWriteOpen(false);
    setSuccessMsg("Review submitted successfully! Thank you for your feedback.");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const scrollToReviews = () => {
    setWriteOpen(true);
    setTimeout(() => {
      reviewsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Stock status styling helper
  const getStockBadge = () => {
    if (!product) return null;
    if (product.stock > 15) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          In Stock ({product.stock} available)
        </span>
      );
    } else if (product.stock > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-amber-50 border border-amber-100 text-amber-700">
          <span className="size-2 rounded-full bg-amber-500 animate-pulse" />
          Low Stock (Only {product.stock} left)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-rose-50 border border-rose-100 text-rose-700">
          <span className="size-2 rounded-full bg-rose-500" />
          Out of Stock
        </span>
      );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Header alwaysDark />

      <main className="flex-1 pt-24 sm:pt-28 pb-16 sm:pb-20">
        {isLoading && !product ? (
          <div className="grid place-items-center px-6 py-28">
            <div className="flex flex-col items-center gap-3">
              <div className="size-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-500">Loading product details...</p>
            </div>
          </div>
        ) : !product ? (
          <div className="grid place-items-center px-6 py-28">
            <div className="text-center max-w-md">
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                Product Not Found
              </h1>
              <p className="mt-3 text-muted-foreground">
                The product you are looking for does not exist or has been removed.
              </p>
              <Link
                to="/shop/$category"
                params={{ category: "all" }}
                className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white font-semibold shadow-lg hover:bg-slate-800 transition"
              >
                <ArrowLeft className="size-4" /> Return to Shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            {/* 1. Breadcrumb Navigation (Fully Clickable Links) */}
            {(() => {
              const parentSlug =
                product.parentCategory && product.parentCategory.toUpperCase() !== "SHOP ALL"
                  ? product.parentCategory
                      .toLowerCase()
                      .replace(/\s+&\s+/g, "-")
                      .replace(/\s+/g, "-")
                      .replace(/[^a-z0-9-]/g, "")
                  : null;
              const catSlug = (product.subCategory || product.category || "all")
                .toLowerCase()
                .replace(/\s+&\s+/g, "-and-")
                .replace(/\s+/g, "-")
                .replace(/[^a-z0-9-]/g, "");
              const brandSlug = (product.brand || "")
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, "-");
              const displayTitle = product.displayName || product.name;
              return (
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80 mt-4 sm:mt-8 mb-6 sm:mb-8 overflow-x-auto whitespace-nowrap scrollbar-none"
                >
                  <Link to="/" className="hover:text-foreground transition">
                    Home
                  </Link>
                  <ChevronRight className="size-3 text-muted-foreground/45 shrink-0" />
                  <Link
                    to="/shop/$category"
                    params={{ category: "all" }}
                    className="hover:text-foreground transition"
                  >
                    Shop
                  </Link>
                  {parentSlug && (
                    <>
                      <ChevronRight className="size-3 text-muted-foreground/45 shrink-0" />
                      <Link
                        to="/shop/$category"
                        params={{ category: parentSlug }}
                        className="hover:text-foreground transition"
                      >
                        {product.parentCategory}
                      </Link>
                    </>
                  )}
                  {(product.subCategory || product.category) && (
                    <>
                      <ChevronRight className="size-3 text-muted-foreground/45 shrink-0" />
                      <Link
                        to="/shop/$category"
                        params={{ category: catSlug }}
                        className="hover:text-foreground transition"
                      >
                        {product.subCategory || product.category}
                      </Link>
                    </>
                  )}
                  {product.brand && (
                    <>
                      <ChevronRight className="size-3 text-muted-foreground/45 shrink-0" />
                      <Link
                        to="/brands/$brand"
                        params={{ brand: brandSlug }}
                        className="hover:text-foreground transition"
                      >
                        {product.brand}
                      </Link>
                    </>
                  )}
                  <ChevronRight className="size-3 text-muted-foreground/45 shrink-0" />
                  <span className="text-foreground font-bold truncate max-w-[180px] sm:max-w-none">
                    {displayTitle}
                  </span>
                </nav>
              );
            })()}

            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
              {/* 4. Product Images Gallery */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-4 sm:space-y-6"
              >
                <div className="relative aspect-square rounded-[1.5rem] sm:rounded-[2rem] bg-gradient-to-b from-[oklch(0.97_0.01_240)] to-[oklch(0.92_0.04_220)] border border-border/70 overflow-hidden flex items-center justify-center p-4 sm:p-10 shadow-[var(--shadow-soft)]">
                  <img
                    src={getProductImage(product.img)}
                    alt={`${product.brand ? `${product.brand} ` : ""}${product.displayName || product.name}${product.partNumber ? ` (Part #${product.partNumber})` : product.sku ? ` (SKU #${product.sku})` : ""}`}
                    width={600}
                    height={600}
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="max-h-[90%] max-w-[90%] object-contain hover:scale-105 transition-transform duration-700 ease-out"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith("/assets/commingsoon.png")) {
                        e.currentTarget.src = "/assets/commingsoon.png";
                      }
                    }}
                  />

                  {/* Floating stock pill */}
                  <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5">
                    {getStockBadge()}
                  </div>
                </div>

                {/* Wholesaler Guarantee Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                  <div className="flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-surface border border-border/40 shadow-2xs">
                    <Truck className="size-4 sm:size-5 text-emerald-600 mb-1 sm:mb-1.5" />
                    <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-foreground">
                      100% Free Shipping
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5 leading-tight">
                      Nationwide Delivery
                    </span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-surface border border-border/40 shadow-2xs">
                    <Tag className="size-4 sm:size-5 text-[oklch(0.50_0.14_232)] mb-1 sm:mb-1.5" />
                    <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-foreground">
                      Direct Wholesale
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5 leading-tight">
                      Trade & Retail Access
                    </span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-surface border border-border/40 shadow-2xs">
                    <ShieldCheck className="size-4 sm:size-5 text-cyan-600 mb-1 sm:mb-1.5" />
                    <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-foreground">
                      Genuine OEM
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5 leading-tight">
                      Factory Sealed
                    </span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-surface border border-border/40 shadow-2xs">
                    <Zap className="size-4 sm:size-5 text-amber-500 mb-1 sm:mb-1.5" />
                    <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-foreground">
                      Same-Day Dispatch
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5 leading-tight">
                      Order by 2 PM CT
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Title, Manufacturer/SKU/Part Number, Pricing & Purchase Controls */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="space-y-5 sm:space-y-6"
              >
                {/* 2 & 3. Product Title, Manufacturer, SKU & Part Number */}
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <Link
                      to="/brands/$brand"
                      params={{
                        brand: (product.brand || "all")
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "-"),
                      }}
                      className="text-xs uppercase tracking-[0.2em] text-[oklch(0.50_0.14_232)] hover:underline font-bold"
                    >
                      {product.brand || "Commercial Pool Equipment"}
                    </Link>
                    {product.sku && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-sans font-extrabold">
                          SKU:
                        </span>
                        {product.sku}
                      </span>
                    )}
                    {(product.partNumber || product.specs?.["Part Number"]) && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-200 border border-cyan-200 dark:border-cyan-800 shadow-2xs">
                        <span className="text-[10px] uppercase tracking-wider text-cyan-600/90 font-sans font-extrabold">
                          Part #:
                        </span>
                        {product.partNumber || product.specs?.["Part Number"]}
                      </span>
                    )}
                    {product.stock > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        In Stock ({product.stock} Qty Available)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        <span className="size-1.5 rounded-full bg-rose-500" />
                        Out of Stock (0 Qty Available)
                      </span>
                    )}
                  </div>

                  <h1 className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
                    {product.displayName || product.name}
                  </h1>

                  {/* Rating & Reviews anchor */}
                  <button
                    onClick={scrollToReviews}
                    className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition group"
                  >
                    {reviews.length > 0 ? (
                      <>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`size-3.5 ${i < Math.round(avgRating) ? "fill-[oklch(0.82_0.15_85)] text-[oklch(0.82_0.15_85)]" : "text-border"}`}
                            />
                          ))}
                        </div>
                        <span className="group-hover:underline">
                          {avgRating} ({reviews.length} verified customer{" "}
                          {reviews.length === 1 ? "review" : "reviews"})
                        </span>
                      </>
                    ) : (
                      <span className="group-hover:underline text-cyan-700 font-bold">
                        Write the first customer review
                      </span>
                    )}
                  </button>
                </div>

                {/* 5. Price and Availability Card (All Core Excel Columns) */}
                <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-surface border border-border/50 space-y-3.5 sm:space-y-4">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <div className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                      Wholesale Price
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[oklch(0.50_0.14_232)]">
                      {formatUSD(effectivePrice)}
                    </div>
                    {product.msrp && product.msrp > effectivePrice && (
                      <div className="text-xs text-muted-foreground line-through font-medium">
                        MSRP: {formatUSD(product.msrp)}
                      </div>
                    )}
                    {savingsPercent > 5 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                        Save {savingsPercent}% ({formatUSD(savings)})
                      </span>
                    )}
                  </div>

                  <div className="h-px bg-border/40" />

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold">
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        Manufacturer
                      </span>
                      <p className="text-foreground mt-0.5 font-bold">
                        {product.brand || "OEM"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        SKU
                      </span>
                      <p className="text-foreground mt-0.5 font-mono font-bold">
                        {product.sku || product.id}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        Part Number
                      </span>
                      <p className="text-foreground mt-0.5 font-mono font-bold text-cyan-700">
                        {product.partNumber || product.specs?.["Part Number"] || "—"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        Category / Sub Category
                      </span>
                      <p className="text-foreground mt-0.5 font-bold">
                        {product.parentCategory && product.subCategory
                          ? `${product.parentCategory} › ${product.subCategory}`
                          : product.category}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        Qty Available
                      </span>
                      <p className="text-foreground mt-0.5 font-bold">
                        {product.stock} {product.stock === 1 ? "Unit" : "Units"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground uppercase tracking-wider text-[11px]">
                        Product Size
                      </span>
                      <p className="text-foreground mt-0.5 font-bold">
                        {product.productSize || "Medium"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Purchase & Conversion Actions */}
                <div className="space-y-3.5">
                  {product.stock > 0 ? (
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Qty Selector */}
                      <div className="flex items-center justify-between sm:justify-start bg-muted/70 rounded-full p-1 border border-border/55">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty(Math.max(1, qty - 1))}
                          className="size-10 grid place-items-center hover:bg-white hover:shadow-sm rounded-full text-foreground/80 hover:text-foreground transition-all active:scale-90"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-foreground tabular-nums select-none">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setQty(Math.min(product.stock, qty + 1))}
                          className="size-10 grid place-items-center hover:bg-white hover:shadow-sm rounded-full text-foreground/80 hover:text-foreground transition-all active:scale-90"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        type="button"
                        onClick={() => add({ ...product, price: effectivePrice }, qty)}
                        className="flex-1 py-3.5 px-6 rounded-full bg-gradient-ocean text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 hover:shadow-[var(--shadow-float)] transition-all duration-300 hover:-translate-y-0.5 active:scale-98 cursor-pointer"
                      >
                        <ShoppingBag className="size-4" />
                        Add to Cart · {formatUSD(effectivePrice * qty)}
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled
                      className="w-full py-3.5 px-6 rounded-full bg-muted text-muted-foreground font-semibold text-xs sm:text-sm flex items-center justify-center gap-2"
                    >
                      Out of Stock
                    </button>
                  )}

                  {/* Secondary CRO Actions: Compare Equipment & Request Bulk Trade Quote */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleCompare(product)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        isCompared(product.id)
                          ? "bg-cyan-50 border-cyan-400 text-cyan-800"
                          : "bg-white border-slate-200 text-slate-700 hover:border-cyan-400 hover:text-cyan-700"
                      }`}
                    >
                      <Scale className="size-3.5" />
                      {isCompared(product.id) ? "Added to Comparison" : "Compare Equipment"}
                    </button>

                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      <Wrench className="size-3.5 text-cyan-600" />
                      Request Bulk / Commercial Quote
                    </Link>

                    <Link
                      to="/finder"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      <Sparkles className="size-3.5 text-cyan-600" />
                      Verify Sizing
                    </Link>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-transparent border border-emerald-500/25 space-y-1.5 text-left">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      <Truck className="size-4 text-emerald-600 shrink-0" />
                      <span>100% Free Nationwide Shipping — $0 Shipping at Checkout</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight">
                      In-stock orders placed before 2:00 PM CT Monday–Friday ship the same business
                      day from our Nashville, TN warehouse or regional fulfillment hubs.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Crawlable SSR Product Information Sections (Sections 6 through 11 & 15) */}
            <div className="mt-12 sm:mt-16 grid lg:grid-cols-12 gap-8 items-start border-t border-border pt-10">
              {/* Left 7 Columns: Description, Technical Specifications, Dimensions & Compatibility */}
              <div className="lg:col-span-7 space-y-8">
                {/* 6. Product Description */}
                <section aria-labelledby="product-description-heading" className="space-y-3">
                  <h2
                    id="product-description-heading"
                    className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground"
                  >
                    {`Product Description — ${product.brand} ${product.partNumber || product.sku}`}
                  </h2>
                  <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-border/60 text-xs sm:text-sm leading-relaxed text-slate-700 space-y-3">
                    <p className="whitespace-pre-line">{product.description}</p>
                  </div>
                </section>

                {/* 7. Technical Specifications (All Excel Columns & Specifications) */}
                <section aria-labelledby="product-specs-heading" className="space-y-3">
                  <h2
                    id="product-specs-heading"
                    className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground"
                  >
                    Technical Specifications
                  </h2>
                  <div className="border border-border/60 rounded-2xl overflow-hidden bg-surface">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <tbody>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80 w-44 sm:w-56">
                            Manufacturer
                          </th>
                          <td className="py-3 px-4 text-slate-700">
                            {product.brand || "OEM Pool Equipment"}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            Display Name
                          </th>
                          <td className="py-3 px-4 text-slate-700 font-medium">
                            {product.displayName || product.name}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            SKU
                          </th>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-800">
                            {product.sku || product.id}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            Part Number
                          </th>
                          <td className="py-3 px-4 font-mono font-semibold text-cyan-800">
                            {product.partNumber || product.specs?.["Part Number"] || "—"}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            Category / Sub Category
                          </th>
                          <td className="py-3 px-4 text-slate-700">
                            {product.parentCategory && product.subCategory
                              ? `${product.parentCategory} › ${product.subCategory}`
                              : product.category}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            Product Size
                          </th>
                          <td className="py-3 px-4 text-slate-700">
                            {product.productSize || "Medium"}
                          </td>
                        </tr>
                        <tr className="border-b border-border/40">
                          <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                            Qty Available
                          </th>
                          <td className="py-3 px-4 text-slate-700 font-semibold">
                            {product.stock}
                          </td>
                        </tr>
                        {Object.entries(product.specs || {}).map(([key, value]) => {
                          const cleanKey = key.replace(/^•\s*/, "").trim();
                          const lowerKey = cleanKey.toLowerCase();
                          if (
                            !value ||
                            String(value).toLowerCase() === "nan" ||
                            String(value).toLowerCase() === "undefined" ||
                            lowerKey === "brand" ||
                            lowerKey === "manufacturer" ||
                            lowerKey === "sku" ||
                            lowerKey === "part number" ||
                            lowerKey === "category"
                          ) {
                            return null;
                          }
                          return (
                            <tr key={key} className="border-b border-border/40 last:border-b-0">
                              <th className="py-3 px-4 font-bold text-foreground bg-slate-50/80">
                                {cleanKey}
                              </th>
                              <td className="py-3 px-4 text-slate-700">{value}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* 8 & 9. Product Dimensions, Electrical Ratings & Compatibility */}
                <section
                  aria-labelledby="product-compatibility-heading"
                  className="grid sm:grid-cols-2 gap-4"
                >
                  <div className="p-5 rounded-2xl bg-surface border border-border/60 space-y-2">
                    <h3
                      id="product-compatibility-heading"
                      className="text-sm font-extrabold text-foreground"
                    >
                      Dimensions & Ratings Verification
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {product.specs?.["Dimensions"] ||
                      product.specs?.["Size"] ||
                      product.specs?.["Voltage"] ||
                      product.specs?.["Horsepower"] ? (
                        <>
                          {[
                            product.specs?.["Size"] && `Size: ${product.specs["Size"]}`,
                            product.specs?.["Dimensions"] &&
                              `Dimensions: ${product.specs["Dimensions"]}`,
                            product.specs?.["Voltage"] && `Voltage: ${product.specs["Voltage"]}`,
                            product.specs?.["Horsepower"] &&
                              `Horsepower: ${product.specs["Horsepower"]}`,
                            product.specs?.["Color"] && `Color: ${product.specs["Color"]}`,
                            product.specs?.["Weight"] && `Weight: ${product.specs["Weight"]}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </>
                      ) : (
                        <>
                          Manufactured to {product.brand || "OEM"} factory dimensional tolerances
                          for {product.partNumber ? `Part #${product.partNumber}` : `SKU #${product.sku || product.id}`}. Always verify voltage, union slip
                          size, and horsepower ratings against your existing equipment data plate
                          prior to installation.
                        </>
                      )}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-surface border border-border/60 space-y-2">
                    <h3 className="text-sm font-extrabold text-foreground">
                      System Compatibility
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {product.specs?.["Equipment Line"]
                        ? `Compatible with ${product.specs["Equipment Line"]} systems. Match Part #${product.partNumber || product.sku} against your equipment schematic diagram.`
                        : product.specs?.["• System Compatibility"] ||
                          product.specs?.["Compatibility"] ||
                          `Engineered for ${product.brand || "commercial and residential"} ${product.category?.toLowerCase() || "pool"} installations. Match ${product.partNumber ? `Part #${product.partNumber} (SKU ${product.sku})` : `SKU ${product.sku || ""}`} with your owner's manual or schematic diagram to confirm exact fitment.`}
                    </p>
                  </div>
                </section>

                {/* SEO Keywords from Excel */}
                {product.seoKeywords && (
                  <section className="p-5 rounded-2xl bg-surface border border-border/60 space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                      SEO Keywords & OEM Cross-Reference Tags
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {product.seoKeywords
                        .split(",")
                        .map((kw) => kw.trim())
                        .filter(Boolean)
                        .map((kw, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200/80"
                          >
                            {kw}
                          </span>
                        ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Right 5 Columns: 10. Warranty, 11. Shipping & Returns, 15. Product FAQs */}
              <div className="lg:col-span-5 space-y-6">
                {/* 10. Manufacturer Warranty */}
                <section className="p-5 sm:p-6 rounded-2xl bg-surface border border-border/60 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                    <ShieldCheck className="size-4 text-cyan-600 shrink-0" />
                    <h2>Manufacturer Warranty Information</h2>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    This {product.brand} item (Model #{product.sku}) ships brand-new in original
                    manufacturer packaging with serial and part identification intact. Warranty
                    coverage is governed by {product.brand || "the manufacturer"}'s published
                    warranty terms (some commercial and residential equipment series require
                    installation by a qualified pool professional for extended coverage).
                  </p>
                </section>

                {/* 11. Shipping and Returns */}
                <section className="p-5 sm:p-6 rounded-2xl bg-surface border border-border/60 space-y-2.5">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                    <Truck className="size-4 text-emerald-600 shrink-0" />
                    <h2>Shipping & Return Policy</h2>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
                    <li>
                      <strong>Free Nationwide Shipping:</strong> $0.00 shipping across the
                      continental United States on parcel and LTL freight orders.
                    </li>
                    <li>
                      <strong>Dispatch Speed:</strong> In-stock orders placed before 2:00 PM CT
                      (Mon–Fri) process the same business day with 1–5 business day transit.
                    </li>
                    <li>
                      <strong>30-Day Returns:</strong> Unused, uninstalled items in original
                      factory packaging may be returned within 30 days of delivery. Contact{" "}
                      <a
                        href="mailto:sales@psws.us"
                        className="text-cyan-700 font-semibold hover:underline"
                      >
                        sales@psws.us
                      </a>{" "}
                      for an RMA number.
                    </li>
                  </ul>
                </section>

                {/* 15. Product FAQs */}
                <section className="p-5 sm:p-6 rounded-2xl bg-surface border border-border/60 space-y-3">
                  <h2 className="text-sm font-extrabold text-foreground">
                    {`Product FAQs — ${product.brand} ${product.partNumber || product.sku}`}
                  </h2>
                  <div className="space-y-3 text-xs">
                    <div className="pb-2.5 border-b border-border/40">
                      <h3 className="font-bold text-slate-900">
                        {`Is ${product.brand} ${product.partNumber || product.sku} a genuine OEM product?`}
                      </h3>
                      <p className="text-slate-600 mt-1 leading-relaxed">
                        {`Yes. Pool Supply Wholesalers supplies factory-new ${product.brand} equipment and replacement components identified by manufacturer model number ${product.partNumber || product.sku}.`}
                      </p>
                    </div>
                    <div className="pb-2.5 border-b border-border/40">
                      <h3 className="font-bold text-slate-900">
                        How do I confirm {product.sku} fits my existing pool system?
                      </h3>
                      <p className="text-slate-600 mt-1 leading-relaxed">
                        Compare part number {product.sku} against your equipment's exploded parts
                        diagram or call our technical desk at +1 (802) 265-0320 with your serial
                        number before ordering.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Can commercial accounts order {product.sku} in bulk or tax-exempt?
                      </h3>
                      <p className="text-slate-600 mt-1 leading-relaxed">
                        Yes. Contractors, service technicians, and aquatic facilities can request
                        volume quotes or Net-30 tax-exempt checkout via our{" "}
                        <Link to="/contact" className="text-cyan-700 font-semibold hover:underline">
                          Commercial Desk
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Reviews Section */}
            <section
              ref={reviewsEndRef}
              className="mt-14 sm:mt-20 pt-8 sm:pt-12 border-t border-border"
            >
              <div className="grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-10">
                {/* Ratings Summary */}
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    Customer Reviews
                  </h2>

                  <div className="mt-3 sm:mt-4 flex items-center gap-3">
                    {reviews.length > 0 ? (
                      <>
                        <div className="text-4xl sm:text-5xl font-black text-foreground">
                          {avgRating}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`size-3.5 ${i < Math.round(avgRating) ? "fill-[oklch(0.82_0.15_85)] text-[oklch(0.82_0.15_85)]" : "text-border"}`}
                              />
                            ))}
                          </div>
                          <div className="text-xs text-muted-foreground font-semibold">
                            {`${reviews.length} Verified ${reviews.length === 1 ? "Review" : "Reviews"}`}
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        No verified reviews yet for this SKU. Purchased this item? Be the first to share your installation feedback.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setWriteOpen(!writeOpen)}
                    className="mt-5 sm:mt-6 w-full py-2.5 rounded-full border border-border hover:border-foreground/20 hover:bg-surface font-semibold text-xs text-foreground transition-all active:scale-97"
                  >
                    Write a Review
                  </button>
                </div>

                {/* Review List & Form */}
                <div className="space-y-5 sm:space-y-6">
                  {successMsg && (
                    <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl text-xs sm:text-sm font-semibold">
                      {successMsg}
                    </div>
                  )}

                  {/* Review Form */}
                  {writeOpen && (
                    <motion.form
                      initial={{ opacity: 0, y: -15 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={handleAddReview}
                      className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-surface border border-border/80 space-y-4 overflow-hidden"
                    >
                      <h3 className="font-bold text-sm sm:text-base text-foreground">
                        Write a Customer Review
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Your Name
                          </span>
                          <input
                            type="text"
                            required
                            value={newAuthor}
                            onChange={(e) => setNewAuthor(e.target.value)}
                            placeholder="e.g. John D."
                            className="w-full h-10 px-3 rounded-xl border border-border bg-white text-xs focus:outline-none focus:border-primary transition"
                          />
                        </label>

                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                            Rating
                          </span>
                          <div className="flex items-center gap-1.5 h-10">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewRating(star)}
                                className="size-7 grid place-items-center hover:scale-110 transition"
                              >
                                <Star
                                  className={`size-5 sm:size-6 ${star <= newRating ? "fill-[oklch(0.82_0.15_85)] text-[oklch(0.82_0.15_85)]" : "text-border"}`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <label className="block">
                        <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                          Review Title
                        </span>
                        <input
                          type="text"
                          required
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Summarize your experience"
                          className="w-full h-10 px-3 rounded-xl border border-border bg-white text-xs focus:outline-none focus:border-primary transition"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                          Review details
                        </span>
                        <textarea
                          required
                          rows={4}
                          value={newContent}
                          onChange={(e) => setNewContent(e.target.value)}
                          placeholder="What did you like or dislike? How does it perform?"
                          className="w-full p-3 rounded-xl border border-border bg-white text-xs focus:outline-none focus:border-primary transition resize-none"
                        />
                      </label>

                      <div className="flex gap-3 justify-end">
                        <button
                          type="button"
                          onClick={() => setWriteOpen(false)}
                          className="px-4 py-2 rounded-full hover:bg-muted font-semibold text-xs text-muted-foreground transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-full bg-foreground text-background font-semibold text-xs hover:bg-[oklch(0.50_0.14_232)] hover:text-white transition"
                        >
                          Submit Review
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {/* Review Items */}
                  {reviews.length > 0 ? (
                    <div className="divide-y divide-border/50 space-y-4 sm:space-y-5">
                      {reviews.map((rev) => (
                        <div key={rev.id} className="pt-4 sm:pt-5 first:pt-0 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`size-3 ${i < rev.rating ? "fill-[oklch(0.82_0.15_85)] text-[oklch(0.82_0.15_85)]" : "text-border"}`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs font-bold text-foreground">
                                {rev.author}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">{rev.date}</span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-foreground">
                            {rev.title}
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {rev.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 sm:py-10 bg-surface rounded-2xl sm:rounded-3xl border border-dashed border-border p-5 sm:p-6">
                      <MessageSquare className="size-8 text-muted-foreground/45 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-muted-foreground">No reviews yet</p>
                      <p className="text-xs text-muted-foreground/75 mt-1">
                        Be the first to review this product!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Technical Sizing Guides & Brand Resources (SEO Silo & Reverse Flow) */}
            {contextLinks && contextLinks.cards.length > 0 && (
              <section className="mt-14 sm:mt-20 pt-8 sm:pt-12 border-t border-border">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs uppercase tracking-[0.25em] text-[oklch(0.50_0.14_232)] font-semibold flex items-center gap-1.5">
                      <BookOpen className="size-3.5" /> Technical Resources & Silo
                    </span>
                    <h2 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight">
                      Sizing Guides & {product?.brand || "Brand"} Technical Resources
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xl">
                      Review contractor sizing formulas, manufacturer comparisons, and complete {product?.brand || ""} catalogs for this {product?.category?.toLowerCase() || "equipment"}.
                    </p>
                  </div>

                  {/* Hub Links Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {contextLinks.brandCatUrl && (
                      <Link
                        to={contextLinks.brandCatUrl}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-bold text-cyan-800 hover:bg-cyan-100 transition shadow-2xs"
                      >
                        {`All ${product?.brand} ${product?.category}`}
                        <ArrowRight className="size-3" />
                      </Link>
                    )}
                    {contextLinks.brandUrl && (
                      <Link
                        to={contextLinks.brandUrl}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                      >
                        {product?.brand} Hub
                        <ArrowRight className="size-3" />
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {contextLinks.cards.map((card, idx) => (
                    <Link
                      key={idx}
                      to={card.url}
                      className="group p-5 rounded-2xl bg-surface border border-border hover:border-cyan-400 hover:shadow-xs transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 uppercase tracking-wider mb-2">
                          {card.type === "guide" && <BookOpen className="size-3.5" />}
                          {card.type === "comparison" && <Scale className="size-3.5" />}
                          {card.type === "article" && <Sparkles className="size-3.5" />}
                          {card.tag}
                        </div>
                        <h3 className="font-bold text-sm text-foreground group-hover:text-cyan-600 transition leading-snug">
                          {card.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-2 leading-relaxed line-clamp-2">
                          {card.desc}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-border/60 flex items-center text-xs font-bold text-cyan-600 group-hover:translate-x-0.5 transition-transform gap-1">
                        Read Technical Guide <ArrowRight className="size-3" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 12 & 13. Related Replacement Parts & Related Equipment */}
            {related.length > 0 && (
              <section className="mt-16 sm:mt-24 pt-8 sm:pt-12 border-t border-border">
                <span className="text-xs uppercase tracking-[0.25em] text-[oklch(0.50_0.14_232)] font-semibold">
                  Compatible & Related Equipment
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
                  Related {product.brand} & {product.category} Products
                </h2>

                <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
                  {related.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              </section>
            )}

            {relatedAccessories.length > 0 && (
              <section className="mt-12 sm:mt-16 pt-8 border-t border-border">
                <span className="text-xs uppercase tracking-[0.25em] text-[oklch(0.50_0.14_232)] font-semibold">
                  Parts & Accessories
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight">
                  Related Replacement Parts & Accessories
                </h2>

                <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
                  {relatedAccessories.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
