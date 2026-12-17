import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { connectDB } from "../db";
import { Product } from "../products";
import { products as defaultProducts } from "../default-products";

import { ObjectId } from "mongodb";
import { sendNewReviewAdminNotification } from "../mailer";

function toQueryId(id: string): any {
  try {
    return new ObjectId(id);
  } catch {
    return id;
  }
}

/**
 * Maps any category slug (including Phase 5 specialized SEO category landing pages)
 * to an accurate MongoDB filter query.
 */
function buildCategoryMongoFilter(rawSlug?: string): any {
  if (!rawSlug || rawSlug.toLowerCase() === "all") return {};
  const slug = rawSlug.toLowerCase().trim();

  const SPECIALIZED_MAP: Record<string, any> = {
    "commercial-pool-pumps": {
      category: { $regex: /^pumps$/i },
    },
    "variable-speed-pool-pumps": {
      category: { $regex: /^pumps$/i },
      $or: [
        { name: { $regex: /variable|vs|intelliflo|tristar|superflo|whisperflo|flopro|max-e-pro|pump/i } },
        { description: { $regex: /variable speed|vsf|vsp/i } },
      ],
    },
    "pool-pump-motors": {
      $or: [
        { category: { $regex: /^motors$/i } },
        {
          category: { $regex: /^pumps$/i },
          name: { $regex: /motor|impeller|seal|drive|keypad|almond/i },
        },
      ],
    },
    "pool-heaters": {
      category: { $regex: /^(heaters|electric heat pumps)$/i },
    },
    "gas-pool-heaters": {
      category: { $regex: /^heaters$/i },
    },
    "pool-heat-pumps": {
      $or: [
        { category: { $regex: /^electric heat pumps$/i } },
        {
          category: { $regex: /^heaters$/i },
          name: { $regex: /heat pump|ultratemp|thermaflo|electric|titanium/i },
        },
      ],
    },
    "commercial-pool-filters": {
      category: { $regex: /^filters$/i },
    },
    "cartridge-pool-filters": {
      category: { $regex: /^filters$/i },
      $or: [
        { name: { $regex: /cartridge|clean|swimclear|star|element|pleatco|filter/i } },
        { description: { $regex: /cartridge/i } },
      ],
    },
    "de-pool-filters": {
      category: { $regex: /^filters$/i },
      $or: [
        { name: { $regex: /d\.?e\.?|diatomaceous|fns|grid|quad|dev|manifold|filter/i } },
        { description: { $regex: /d\.?e\.?|diatomaceous/i } },
      ],
    },
    "pool-lights": {
      category: { $regex: /^lights$/i },
    },
    "led-pool-lights": {
      category: { $regex: /^lights$/i },
    },
    "pool-automation-systems": {
      category: { $regex: /^automation$/i },
    },
    "salt-chlorine-generators": {
      category: { $regex: /^(salt systems|chlorine feeders)$/i },
    },
    "robotic-pool-cleaners": {
      category: { $regex: /^cleaners$/i },
    },
    "pool-chemicals": {
      category: { $regex: /^(chemicals|balancers|algaecides|cal-hypo|dichlor)$/i },
    },
    "pool-plumbing-and-parts": {
      category: { $regex: /^(plumbing|parts & hardware)$/i },
    },
    "pool-safety-equipment": {
      category: { $regex: /^(ladders and rails|safety & accessibility|deck products)$/i },
    },
  };

  if (SPECIALIZED_MAP[slug]) {
    return SPECIALIZED_MAP[slug];
  }

  const baseName = slug
    .replace(/^pool-/, "")
    .replace(/-systems?$/, "")
    .trim();
  const variants = Array.from(
    new Set(
      [
        slug.replace(/-/g, " "),
        slug.replace(/-and-/g, " & ").replace(/-/g, " "),
        slug.replace(/-/g, " & "),
        slug.replace(/-or-/g, " / ").replace(/-/g, " "),
        slug,
        baseName,
        baseName.replace(/-/g, " "),
      ].filter(Boolean),
    ),
  );
  const escaped = variants.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const catRegex = new RegExp(escaped.join("|"), "i");
  return {
    $or: [
      { category: { $regex: catRegex } },
      { parentCategory: { $regex: catRegex } },
      { subCategory: { $regex: catRegex } },
    ],
  };
}

// Builds a regex that tolerates optional separators between every character, so
// "PLPS4" matches "PL-PS-4" and "6614LDG" matches "6614-LDG" (and vice versa).
function buildFlexiblePartRegex(str: string): RegExp | null {
  if (!str) return null;
  const clean = str.replace(/^(sku:|part:|#)/i, "").trim();
  const alnum = clean.replace(/[^a-zA-Z0-9]/g, "");
  if (alnum.length < 2 || alnum.length > 30) return null;
  return new RegExp(alnum.split("").join("[-_\\s./]?"), "i");
}

function partNumberOf(product: any): string {
  return (
    product?.partNumber ||
    product?.specs?.["Part Number"] ||
    product?.specs?.["Official SKU / Part Number"] ||
    product?.specs?.["Official SKU"] ||
    ""
  ).toString();
}

// Relevance score: exact SKU / Part # first, then prefix, then substring, then name/brand.
function scoreProductMatch(product: any, queryStr: string): number {
  if (!product || !queryStr) return 0;
  const q = queryStr.trim().toLowerCase();
  const qAlnum = q.replace(/[^a-z0-9]/g, "");
  const sku = (product.sku || "").toLowerCase();
  const part = partNumberOf(product).toLowerCase();
  const skuAlnum = sku.replace(/[^a-z0-9]/g, "");
  const partAlnum = part.replace(/[^a-z0-9]/g, "");
  const name = (`${product.displayName || ""} ${product.name || ""}`).toLowerCase();
  const brand = (product.brand || "").toLowerCase();

  let score = 0;
  if (sku === q || part === q) score += 1000;
  else if (qAlnum && (skuAlnum === qAlnum || partAlnum === qAlnum)) score += 850;
  else if (sku.startsWith(q) || part.startsWith(q)) score += 600;
  else if (qAlnum && (skuAlnum.startsWith(qAlnum) || partAlnum.startsWith(qAlnum))) score += 450;
  else if (sku.includes(q) || part.includes(q)) score += 300;
  else if (qAlnum && (skuAlnum.includes(qAlnum) || partAlnum.includes(qAlnum))) score += 200;

  if (brand === q) score += 150;
  else if (brand.includes(q)) score += 50;

  if (name.includes(q)) score += 100;
  else score += q.split(/\s+/).filter((t) => t && name.includes(t)).length * 20;

  return score;
}

export const getProductsDb = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        limit: z.number().optional(),
        category: z.string().optional(),
        ids: z.array(z.string()).optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) {
        return { success: false, products: [] };
      }
      const productsCol = db.collection("products");

      const limit = data?.limit || 200;
      let query: any = {};

      if (data?.ids && data.ids.length > 0) {
        const queryIds = data.ids.map(toQueryId);
        const skus = data.ids.map((s) => s.replace(/^p-/, "").toUpperCase());
        query = {
          $or: [{ id: { $in: data.ids } }, { _id: { $in: queryIds } }, { sku: { $in: skus } }],
        };
      } else if (data?.category && data.category !== "all") {
        query = buildCategoryMongoFilter(data.category);
      }

      const rawProducts = await productsCol.find(query).limit(limit).toArray();

      const formatted = rawProducts.map((p: any) => {
        const { _id, ...rest } = p;
        const item = { ...rest, id: p.id || _id?.toString() };
        if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
          item.img = "/assets/commingsoon.png";
        }
        const rawPrice = Number(item.price) || 0;
        const rawSale =
          item.salePrice != null && Number(item.salePrice) > 0 ? Number(item.salePrice) : undefined;
        if (rawSale) {
          item.wholesalePrice = rawPrice;
          item.salePrice = rawSale;
          item.price = rawSale;
        }
        return item as unknown as Product;
      });

      return { success: true, products: formatted };
    } catch (e: any) {
      console.error("Failed to fetch products from DB:", e);
      return { success: false, error: "Failed to load products from database." };
    }
  });

// ── Get Single Product by ID or SKU ──────────────────────────────────────
export const getProductByIdDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    try {
      const rawId = data.id?.trim();
      if (!rawId) return { success: false, product: null };

      let cleanId = "";
      try {
        cleanId = decodeURIComponent(rawId).trim();
      } catch {
        cleanId = rawId;
      }

      try {
        const db = await connectDB();
        if (db) {
          const productsCol = db.collection("products");

          const orConditions: any[] = [
            { id: cleanId },
            { _id: cleanId as any },
            { sku: cleanId },
            { partNumber: cleanId },
          ];

          if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
            orConditions.push({ _id: new ObjectId(cleanId) });
          }

          const escaped = cleanId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          orConditions.push({ id: { $regex: new RegExp(`^${escaped}$`, "i") } });
          orConditions.push({ sku: { $regex: new RegExp(`^${escaped}$`, "i") } });
          orConditions.push({ partNumber: { $regex: new RegExp(`^${escaped}$`, "i") } });

          // If cleanId starts with "p-", also match without prefix or extracted SKU
          if (cleanId.startsWith("p-")) {
            const stripped = cleanId.replace(/^p-/, "");
            orConditions.push({ id: stripped });
            orConditions.push({ sku: stripped });

            // Extract the core SKU before any timestamp suffix like -1788796206410-2522
            const withoutTimestamps = stripped.replace(/-\d{10,}.*$/, "");
            if (withoutTimestamps && withoutTimestamps !== stripped) {
              const escCore = withoutTimestamps.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              orConditions.push({ id: `p-${withoutTimestamps}` });
              orConditions.push({ id: withoutTimestamps });
              orConditions.push({ sku: withoutTimestamps });
              orConditions.push({ sku: { $regex: new RegExp(`^${escCore}$`, "i") } });
            }

            const parts = cleanId.split("-");
            if (parts.length >= 2) {
              const skuPart = parts.slice(1, parts.length - 1).join("-");
              if (skuPart) {
                const escSku = skuPart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                orConditions.push({ sku: skuPart });
                orConditions.push({ sku: { $regex: new RegExp(`^${escSku}$`, "i") } });
              }
              if (parts[1]) {
                const escFirst = parts[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                orConditions.push({ id: `p-${parts[1]}` });
                orConditions.push({ id: parts[1] });
                orConditions.push({ sku: parts[1] });
                orConditions.push({ sku: { $regex: new RegExp(`^${escFirst}$`, "i") } });
              }
            }
          }

          let raw = await productsCol.findOne({
            $or: [{ _id: cleanId as any }, { id: cleanId }],
          });
          if (!raw) {
            raw = await productsCol.findOne({ $or: orConditions });
          }
          if (raw) {
            const { _id, ...rest } = raw as any;
            const item = { ...rest, id: rest.id || _id?.toString() };
            if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
              item.img = "/assets/commingsoon.png";
            }
            const rawPrice = Number(item.price) || 0;
            const rawSale =
              item.salePrice != null && Number(item.salePrice) > 0
                ? Number(item.salePrice)
                : undefined;
            if (rawSale) {
              item.wholesalePrice = rawPrice;
              item.salePrice = rawSale;
              item.price = rawSale;
            }
            return { success: true, product: item as unknown as Product };
          }
        }
      } catch (dbErr) {
        console.error("DB error in getProductByIdDb:", dbErr);
      }

      return { success: false, product: null };
    } catch (e: any) {
      console.error("Failed to fetch product by ID:", e);
      return { success: false, product: null };
    }
  });

// ── Get Category Brands for Filter Sidebar ───────────────────────────────
export const getShopCategoryBrandsDb = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        category: z.string().optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, brands: [] };

      const productsCol = db.collection("products");
      let query: any = {};

      if (data?.category && data.category.toLowerCase() !== "all") {
        query = buildCategoryMongoFilter(data.category);
      }

      const distinctBrands = await productsCol.distinct("brand", query);
      const cleanBrands = distinctBrands
        .filter(
          (b): b is string =>
            typeof b === "string" && b.trim().length > 0 && b.toLowerCase() !== "generic",
        )
        .map((b) => b.trim())
        .sort((a, b) => a.localeCompare(b));

      return { success: true, brands: cleanBrands };
    } catch (e: any) {
      console.error("Failed to fetch category brands:", e);
      return { success: false, brands: [] };
    }
  });

// ── Category Product Counts Query (for Homepage Best Seller Categories) ───────
export const getCategoryCountsDb = createServerFn({ method: "POST" }).handler(async () => {
  // Verified fallback counts from product catalog
  const fallbackCounts: Record<string, number> = {
    "pool-pumps": 0,
    "pool-heaters": 0,
    "pool-lights": 0,
    "pool-filters": 0,
    "pool-cleaners": 0,
    "automation-systems": 0,
  };

  try {
    const db = await connectDB();
    if (!db) {
      return { success: true, counts: fallbackCounts };
    }

    const productsCol = db.collection("products");
    const baseSlugs = [
      "pool-pumps",
      "pool-heaters",
      "pool-lights",
      "pool-filters",
      "pool-cleaners",
      "automation-systems",
    ];

    const counts: Record<string, number> = {};

    await Promise.all(
      baseSlugs.map(async (slug) => {
        const baseName = slug
          .replace(/^pool-/, "")
          .replace(/-systems?$/, "")
          .trim();
        const variants = Array.from(
          new Set(
            [
              slug.replace(/-/g, " "),
              slug.replace(/-and-/g, " & ").replace(/-/g, " "),
              slug.replace(/-/g, " & "),
              slug,
              baseName,
              baseName.replace(/-/g, " "),
            ].filter(Boolean),
          ),
        );
        const escaped = variants.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        const catRegex = new RegExp(escaped.join("|"), "i");

        const dbCount = await productsCol.countDocuments({
          $or: [
            { category: { $regex: catRegex } },
            { parentCategory: { $regex: catRegex } },
            { subCategory: { $regex: catRegex } },
          ],
        });

        counts[slug] = dbCount > 0 ? dbCount : fallbackCounts[slug] || 0;
      }),
    );

    return { success: true, counts };
  } catch (e: any) {
    console.error("Failed to fetch category counts from DB:", e);
    return { success: true, counts: fallbackCounts };
  }
});

// ── Server-Side Paginated Shop Query (replaces client-side limit hack) ────
export const getShopProductsPagedDb = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        page: z.number().optional(),
        limit: z.number().optional(),
        category: z.string().optional(),
        search: z.string().optional(),
        sort: z.enum(["rating-desc", "price-asc", "price-desc", "name-asc"]).optional(),
        brand: z.string().optional(),
        brands: z.array(z.string()).optional(),
        inStockOnly: z.boolean().optional(),
        facets: z.array(z.string()).optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, products: [], total: 0 };

      const productsCol = db.collection("products");
      const page = Math.max(1, data?.page || 1);
      const limit = Math.min(data?.limit || 35, 100);
      const skip = (page - 1) * limit;

      // ── Build query ──────────────────────────────────────────────────────
      const conditions: any[] = [];

      // Category filter
      if (data?.category && data.category.toLowerCase() !== "all") {
        conditions.push(buildCategoryMongoFilter(data.category));
      }

      // Full-text search (including Part Numbers & SKUs)
      if (data?.search && data.search.trim()) {
        const rawSearch = data.search.trim();
        const flexSearchReg = buildFlexiblePartRegex(rawSearch);
        const terms = rawSearch.split(/\s+/).filter(Boolean);
        for (const term of terms) {
          const tReg = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
          const termFlex = buildFlexiblePartRegex(term);
          const orClauses: any[] = [
            { name: { $regex: tReg } },
            { displayName: { $regex: tReg } },
            { sku: { $regex: tReg } },
            { brand: { $regex: tReg } },
            { category: { $regex: tReg } },
            { description: { $regex: tReg } },
            { details: { $regex: tReg } },
            { seoKeywords: { $regex: tReg } },
            { partNumber: { $regex: tReg } },
            { "specs.Official SKU": { $regex: tReg } },
            { "specs.Official SKU / Part Number": { $regex: tReg } },
            { "specs.Part Number": { $regex: tReg } },
          ];
          for (const flex of [termFlex, flexSearchReg]) {
            if (!flex) continue;
            orClauses.push(
              { sku: { $regex: flex } },
              { partNumber: { $regex: flex } },
              { "specs.Official SKU": { $regex: flex } },
              { "specs.Official SKU / Part Number": { $regex: flex } },
              { "specs.Part Number": { $regex: flex } },
            );
          }
          conditions.push({ $or: orClauses });
        }
      }

      // Equipment Specification Facet Filter (Step 3)
      if (data?.facets && data.facets.length > 0) {
        for (const facet of data.facets) {
          const fReg = new RegExp(facet.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
          conditions.push({
            $or: [
              { name: { $regex: fReg } },
              { details: { $regex: fReg } },
              { description: { $regex: fReg } },
              { seoKeywords: { $regex: fReg } },
              { "specs.Horsepower": { $regex: fReg } },
              { "specs.Speed": { $regex: fReg } },
              { "specs.Fuel Type": { $regex: fReg } },
              { "specs.Type": { $regex: fReg } },
              { "specs.Voltage": { $regex: fReg } },
              { "specs.Capacity": { $regex: fReg } },
              { "specs.Pipe Size": { $regex: fReg } },
              { "specs.Filter Type": { $regex: fReg } },
            ],
          });
        }
      }

      // Brand filter (supports array of brands or single brand)
      if (data?.brands && data.brands.length > 0) {
        const brandRegexes = data.brands.map(
          (b) => new RegExp(`^${b.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
        );
        conditions.push({ brand: { $in: brandRegexes } });
      } else if (data?.brand && data.brand.trim()) {
        const bReg = new RegExp(
          `^${data.brand.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i",
        );
        conditions.push({ brand: { $regex: bReg } });
      }

      // In-stock filter
      if (data?.inStockOnly) {
        conditions.push({ stock: { $gt: 0 } });
      }

      const query = conditions.length > 0 ? { $and: conditions } : {};

      // ── Sort ─────────────────────────────────────────────────────────────
      let sortObj: any = { rating: -1 };
      if (data?.sort === "price-asc") sortObj = { price: 1 };
      else if (data?.sort === "price-desc") sortObj = { price: -1 };
      else if (data?.sort === "name-asc") sortObj = { name: 1 };

      // ── Projection: only fields needed by ProductCard ─────────────────
      const projection = {
        name: 1,
        displayName: 1,
        sku: 1,
        partNumber: 1,
        brand: 1,
        price: 1,
        salePrice: 1,
        msrp: 1,
        rating: 1,
        img: 1,
        category: 1,
        parentCategory: 1,
        subCategory: 1,
        stock: 1,
        id: 1,
        details: 1,
        seoKeywords: 1,
        productSize: 1,
      };

      const [rawProducts, total] = await Promise.all([
        productsCol.find(query, { projection }).sort(sortObj).skip(skip).limit(limit).toArray(),
        productsCol.countDocuments(query),
      ]);

      const formatted = rawProducts.map((p: any) => {
        const { _id, ...rest } = p;
        const item = { ...rest, id: p.id || _id?.toString() };
        if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
          item.img = "/assets/commingsoon.png";
        }
        const rawPrice = Number(item.price) || 0;
        const rawSale =
          item.salePrice != null && Number(item.salePrice) > 0 ? Number(item.salePrice) : undefined;
        if (rawSale) {
          item.wholesalePrice = rawPrice;
          item.salePrice = rawSale;
          item.price = rawSale;
        }
        return item as unknown as Product;
      });

      return {
        success: true,
        products: formatted,
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      };
    } catch (e: any) {
      console.error("Failed to fetch paged shop products:", e);
      return { success: false, products: [], total: 0, error: "Failed to load products." };
    }
  });

export const getAllProductsAdminDb = createServerFn({ method: "POST" })
  .inputValidator(
    z
      .object({
        page: z.number().optional(),
        limit: z.number().optional(),
        search: z.string().optional(),
        category: z.string().optional(),
        stockFilter: z.enum(["all", "zero", "low", "in_stock"]).optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) {
        return {
          success: false,
          products: [],
          total: 0,
          stockCounts: { total: 0, zero: 0, low: 0, inStock: 0 },
        };
      }
      const productsCol = db.collection("products");

      const page = data?.page || 1;
      const limit = Math.min(data?.limit || 100, 200); // max 200 per page
      const skip = (page - 1) * limit;

      // Build query filter
      let query: any = {};
      if (data?.search && data.search.trim()) {
        const regex = new RegExp(data.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query = {
          $or: [
            { name: { $regex: regex } },
            { displayName: { $regex: regex } },
            { sku: { $regex: regex } },
            { partNumber: { $regex: regex } },
            { brand: { $regex: regex } },
            { category: { $regex: regex } },
          ],
        };
      }
      if (data?.category && data.category !== "all") {
        const catRegex = new RegExp(data.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query = {
          ...query,
          $or: [
            { category: { $regex: catRegex } },
            { parentCategory: { $regex: catRegex } },
            { subCategory: { $regex: catRegex } },
          ],
        };
      }

      // Stock status filter
      if (data?.stockFilter === "zero") {
        query = {
          ...query,
          $or: [
            { stock: 0 },
            { stock: { $lte: 0 } },
            { stock: null },
            { stock: { $exists: false } },
          ],
        };
      } else if (data?.stockFilter === "low") {
        query = {
          ...query,
          stock: { $gt: 0, $lt: 10 },
        };
      } else if (data?.stockFilter === "in_stock") {
        query = {
          ...query,
          stock: { $gte: 10 },
        };
      }

      const [rawProducts, total, zeroCount, lowCount, inStockCount, totalCatalog] = await Promise.all([
        productsCol
          .find(query, {
            projection: {
              name: 1,
              displayName: 1,
              sku: 1,
              partNumber: 1,
              brand: 1,
              price: 1,
              salePrice: 1,
              msrp: 1,
              stock: 1,
              img: 1,
              image: 1,
              category: 1,
              parentCategory: 1,
              subCategory: 1,
              id: 1,
              details: 1,
              description: 1,
              seoKeywords: 1,
              rawSpecifications: 1,
              specs: 1,
              reviews: 1,
              productSize: 1,
            },
          })
          .sort({ name: 1 })
          .skip(skip)
          .limit(limit)
          .toArray(),
        productsCol.countDocuments(query),
        productsCol.countDocuments({
          $or: [{ stock: 0 }, { stock: { $lte: 0 } }, { stock: null }, { stock: { $exists: false } }],
        }),
        productsCol.countDocuments({ stock: { $gt: 0, $lt: 10 } }),
        productsCol.countDocuments({ stock: { $gte: 10 } }),
        productsCol.countDocuments({}),
      ]);

      const formatted = rawProducts.map((p: any) => {
        const { _id, ...rest } = p;
        const item = { ...rest, id: p.id || _id?.toString() };
        if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
          item.img = "/assets/commingsoon.png";
        }
        return item as unknown as Product;
      });

      return {
        success: true,
        products: formatted,
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        stockCounts: {
          total: totalCatalog,
          zero: zeroCount,
          low: lowCount,
          inStock: inStockCount,
        },
      };
    } catch (e: any) {
      console.error("Failed to fetch all admin products from DB:", e);
      return {
        success: false,
        error: "Failed to load all admin products from database.",
        products: [],
        total: 0,
        stockCounts: { total: 0, zero: 0, low: 0, inStock: 0 },
      };
    }
  });

export const getAllProductsForExportDb = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const db = await connectDB();
    if (!db) {
      return { success: true, products: [] };
    }
    const productsCol = db.collection("products");
    const rawProducts = await productsCol.find({}).sort({ name: 1 }).toArray();

    if (!rawProducts || rawProducts.length === 0) {
      return { success: true, products: [] };
    }

    const formatted = rawProducts.map((p: any) => {
      const { _id, ...rest } = p;
      const item = { ...rest, id: p.id || _id?.toString() };
      if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
        item.img = "/assets/commingsoon.png";
      }
      return item as unknown as Product;
    });

    return { success: true, products: formatted };
  } catch (e: any) {
    console.error("Failed to fetch all products for export from DB:", e);
    return { success: true, products: [] };
  }
});

export const searchProductsDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ query: z.string() }))
  .handler(async ({ data }) => {
    try {
      const queryStr = data.query.trim();
      if (!queryStr) {
        return { success: true, products: [] };
      }

      const terms = queryStr.split(/\s+/).filter(Boolean);
      const escapedTerms = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const flexSearchReg = buildFlexiblePartRegex(queryStr);

      let formatted: Product[] = [];

      try {
        const db = await connectDB();
        if (!db) return { success: true, products: [] };
        const productsCol = db.collection("products");

        const andConditions = escapedTerms.map((term) => {
          const regex = new RegExp(term, "i");
          const termFlex = buildFlexiblePartRegex(term);
          const orList: any[] = [
            { name: { $regex: regex } },
            { displayName: { $regex: regex } },
            { brand: { $regex: regex } },
            { sku: { $regex: regex } },
            { category: { $regex: regex } },
            { parentCategory: { $regex: regex } },
            { subCategory: { $regex: regex } },
            { description: { $regex: regex } },
            { details: { $regex: regex } },
            { seoKeywords: { $regex: regex } },
            { productSize: { $regex: regex } },
            { partNumber: { $regex: regex } },
            { "specs.Manufacturer / Brand": { $regex: regex } },
            { "specs.Official SKU": { $regex: regex } },
            { "specs.Official SKU / Part Number": { $regex: regex } },
            { "specs.Part Number": { $regex: regex } },
            { "specs.Specific Features": { $regex: regex } },
            { "specs.Compatibility": { $regex: regex } },
            { "specs.Horsepower": { $regex: regex } },
            { "specs.Capacity": { $regex: regex } },
            { "specs.Capacity (BTU)": { $regex: regex } },
            { "specs.Voltage": { $regex: regex } },
            { "specs.Filter Area": { $regex: regex } },
          ];
          if (termFlex) {
            orList.push(
              { sku: { $regex: termFlex } },
              { partNumber: { $regex: termFlex } },
              { "specs.Official SKU": { $regex: termFlex } },
              { "specs.Official SKU / Part Number": { $regex: termFlex } },
              { "specs.Part Number": { $regex: termFlex } },
            );
          }
          return { $or: orList };
        });

        // Standard multi-term match OR a dash/space-tolerant part number match on the whole query
        const mongoQuery: any = flexSearchReg
          ? {
              $or: [
                { $and: andConditions },
                { sku: { $regex: flexSearchReg } },
                { partNumber: { $regex: flexSearchReg } },
                { "specs.Official SKU": { $regex: flexSearchReg } },
                { "specs.Official SKU / Part Number": { $regex: flexSearchReg } },
                { "specs.Part Number": { $regex: flexSearchReg } },
              ],
            }
          : { $and: andConditions };

        const matched = await productsCol.find(mongoQuery).limit(50).toArray();

        formatted = matched.map((p: any) => {
          const { _id, ...rest } = p;
          const item = { ...rest, id: p.id || _id?.toString() };
          if (!item.img || typeof item.img !== "string" || !item.img.startsWith("http")) {
            item.img = "/assets/commingsoon.png";
          }
          const rawPrice = Number(item.price) || 0;
          const rawSale =
            item.salePrice != null && Number(item.salePrice) > 0
              ? Number(item.salePrice)
              : undefined;
          if (rawSale) {
            item.wholesalePrice = rawPrice;
            item.salePrice = rawSale;
            item.price = rawSale;
          }
          return item as unknown as Product;
        });

        // Exact SKU / Part # matches always rank first
        formatted.sort((a, b) => scoreProductMatch(b, queryStr) - scoreProductMatch(a, queryStr));
        formatted = formatted.slice(0, 24);
      } catch (dbErr) {
        console.error("DB Search failed:", dbErr);
      }

      return { success: true, products: formatted };
    } catch (e: any) {
      console.error("Search failed in DB:", e);
      return { success: false, error: "Search failed." };
    }
  });

export const saveProductDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ product: z.any() }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db)
        return { success: false, error: "Database unavailable. Please check MongoDB connection." };
      const productsCol = db.collection("products");

      const product = { ...data.product };
      if (!product.id) {
        product.id = `p-${(product.sku || "prod").toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;
      }
      product.price = Number(product.price) || 0;
      if (
        product.salePrice !== undefined &&
        product.salePrice !== null &&
        product.salePrice !== ""
      ) {
        product.salePrice = Number(product.salePrice);
      } else {
        delete product.salePrice;
      }
      product.msrp = Number(product.msrp || product.price) || product.price;
      product.stock = Number(product.stock) || 0;
      product.rating = Number(product.rating) || 5.0;
      product.productSize = product.productSize ? String(product.productSize).trim() : "";
      product.partNumber = product.partNumber ? String(product.partNumber).trim() : "";

      const queryId = toQueryId(product.id);
      const doc = { ...product, _id: queryId };

      // Look up existing product by queryId or id or sku
      const existing = await productsCol.findOne({
        $or: [{ _id: queryId }, { id: product.id }, { _id: product.id as any }],
      });

      if (existing) {
        await productsCol.replaceOne({ _id: existing._id }, { ...product, _id: existing._id });
      } else {
        await productsCol.insertOne(doc);
      }

      return { success: true, id: product.id };
    } catch (e: any) {
      console.error("Failed to save product to DB:", e);
      return { success: false, error: e.message || "Failed to save product to database." };
    }
  });

export const bulkSaveProductsDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ products: z.array(z.any()) }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const operations = data.products.map((p) => {
        const product = { ...p };
        if (!product.id) {
          product.id = `p-${(product.sku || "prod").toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;
        }
        product.productSize = product.productSize ? String(product.productSize).trim() : "";
        if (
          product.salePrice !== undefined &&
          product.salePrice !== null &&
          product.salePrice !== ""
        ) {
          product.salePrice = Number(product.salePrice);
        }
        const queryId = toQueryId(product.id);
        const doc = { ...product, _id: queryId };
        return {
          replaceOne: {
            filter: { _id: queryId },
            replacement: doc,
            upsert: true,
          },
        };
      });

      const res = await productsCol.bulkWrite(operations);
      return { success: true, count: (res.upsertedCount || 0) + (res.modifiedCount || 0) };
    } catch (e: any) {
      console.error("Failed to bulk save products to DB:", e);
      return { success: false, error: "Failed to bulk save products to database." };
    }
  });

export const bulkAdjustPricesDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      scope: z.enum(["all", "category", "size", "selected"]),
      category: z.string().optional(),
      productSize: z.string().optional(),
      selectedIds: z.array(z.string()).optional(),
      mode: z.enum(["percent_increase", "percent_decrease", "fixed_increase", "fixed_decrease"]),
      value: z.number().min(0),
      adjustMsrp: z.boolean().default(true),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      let filter: any = {};
      if (data.scope === "selected" && data.selectedIds && data.selectedIds.length > 0) {
        const queryIds = data.selectedIds.map(toQueryId);
        filter = {
          $or: [{ _id: { $in: queryIds } }, { id: { $in: data.selectedIds } }],
        };
      } else if (data.scope === "size" && data.productSize) {
        const cleanSize = data.productSize.trim();
        filter = {
          productSize: {
            $regex: new RegExp(`(^|\\b)${cleanSize.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
          },
        };
      } else if (data.scope === "category" && data.category && data.category !== "all") {
        const catRegex = new RegExp(
          `^${data.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i",
        );
        filter = {
          $or: [
            { category: { $regex: catRegex } },
            { parentCategory: { $regex: catRegex } },
            { subCategory: { $regex: catRegex } },
          ],
        };
      }

      // Find all matching products in the database
      const matching = await productsCol
        .find(filter, { projection: { id: 1, _id: 1, price: 1, salePrice: 1, msrp: 1 } })
        .toArray();

      if (!matching || matching.length === 0) {
        return { success: true, count: 0 };
      }

      const val = Math.max(0, data.value);
      const operations = matching.map((p) => {
        const currentPrice = Number(p.price) || 0;
        const currentMsrp = Number(p.msrp || p.price) || currentPrice;
        let newPrice = currentPrice;
        let newMsrp = currentMsrp;

        if (data.mode === "percent_increase") {
          newPrice = currentPrice * (1 + val / 100);
          newMsrp = currentMsrp * (1 + val / 100);
        } else if (data.mode === "percent_decrease") {
          newPrice = Math.max(0.01, currentPrice * (1 - val / 100));
          newMsrp = Math.max(0.01, currentMsrp * (1 - val / 100));
        } else if (data.mode === "fixed_increase") {
          newPrice = currentPrice + val;
          newMsrp = currentMsrp + val;
        } else if (data.mode === "fixed_decrease") {
          newPrice = Math.max(0.01, currentPrice - val);
          newMsrp = Math.max(0.01, currentMsrp - val);
        }

        newPrice = Math.round(newPrice * 100) / 100;
        newMsrp = Math.round(newMsrp * 100) / 100;

        const updateDoc: any = { salePrice: newPrice };
        if (data.adjustMsrp) {
          updateDoc.msrp = newMsrp;
        }

        return {
          updateOne: {
            filter: { _id: p._id },
            update: { $set: updateDoc },
          },
        };
      });

      let modifiedTotal = 0;
      const BATCH_SIZE = 1000;
      for (let i = 0; i < operations.length; i += BATCH_SIZE) {
        const batch = operations.slice(i, i + BATCH_SIZE);
        const res = await productsCol.bulkWrite(batch, { ordered: false });
        modifiedTotal += res.modifiedCount || 0;
      }

      return { success: true, count: modifiedTotal };
    } catch (e: any) {
      console.error("Failed in bulkAdjustPricesDb:", e);
      return { success: false, error: e.message || "Failed to adjust prices" };
    }
  });

export const deleteProductDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const queryId = toQueryId(data.id);
      await productsCol.deleteOne({
        $or: [{ _id: queryId }, { id: data.id }, { _id: data.id as any }],
      });
      return { success: true };
    } catch (e: any) {
      console.error("Failed to delete product from DB:", e);
      return { success: false, error: "Failed to delete product from database." };
    }
  });

export const bulkDeleteProductsDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ids: z.array(z.string()) }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const queryIds = data.ids.map((id) => toQueryId(id));
      const res = await productsCol.deleteMany({ _id: { $in: queryIds } });
      return { success: true, count: res.deletedCount };
    } catch (e: any) {
      console.error("Failed to bulk delete products from DB:", e);
      return { success: false, error: "Failed to bulk delete products from database." };
    }
  });

export const bulkUpdateStockDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      ids: z.array(z.string()).optional(),
      scope: z.enum(["selected", "zero_stock", "all"]).optional(),
      stock: z.number().int().min(0),
      mode: z.enum(["set", "increase"]).optional(),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const targetStock = Math.max(0, Math.floor(data.stock));
      const mode = data.mode || "set";
      const scope = data.scope || "selected";

      let filter: any = {};
      if (scope === "zero_stock") {
        filter = {
          $or: [
            { stock: 0 },
            { stock: { $lte: 0 } },
            { stock: null },
            { stock: { $exists: false } },
          ],
        };
      } else if (scope === "all") {
        filter = {};
      } else {
        const ids = data.ids || [];
        if (ids.length === 0) {
          return { success: false, error: "No products selected to update." };
        }
        const orConditions: any[] = [
          { id: { $in: ids } },
          { sku: { $in: ids } },
          { _id: { $in: ids as any } },
        ];
        const validObjIds = ids
          .filter((id) => ObjectId.isValid(id) && String(new ObjectId(id)) === id)
          .map((id) => new ObjectId(id));
        if (validObjIds.length > 0) {
          orConditions.push({ _id: { $in: validObjIds } });
        }
        filter = { $or: orConditions };
      }

      let updateOp: any;
      if (mode === "increase") {
        updateOp = {
          $inc: { stock: targetStock },
          $set: { updatedAt: new Date().toISOString() },
        };
      } else {
        updateOp = {
          $set: { stock: targetStock, updatedAt: new Date().toISOString() },
        };
      }

      const res = await productsCol.updateMany(filter, updateOp);
      return {
        success: true,
        count: res.modifiedCount ?? res.matchedCount ?? 0,
        stock: targetStock,
      };
    } catch (e: any) {
      console.error("Failed in bulkUpdateStockDb:", e);
      return { success: false, error: e?.message || "Failed to bulk update product stock units." };
    }
  });

export const deleteAllProductsDb = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const db = await connectDB();
    if (!db) return { success: false, error: "Database unavailable" };
    const productsCol = db.collection("products");
    const res = await productsCol.deleteMany({});
    return { success: true, count: res.deletedCount };
  } catch (e: any) {
    console.error("Failed to delete all products from DB:", e);
    return { success: false, error: "Failed to delete all products from database." };
  }
});

export const addReviewDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ productId: z.string(), review: z.any() }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const queryId = toQueryId(data.productId);

      await productsCol.updateOne(
        { _id: queryId },
        {
          $push: {
            reviews: {
              $each: [data.review],
              $position: 0,
            },
          } as any,
        },
      );

      const reviewsCol = db.collection("reviews");
      const standaloneReview = {
        ...data.review,
        productId: data.productId,
        _id: toQueryId(data.review.id),
      };
      await reviewsCol.insertOne(standaloneReview);

      try {
        const prodDoc = await productsCol.findOne(
          { $or: [{ _id: queryId }, { id: data.productId }] },
          { projection: { name: 1, displayName: 1 } },
        );
        await sendNewReviewAdminNotification({
          productId: data.productId,
          productName: prodDoc?.displayName || prodDoc?.name || data.productId,
          author: data.review?.author || "Website Customer",
          rating: Number(data.review?.rating) || 5,
          title: data.review?.title || "",
          content: data.review?.content || "",
        });
      } catch (err) {
        console.error("Non-blocking error dispatching review email notification:", err);
      }

      return { success: true };
    } catch (e: any) {
      console.error("Failed to add review to DB:", e);
      return { success: false, error: "Failed to submit review to database." };
    }
  });

export type AdminReview = {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productBrand?: string;
  productImg?: string;
  author: string;
  authorEmail?: string;
  role?: string;
  rating: number;
  date: string;
  title: string;
  content: string;
  status: "Published" | "Pending" | "Flagged";
  verifiedPurchase: boolean;
};

export const getAdminReviewsDb = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ success: boolean; reviews: AdminReview[] }> => {
    // Seed Contractor Reviews defined up front
    const seedContractorReviews: AdminReview[] = [
      {
        id: "gr-seed-1",
        productId: "p-pentair-intelliflo3",
        productName: "Pentair IntelliFlo3 VSF 3.0HP Variable Speed Pump with Touchscreen",
        productSku: "011075",
        productBrand: "Pentair",
        productImg:
          "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/011075_main.default.jpeg",
        author: "Robert Patterson",
        authorEmail: "robert@bluewavepools.com",
        role: "Commercial Pool Builder",
        rating: 5,
        date: "2026-05-28",
        title: "Saves us thousands on every commercial build",
        content:
          "The wholesale pricing here is unparalleled. We order all of our Pentair IntelliFlo3 pumps and Hayward commercial heaters through this portal. Delivery is consistently on time, which is critical for construction milestones.",
        status: "Published",
        verifiedPurchase: true,
      },
      {
        id: "gr-seed-2",
        productId: "p-hayward-tristar",
        productName: "Hayward TriStar VS 950 2.7HP Variable Speed Commercial Pump",
        productSku: "SP32950VSP",
        productBrand: "Hayward",
        productImg:
          "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/SP32950VSP_main.default.jpeg",
        author: "Elena Martinez",
        authorEmail: "elena@aqualuxpools.com",
        role: "Pool Service Contractor",
        rating: 5,
        date: "2026-05-15",
        title: "Best logistics operation in the pool business",
        content:
          "With three service trucks on the road, we need parts fast — zero exceptions. Having localized shipping out of their TN warehouse means standard delivery reaches us in 24 hours.",
        status: "Published",
        verifiedPurchase: true,
      },
      {
        id: "gr-seed-3",
        productId: "p-raypak-406a",
        productName: "Raypak 406A ASME Digital Gas Pool Heater 399k BTU",
        productSku: "014941",
        productBrand: "Raypak",
        productImg:
          "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/014941_main.default.jpeg",
        author: "Gary Lindqvist",
        authorEmail: "gary@summitresortfacilities.com",
        role: "Resort Facilities Manager",
        rating: 5,
        date: "2026-04-20",
        title: "Technical team caught a $12K sizing error",
        content:
          "Sizing a commercial pool filtration system is complex. The technical team here audited our pump head loss calculations before we submitted the PO and caught a sizing error that would have cost us $12,000 to fix post-install.",
        status: "Published",
        verifiedPurchase: true,
      },
      {
        id: "gr-seed-4",
        productId: "p-hayward-swimclear",
        productName: "Hayward SwimClear 425 Sq Ft Large Capacity Cartridge Filter",
        productSku: "C4030",
        productBrand: "Hayward",
        productImg:
          "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/C4030_main.default.jpeg",
        author: "Jessica Sterling",
        authorEmail: "jessica@clearwatercare.com",
        role: "Commercial Service Pro",
        rating: 5,
        date: "2026-04-10",
        title: "Genuine factory-sealed parts, full warranties",
        content:
          "I've dealt with liquidated suppliers before and had serial numbers rejected for factory warranties. Pool Supply Wholesalers is a direct authorized dealer for every brand they carry.",
        status: "Published",
        verifiedPurchase: true,
      },
      {
        id: "gr-seed-5",
        productId: "p-jandy-jxi",
        productName: "Jandy JXi 400k BTU Natural Gas Ultra-Compact Pool Heater",
        productSku: "JXI400N",
        productBrand: "Jandy",
        productImg:
          "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/JXI400N_main.default.jpeg",
        author: "Marcus Vance",
        authorEmail: "marcus@desertsuncp.com",
        role: "Fleet Operations Lead",
        rating: 5,
        date: "2026-03-18",
        title: "Switched our entire contractor fleet to this supplier",
        content:
          "We run 8 service vehicles and used to split orders between three suppliers. Moving everything to Pool Supply Wholesalers simplified our operations massively. One account, one invoice, one shipping relationship.",
        status: "Published",
        verifiedPurchase: true,
      },
    ];

    try {
      const db = await connectDB();
      if (!db) return { success: true, reviews: seedContractorReviews };

      const productsCol = db.collection("products");
      const reviewsCol = db.collection("reviews");

      // 1. Fetch standalone reviews directly (fast, indexed)
      const rawStandalone = await reviewsCol.find().sort({ date: -1, _id: -1 }).toArray();

      // Collect product IDs to look up
      const prodIds = rawStandalone.map((r) => r.productId).filter(Boolean);
      const queryIds = prodIds.map((id) => toQueryId(id));

      let matchedProducts: any[] = [];
      if (prodIds.length > 0) {
        matchedProducts = await productsCol
          .find(
            { $or: [{ _id: { $in: queryIds } }, { id: { $in: prodIds } }] },
            { projection: { name: 1, sku: 1, brand: 1, img: 1, image: 1, id: 1 } },
          )
          .toArray();
      }

      const productMap = new Map<string, any>();
      matchedProducts.forEach((p: any) => {
        const id1 = p._id?.toString();
        const id2 = p.id;
        if (id1) productMap.set(id1, p);
        if (id2) productMap.set(id2, p);
      });

      const reviewMap = new Map<string, AdminReview>();

      // 2. Known Equipment Mappings for legacy reviews
      const knownEquipmentMap: Record<
        string,
        { name: string; sku: string; brand: string; img: string }
      > = {
        r2: {
          name: "Pentair IntelliFlo3 VSF 3.0HP Variable Speed Pump",
          sku: "011075",
          brand: "Pentair",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/011075_main.default.jpeg",
        },
        r3: {
          name: "Raypak 406A ASME Digital Gas Pool Heater 399k BTU",
          sku: "014941",
          brand: "Raypak",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/014941_main.default.jpeg",
        },
        r4: {
          name: "Raypak 266A Digital Natural Gas Pool Heater 266k BTU",
          sku: "014939",
          brand: "Raypak",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/014939_main.default.jpeg",
        },
        r5: {
          name: "Hayward ColorLogic 4.0 LED Pool Light 120V 100ft Cord",
          sku: "SP0527LED100",
          brand: "Hayward",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/SP0527LED100_main.default.jpeg",
        },
        r6: {
          name: "Hayward AquaVac 650 Robotic Pool Cleaner with Wi-Fi",
          sku: "RCH651CUY",
          brand: "Hayward",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/RCH651CUY_main.default.jpeg",
        },
        r7: {
          name: "Hayward Super Pump VS 1.65HP Variable Speed Pump",
          sku: "SP26115VSP",
          brand: "Hayward",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/SP26115VSP_main.default.jpeg",
        },
        r8: {
          name: "Hayward Universal H-Series 400k BTU Low NOx Gas Heater",
          sku: "H400FDN",
          brand: "Hayward",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/H400FDN_main.default.jpeg",
        },
        r9: {
          name: "Pentair IntelliBrite 5G Color LED Pool Light 120V 100ft",
          sku: "601002",
          brand: "Pentair",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/601002_main.default.jpeg",
        },
        r10: {
          name: "Pentair Clean & Clear Plus 420 Cartridge Filter 420 Sq Ft",
          sku: "160340",
          brand: "Pentair",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/160340_main.default.jpeg",
        },
        r11: {
          name: "Hayward SwimClear 525 Sq Ft Multi-Cartridge Pool Filter",
          sku: "C5030",
          brand: "Hayward",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/C5030_main.default.jpeg",
        },
        r12: {
          name: "Polaris 9650iQ Sport 4WD Robotic In-Ground Pool Cleaner",
          sku: "F9650IQ",
          brand: "Polaris",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/F9650IQ_main.default.jpeg",
        },
        r13: {
          name: "Pentair IntelliCenter Load Center with i8PS Personality Kit",
          sku: "521905",
          brand: "Pentair",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/521905_main.default.jpeg",
        },
        r14: {
          name: "Jandy AquaLink RS-PS8 Pool and Spa Combination System",
          sku: "RS-PS8",
          brand: "Jandy",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/RS-PS8_main.default.jpeg",
        },
        r15: {
          name: "Jandy Pro Series JE3000T Ultra-Efficient Pool Heat Pump",
          sku: "JE3000T",
          brand: "Jandy",
          img: "https://www.swimmingpooldistributors.com/site/Product Images/Upload_1/JE3000T_main.default.jpeg",
        },
      };

      // 3. Process standalone reviews
      rawStandalone.forEach((r: any, idx: number) => {
        const revId = String(r.id || (r._id ? r._id.toString() : `rev-${idx}`));
        const p = r.productId ? productMap.get(r.productId) : null;
        const known = knownEquipmentMap[revId];

        let validDate = String(r.date || "");
        if (!validDate || validDate.includes("Recently") || isNaN(new Date(validDate).getTime())) {
          validDate = new Date(Date.now() - idx * 86400000 * 2).toISOString().split("T")[0];
        }

        reviewMap.set(revId, {
          id: revId,
          productId: String(r.productId || p?.id || p?._id || known?.sku || `prod-${revId}`),
          productName: String(
            p?.name || known?.name || r.productName || r.targetName || "Commercial Pool Equipment",
          ),
          productSku: String(p?.sku || known?.sku || r.productSku || r.sku || "PRO-SKU"),
          productBrand: String(
            p?.brand || known?.brand || r.productBrand || r.brand || "Commercial",
          ),
          productImg: String(
            p?.img || p?.image || known?.img || r.productImg || r.img || "/assets/commingsoon.png",
          ),
          author: String(r.author || "Verified Commercial Buyer"),
          authorEmail: String(r.email || r.authorEmail || ""),
          role: String(r.role || "Verified Contractor"),
          rating: typeof r.rating === "number" ? Number(r.rating) : 5,
          date: validDate,
          title: String(r.title || "Equipment Quality Review"),
          content: String(r.content || r.comment || ""),
          status: r.status === "Pending" || r.status === "Flagged" ? r.status : "Published",
          verifiedPurchase: typeof r.verifiedPurchase === "boolean" ? r.verifiedPurchase : true,
        });
      });

      // 4. Merge Seed Contractor Reviews

      seedContractorReviews.forEach((sr) => {
        if (!reviewMap.has(sr.id)) {
          reviewMap.set(sr.id, sr);
        }
      });

      const reviewsList = Array.from(reviewMap.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      return { success: true, reviews: reviewsList };
    } catch (e: any) {
      console.error("Get Admin Reviews Error:", e);
      return { success: true, reviews: seedContractorReviews };
    }
  },
);

export const deleteReviewDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ productId: z.string(), reviewId: z.string() }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");

      const queryId = toQueryId(data.productId);

      await productsCol.updateOne(
        { _id: queryId },
        {
          $pull: {
            reviews: { id: data.reviewId },
          } as any,
        },
      );

      const reviewsCol = db.collection("reviews");
      await reviewsCol.deleteOne({
        $or: [{ id: data.reviewId }, { _id: toQueryId(data.reviewId) }],
      });
      return { success: true };
    } catch (e: any) {
      console.error("Failed to delete review from DB:", e);
      return { success: false, error: "Failed to delete review from database." };
    }
  });

export const updateReviewStatusDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      productId: z.string(),
      reviewId: z.string(),
      status: z.enum(["Published", "Pending", "Flagged"]),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database unavailable" };
      const productsCol = db.collection("products");
      const reviewsCol = db.collection("reviews");

      const queryId = toQueryId(data.productId);

      await productsCol.updateOne(
        { _id: queryId, "reviews.id": data.reviewId },
        {
          $set: {
            "reviews.$.status": data.status,
          } as any,
        },
      );

      await reviewsCol.updateOne(
        { $or: [{ id: data.reviewId }, { _id: toQueryId(data.reviewId) }] },
        { $set: { status: data.status } },
      );

      return { success: true };
    } catch (e: any) {
      console.error("Failed to update review status:", e);
      return { success: false, error: "Failed to update review status." };
    }
  });

export const inspectProductsCollection = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const db = await connectDB();
    if (!db) return { success: false, error: "Database offline" };
    const productsCol = db.collection("products");
    const total = await productsCol.countDocuments();

    // Duplicate SKUs
    const skuDupes = await productsCol
      .aggregate([
        { $match: { sku: { $exists: true, $ne: "" } } },
        { $group: { _id: { $toUpper: "$sku" }, count: { $sum: 1 }, ids: { $push: "$_id" } } },
        { $match: { count: { $gt: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ])
      .toArray();

    const allSkuDupes = await productsCol
      .aggregate([
        { $match: { sku: { $exists: true, $ne: "" } } },
        { $group: { _id: { $toUpper: "$sku" }, count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    const excessDuplicates = allSkuDupes.reduce((sum, d) => sum + (d.count - 1), 0);

    const serializedSamples = skuDupes.slice(0, 5).map((s: any) => ({
      sku: String(s._id || ""),
      count: Number(s.count) || 0,
      ids: (s.ids || []).map((id: any) => (id?.toString ? id.toString() : String(id))),
    }));

    return {
      success: true,
      total,
      uniqueDuplicateSkusCount: allSkuDupes.length,
      excessDuplicates,
      cleanTotal: total - excessDuplicates,
      sampleDuplicates: serializedSamples,
    };
  } catch (e: any) {
    console.error("Inspect products collection error:", e);
    return { success: false, error: e.message };
  }
});

export const deduplicateProductsDb = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const db = await connectDB();
    if (!db) return { success: false, error: "Database offline" };
    const productsCol = db.collection("products");

    const initialTotal = await productsCol.countDocuments();
    const allIdsToDelete = new Set<any>();

    // 1. Deduplicate by SKU (case-insensitive)
    const skuGroups = await productsCol
      .aggregate([
        { $match: { sku: { $exists: true, $ne: "" } } },
        {
          $group: {
            _id: { $toUpper: "$sku" },
            count: { $sum: 1 },
            docs: {
              $push: {
                _id: "$_id",
                salePrice: "$salePrice",
                price: "$price",
                img: "$img",
                hasReviews: {
                  $cond: [{ $gt: [{ $size: { $ifNull: ["$reviews", []] } }, 0] }, 1, 0],
                },
              },
            },
          },
        },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    for (const group of skuGroups) {
      const docs = group.docs || [];
      // Sort docs so the most complete one stays at index 0
      docs.sort((a: any, b: any) => {
        if (b.hasReviews !== a.hasReviews) return b.hasReviews - a.hasReviews;
        const aHasSale = a.salePrice != null && Number(a.salePrice) > 0 ? 1 : 0;
        const bHasSale = b.salePrice != null && Number(b.salePrice) > 0 ? 1 : 0;
        if (bHasSale !== aHasSale) return bHasSale - aHasSale;
        const aHasHttpImg = typeof a.img === "string" && a.img.startsWith("http") ? 1 : 0;
        const bHasHttpImg = typeof b.img === "string" && b.img.startsWith("http") ? 1 : 0;
        if (bHasHttpImg !== aHasHttpImg) return bHasHttpImg - aHasHttpImg;
        return 0;
      });

      // Keep index 0, mark the remaining duplicates for deletion
      for (let i = 1; i < docs.length; i++) {
        allIdsToDelete.add(docs[i]._id);
      }
    }

    // 2. Deduplicate by Product ID
    const idGroups = await productsCol
      .aggregate([
        { $match: { id: { $exists: true, $ne: "" } } },
        { $group: { _id: "$id", count: { $sum: 1 }, ids: { $push: "$_id" } } },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    for (const group of idGroups) {
      const remaining = (group.ids || []).filter((id: any) => !allIdsToDelete.has(id));
      if (remaining.length > 1) {
        for (let i = 1; i < remaining.length; i++) {
          allIdsToDelete.add(remaining[i]);
        }
      }
    }

    const toDeleteArray = Array.from(allIdsToDelete);
    let removedCount = 0;

    if (toDeleteArray.length > 0) {
      // Execute batch deletion in chunks of 1000
      for (let i = 0; i < toDeleteArray.length; i += 1000) {
        const batch = toDeleteArray.slice(i, i + 1000);
        const res = await productsCol.deleteMany({ _id: { $in: batch } });
        removedCount += res.deletedCount || 0;
      }
    }

    const remainingTotal = await productsCol.countDocuments();
    return {
      success: true,
      initialTotal,
      removedCount,
      remainingTotal,
    };
  } catch (e: any) {
    console.error("Deduplicate products error:", e);
    return { success: false, error: e.message };
  }
});

export const getSeoHealthStatsDb = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const db = await connectDB();
    if (!db) {
      return {
        success: false,
        stats: { totalProducts: 0, missingMpn: 0, missingDescription: 0, seoScore: 0 },
      };
    }
    const productsCol = db.collection("products");

    const totalProducts = await productsCol.countDocuments();

    const missingMpn = await productsCol.countDocuments({
      $or: [{ "specs.MPN": { $exists: false } }, { "specs.MPN": null }, { "specs.MPN": "" }],
    });

    const missingDescription = await productsCol.countDocuments({
      $or: [
        { details: { $exists: false } },
        { details: null },
        { details: "" }
      ]
    });

    const denominator = totalProducts * 2;
    const seoScore =
      denominator > 0
        ? Math.round(((totalProducts * 2 - missingMpn - missingDescription) / denominator) * 100)
        : 0;

    return {
      success: true,
      stats: {
        totalProducts,
        missingMpn,
        missingDescription,
        seoScore,
      },
    };
  } catch (e) {
    console.error("Failed to fetch SEO stats from DB:", e);
    return {
      success: false,
      stats: { totalProducts: 0, missingMpn: 0, missingDescription: 0, seoScore: 0 },
    };
  }
});
