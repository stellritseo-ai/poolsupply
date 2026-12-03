import { createFileRoute, Link } from "@tanstack/react-router";
import commingSoonImg from "@/assets/commingsoon.png";
import { useEffect, useState, useMemo, useRef } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import {
  products as initialProducts,
  Product,
  Review,
  syncLocalProducts,
  useProducts,
  invalidateProductsCache,
} from "@/lib/products";
import { formatUSD } from "@/components/site/cart-context";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle,
  FileText,
  ShoppingBag,
  Package,
  UploadCloud,
  Loader2,
  FileSpreadsheet,
  Download,
  Upload,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Percent,
  DollarSign,
  SlidersHorizontal,
  Star,
  ExternalLink,
  PackageX,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";
import { uploadImage } from "@/lib/api/upload.functions";
import {
  saveProductDb,
  deleteProductDb,
  bulkDeleteProductsDb,
  bulkUpdateStockDb,
  bulkSaveProductsDb,
  bulkAdjustPricesDb,
  getAllProductsAdminDb,
  getAllProductsForExportDb,
  deleteAllProductsDb,
} from "@/lib/api/products.functions";
import { classifyProductByNameAndPrice } from "@/lib/shipping";

export const Route = createFileRoute("/admin/products")({
  component: ProductsManager,
});

const CATEGORIES = [
  "Automation",
  "Blowers",
  "Chlorine Feeders",
  "Cleaners",
  "Filters",
  "Heaters",
  "Lights",
  "Pumps",
  "Salt Systems",
  "Skid Systems",
  "Bulk",
  "Motors",
  "Plumbing",
  "Pool Kits",
  "Algaecides",
  "Balancers",
  "Cal-Hypo",
  "Dichlor",
  "Deck Products",
  "Maintenance",
  "Plaster",
  "Ladders and Rails",
  "Ladders & Rails",
  "Search Catalog",
  "Pool Pumps",
  "Pool Heaters",
  "Pool Lights",
  "Pool Filters",
  "Pool Cleaners",
  "Automation Systems",
  "Electric Heat Pumps",
];

export function generateSampleCSV(): string {
  const headers = [
    "Category",
    "Sub Category",
    "Manufacturer",
    "Name",
    "Display Name",
    "SKU",
    "Price",
    "Sale Price",
    "Qty Available",
    "Product Size",
    "Details",
    "Image Link",
    "SEO Keywords",
    "Product Description",
    "Specifications",
    "5-Star Review 1",
    "5-Star Review 2",
  ].join(",");

  const row1 = [
    '"Pool & Spa"',
    '"Pumps"',
    '"Pentair"',
    '"SuperFlo VS 1.5 HP Variable Speed Pump"',
    '"Pentair SuperFlo VS 1.5 HP Energy Efficient Pump"',
    '"011533"',
    "1249.99",
    "1399.99",
    "35",
    '"Medium Freight"',
    '"1.5 HP, 115V/230V, Variable Speed, Ultra Quiet"',
    `"${commingSoonImg}"`,
    '"pentair, pool pump, superflo, variable speed, energy star"',
    '"The Pentair SuperFlo VS Pump brings the energy savings of variable speed technology to standard pool applications at an affordable price."',
    '"Warranty: 2 Years Limited; Volts: 115V/230V; Horsepower: 1.5 HP; Port Size: 1.5 inch"',
    '"Extremely quiet operation and reduced our electric bill by nearly 65% in the first month!"',
    '"Commercial grade durability. Easy installation for pool technicians."',
  ].join(",");

  const row2 = [
    '"Pool & Spa"',
    '"Heaters"',
    '"Hayward"',
    '"Universal H-Series 400K BTU Natural Gas Heater"',
    '"Hayward Universal H-Series 400,000 BTU Gas Pool Heater"',
    '"H400FDN"',
    "2899.00",
    "3199.00",
    "18",
    '"Heavy Freight (LTL)"',
    '"400K BTU, Natural Gas, Cupro Nickel Heat Exchanger, Low NOx"',
    `"${commingSoonImg}"`,
    '"hayward, pool heater, h-series, 400k btu, natural gas"',
    '"Hayward Universal H-Series heaters represent the executive standard of high efficiency performance for in-ground pools and spas."',
    '"Warranty: 3 Years Limited; Fuel: Natural Gas; Heating Capacity: 400000 BTU; Heat Exchanger: Cupro Nickel"',
    '"Heats our 25,000 gallon pool in under 4 hours. Unmatched heating performance!"',
    '"Solid construction and straightforward digital LED interface."',
  ].join(",");

  return `${headers}\n${row1}\n${row2}`;
}

export function parseCSV(text: string): Product[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (lines.length < 2) return [];

  // Parse header line handling quotes
  const parseRow = (rowStr: string): string[] => {
    const arr: string[] = [];
    let field = "";
    let inQuotes = false;
    for (let i = 0; i < rowStr.length; i++) {
      const char = rowStr[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if ((char === "," || char === "\t" || char === ";") && !inQuotes) {
        arr.push(field.trim().replace(/^["']|["']$/g, ""));
        field = "";
      } else {
        field += char;
      }
    }
    arr.push(field.trim().replace(/^["']|["']$/g, ""));
    return arr;
  };

  const headers = parseRow(lines[0]).map((h) => h.toLowerCase().trim());

  const findIdx = (keywords: string[]) => {
    return headers.findIndex((h) => keywords.some((k) => h.includes(k)));
  };

  const catIdx = findIdx(["category", "cat", "parent category"]);
  const subCatIdx = findIdx(["sub category", "subcategory", "sub-category"]);
  const mfrIdx = findIdx(["manufacturer", "brand", "make", "mfr"]);
  const nameIdx =
    headers.findIndex((h) => h === "name" || h === "product name") !== -1
      ? headers.findIndex((h) => h === "name" || h === "product name")
      : findIdx(["name", "title"]);
  const dispNameIdx = findIdx(["display name", "displayname", "public name"]);
  const skuIdx = findIdx(["sku", "code", "part number"]);
  const priceIdx = findIdx(["price", "wholesale", "cost"]);
  const salePriceIdx = findIdx(["sale price", "saleprice", "selling price", "retail price"]);
  const qtyIdx = findIdx(["qty available", "qty", "quantity", "stock"]);
  const sizeIdx = findIdx([
    "product size",
    "productsize",
    "package size",
    "shipping size",
    "box size",
    "size",
  ]);
  const detailsIdx = findIdx(["details", "highlights", "short description"]);
  const imgIdx = findIdx(["image link", "image url", "image", "img", "photo"]);
  const seoIdx = findIdx(["seo keywords", "keywords", "tags", "seo"]);
  const descIdx = findIdx(["product description", "description", "desc", "full description"]);
  const specsIdx = findIdx(["specifications", "specs", "technical specs"]);
  const r1Idx = findIdx(["5-star review 1", "review 1", "review1"]);
  const r2Idx = findIdx(["5-star review 2", "review 2", "review2"]);

  const parsed: Product[] = [];
  const timestamp = Date.now();

  for (let i = 1; i < lines.length; i++) {
    const row = parseRow(lines[i]);
    if (row.length === 0 || !row.some((c) => c.length > 0)) continue;

    const rowName = nameIdx !== -1 && row[nameIdx] ? row[nameIdx] : "";
    const rowDispName = dispNameIdx !== -1 && row[dispNameIdx] ? row[dispNameIdx] : "";
    const pName = rowDispName || rowName || `Product ${i}`;
    if (!pName || pName.toLowerCase() === "name" || pName.toLowerCase() === "display name")
      continue;

    const pCat = catIdx !== -1 && row[catIdx] ? row[catIdx] : "Pool & Spa";
    const pSubCat = subCatIdx !== -1 && row[subCatIdx] ? row[subCatIdx] : "Pool Pumps";
    const pBrand = mfrIdx !== -1 && row[mfrIdx] ? row[mfrIdx] : "Pentair";
    const pSku = skuIdx !== -1 && row[skuIdx] ? row[skuIdx] : `SKU-${timestamp}-${i}`;
    const pPrice =
      priceIdx !== -1
        ? Math.max(0.01, parseFloat(row[priceIdx].replace(/[^0-9.]/g, "")) || 199.99)
        : 199.99;
    const pSalePrice =
      salePriceIdx !== -1 && row[salePriceIdx]
        ? Math.max(0.01, parseFloat(row[salePriceIdx].replace(/[^0-9.]/g, "")) || 0) || undefined
        : undefined;
    const pStock =
      qtyIdx !== -1 ? Math.max(0, parseInt(row[qtyIdx].replace(/[^0-9]/g, ""), 10) || 20) : 20;
    const pDetails = detailsIdx !== -1 && row[detailsIdx] ? row[detailsIdx] : "";
    const rawSize = sizeIdx !== -1 && row[sizeIdx] ? row[sizeIdx].trim() : "";
    const pSize = rawSize || classifyProductByNameAndPrice(pName, pPrice, pCat, pDetails);
    const pImg = imgIdx !== -1 && row[imgIdx] ? row[imgIdx] : "";
    const pSeo = seoIdx !== -1 && row[seoIdx] ? row[seoIdx] : "";
    const pDesc =
      descIdx !== -1 && row[descIdx]
        ? row[descIdx]
        : `${pName} manufactured by ${pBrand}. Commercial pool grade equipment.`;
    const pSpecsRaw = specsIdx !== -1 && row[specsIdx] ? row[specsIdx] : "";
    const r1Raw = r1Idx !== -1 && row[r1Idx] ? row[r1Idx] : "";
    const r2Raw = r2Idx !== -1 && row[r2Idx] ? row[r2Idx] : "";

    // Parse specifications string into object
    const specsMap: Record<string, string> = { Warranty: "2 Years Limited Warranty" };
    if (pSpecsRaw) {
      const parts = pSpecsRaw.split(/;|\||\n/);
      parts.forEach((part) => {
        const colon = part.indexOf(":");
        if (colon !== -1) {
          const k = part.substring(0, colon).trim();
          const v = part.substring(colon + 1).trim();
          if (k && v) specsMap[k] = v;
        } else if (part.trim()) {
          specsMap[`Spec ${Object.keys(specsMap).length + 1}`] = part.trim();
        }
      });
    }

    // Parse 5-Star Reviews
    const reviewsArr: Review[] = [];
    if (r1Raw) {
      reviewsArr.push({
        id: `rev-${i}-1`,
        author: "Verified Commercial Buyer",
        rating: 5,
        date: "Recently Verified",
        title: "Top Quality Equipment",
        content: r1Raw,
      });
    }
    if (r2Raw) {
      reviewsArr.push({
        id: `rev-${i}-2`,
        author: "Verified Trade Pro",
        rating: 5,
        date: "Recently Verified",
        title: "Highly Recommended",
        content: r2Raw,
      });
    }

    parsed.push({
      id: `p-${pSku.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${timestamp}-${i}`,
      name: pName,
      displayName: rowDispName || pName,
      brand: pBrand,
      category: pSubCat || pCat,
      parentCategory: pCat,
      subCategory: pSubCat,
      price: pPrice,
      salePrice: pSalePrice,
      msrp: pPrice,
      rating: 5.0,
      img: pImg || commingSoonImg,
      sku: pSku,
      stock: pStock,
      productSize: pSize,
      details: pDetails,
      description: pDesc,
      seoKeywords: pSeo,
      specs: specsMap,
      reviews: reviewsArr,
    });
  }

  return parsed;
}

export function parseJSONRows(rows: any[]): Product[] {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const parsed: Product[] = [];
  const timestamp = Date.now();
  const seenSlugs = new Map<string, number>();

  rows.forEach((row, i) => {
    if (!row || typeof row !== "object") return;
    const values = Object.values(row).map((v) => String(v ?? "").trim());
    if (values.every((v) => v === "")) return;

    const getVal = (keywords: string[]) => {
      for (const k of Object.keys(row)) {
        const cleanK = k.toLowerCase().trim();
        if (keywords.some((key) => cleanK.includes(key))) {
          return String(row[k] ?? "").trim();
        }
      }
      return "";
    };

    const rowName =
      String(row["Name"] ?? "").trim() ||
      getVal(["product name", "title", "name", "product"]);
    const rowDispName =
      String(row["Display Name"] ?? "").trim() ||
      getVal(["display name", "displayname", "public name"]);
    const pName = rowName || rowDispName;

    if (!pName || pName.toLowerCase() === "name" || pName.toLowerCase() === "display name") return;

    const pCat =
      String(row["Category"] ?? "").trim() ||
      getVal(["category", "cat", "parent category"]) ||
      "Pool & Spa";
    const pSubCat =
      String(row["Sub Category"] ?? "").trim() ||
      getVal(["sub category", "subcategory", "sub-category"]) ||
      "Pool Pumps";
    const rawBrand =
      String(row["Manufacturer"] ?? "").trim() ||
      getVal(["manufacturer", "brand", "make", "mfr"]) ||
      "Pool Supply Wholesalers";
    const pBrand = /^swim distributors$/i.test(rawBrand)
      ? "Pool Supply Wholesalers"
      : rawBrand.replace(/Swim Distributors/gi, "Pool Supply Wholesalers");
    const pSku =
      String(row["SKU"] ?? "").trim() ||
      getVal(["sku", "code"]) ||
      `SKU-${timestamp}-${i + 1}`;
    const pPartNumber =
      String(row["Part Number"] ?? "").trim() ||
      getVal(["part number", "partnumber", "mpn"]);

    const priceRaw = getVal(["price", "wholesale", "cost"]);
    const pPrice = priceRaw
      ? Math.max(0.01, parseFloat(priceRaw.replace(/[^0-9.]/g, "")) || 199.99)
      : 199.99;
    const salePriceRaw = getVal(["sale price", "saleprice", "selling price", "retail price"]);
    const pSalePrice = salePriceRaw
      ? Math.max(0.01, parseFloat(salePriceRaw.replace(/[^0-9.]/g, "")) || 0) || undefined
      : undefined;

    const stockRaw = getVal(["qty available", "qty", "quantity", "stock"]);
    const pStock = stockRaw ? Math.max(0, parseInt(stockRaw.replace(/[^0-9]/g, ""), 10) || 20) : 20;
    const pDetails = getVal(["details", "highlights", "short description"]);
    const rawSize = getVal([
      "product size",
      "productsize",
      "package size",
      "shipping size",
      "box size",
      "size",
    ]);
    const pProductSize = rawSize
      ? rawSize.trim()
      : classifyProductByNameAndPrice(pName, pPrice, pCat, pDetails);
    const pImg = getVal(["image link", "image url", "image", "img", "photo"]);
    const pSeo = getVal(["seo keywords", "keywords", "tags", "seo"]);
    const pDesc =
      getVal(["product description", "description", "desc", "full description"]) ||
      `${pName} by ${pBrand}. Commercial pool grade equipment.`;
    const pSpecsRaw = getVal(["specifications", "specs", "technical specs"]);
    const r1Raw = getVal(["5-star review 1", "review 1", "review1"]);
    const r2Raw = getVal(["5-star review 2", "review 2", "review2"]);

    // Specifications Map
    const specsMap: Record<string, string> = { Warranty: "2 Years Limited Warranty" };
    if (pSpecsRaw) {
      const parts = pSpecsRaw.split(/;|\||\n/);
      parts.forEach((part) => {
        const colon = part.indexOf(":");
        if (colon !== -1) {
          const k = part.substring(0, colon).trim();
          const v = part.substring(colon + 1).trim();
          if (k && v) specsMap[k] = v;
        } else if (part.trim()) {
          specsMap[`Spec ${Object.keys(specsMap).length + 1}`] = part.trim();
        }
      });
    }

    // Reviews
    const reviewsArr: Review[] = [];
    if (r1Raw) {
      reviewsArr.push({
        id: `rev-${i}-1`,
        author: "Verified Commercial Buyer",
        rating: 5,
        date: "Recently Verified",
        title: "Top Quality Equipment",
        content: r1Raw,
      });
    }
    if (r2Raw) {
      reviewsArr.push({
        id: `rev-${i}-2`,
        author: "Verified Trade Pro",
        rating: 5,
        date: "Recently Verified",
        title: "Highly Recommended",
        content: r2Raw,
      });
    }

    if (pPartNumber) {
      specsMap["Part Number"] = pPartNumber;
    }

    const baseSlug = pSku.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const prevCount = seenSlugs.get(baseSlug) || 0;
    seenSlugs.set(baseSlug, prevCount + 1);
    const rowId = prevCount === 0 ? `p-${baseSlug}` : `p-${baseSlug}-${prevCount + 1}`;

    parsed.push({
      id: rowId,
      name: pName,
      displayName: rowDispName || pName,
      brand: pBrand,
      category: pSubCat || pCat,
      parentCategory: pCat,
      subCategory: pSubCat,
      price: pPrice,
      salePrice: pSalePrice,
      msrp: Math.round(pPrice * 1.25 * 100) / 100,
      rating: 5.0,
      img: pImg || commingSoonImg,
      sku: pSku,
      partNumber: pPartNumber,
      stock: pStock,
      productSize: pProductSize,
      details: pDetails,
      description: pDesc,
      seoKeywords: pSeo,
      specs: specsMap,
      reviews: reviewsArr,
    });
  });

  return parsed;
}

export function formatProductToExcelRow(p: Product) {
  let specsStr = "";
  if (p.specs && typeof p.specs === "object") {
    specsStr = Object.entries(p.specs)
      .filter(([k, v]) => Boolean(k) && Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ");
  }

  const review1 = p.reviews && p.reviews[0] ? p.reviews[0].content || p.reviews[0].title || "" : "";
  const review2 = p.reviews && p.reviews[1] ? p.reviews[1].content || p.reviews[1].title || "" : "";

  return {
    Category: p.parentCategory || p.category || "Pool & Spa",
    "Sub Category": p.subCategory || p.category || "",
    Manufacturer: p.brand || "",
    Name: p.name || "",
    "Display Name": p.displayName || p.name || "",
    SKU: p.sku || "",
    "Part Number": p.partNumber || p.specs?.["Part Number"] || "",
    Price: Number(p.price) || 0,
    "Sale Price": p.salePrice != null && p.salePrice > 0 ? Number(p.salePrice) : "",
    "Qty Available": Number(p.stock) || 0,
    "Product Size": p.productSize || "",
    Details: p.details || "",
    "Image Link": p.img || (p as any).image || "",
    "SEO Keywords": p.seoKeywords || "",
    "Product Description": p.description || "",
    Specifications: specsStr,
    "5-Star Review 1": review1,
    "5-Star Review 2": review2,
  };
}

export async function parseExcelOrCSV(file: File): Promise<Product[]> {
  const name = file.name.toLowerCase();

  if (name.endsWith(".json")) {
    const text = await file.text();
    try {
      const json = JSON.parse(text);
      const list = Array.isArray(json) ? json : json.products || [];
      return list;
    } catch {
      return [];
    }
  }

  if (name.endsWith(".csv") || name.endsWith(".tsv") || name.endsWith(".txt")) {
    const text = await file.text();
    return parseCSV(text);
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) return [];
    const worksheet = workbook.Sheets[sheetName];

    // Parse directly from SheetJS JSON rows
    const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
    if (Array.isArray(jsonRows) && jsonRows.length > 0) {
      return parseJSONRows(jsonRows);
    }

    const csvText = XLSX.utils.sheet_to_csv(worksheet);
    return parseCSV(csvText);
  } catch (err) {
    console.error("XLSX parsing failed:", err);
  }

  // Fallback text parsing
  const text = await file.text();
  return parseCSV(text);
}

function ProductsManager() {
  const queryClient = useQueryClient();
  const { products: defaultProductsList } = useProducts();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "zero" | "low" | "in_stock">("all");

  // Table Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 100;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, stockFilter]);

  // Query paginated products from database
  const { data: dbProductsResult, isLoading: dbLoading } = useQuery({
    queryKey: ["admin_all_products", currentPage, searchTerm, selectedCategory, stockFilter],
    queryFn: async () => {
      try {
        const res = await getAllProductsAdminDb({
          data: {
            page: currentPage,
            limit: pageSize,
            search: searchTerm || undefined,
            category: selectedCategory !== "all" ? selectedCategory : undefined,
            stockFilter,
          },
        });
        if (res.success && Array.isArray(res.products)) {
          return res;
        }
      } catch (e) {
        console.error("Failed to query admin products:", e);
      }
      return {
        success: false,
        products: defaultProductsList,
        total: defaultProductsList.length,
        page: 1,
        pages: 1,
        stockCounts: { total: defaultProductsList.length, zero: 0, low: 0, inStock: 0 },
      };
    },
    staleTime: 0,
    keepPreviousData: true,
  } as any);

  const rawResult: any = dbProductsResult || {};
  const productsList: Product[] = rawResult.products || defaultProductsList;
  const totalProducts: number = rawResult.total || productsList.length;
  const totalPages: number = rawResult.pages || Math.ceil(totalProducts / pageSize);
  const stockCounts = rawResult.stockCounts || {
    total: totalProducts,
    zero: 0,
    low: 0,
    inStock: 0,
  };

  // Selection & Bulk Delete State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState<{ current: number; total: number } | null>(
    null,
  );

  // Bulk Stock / Units State
  const [showBulkUnitsModal, setShowBulkUnitsModal] = useState(false);
  const [bulkUnitsValue, setBulkUnitsValue] = useState<number>(25);
  const [bulkUnitsMode, setBulkUnitsMode] = useState<"set" | "increase">("set");
  const [bulkUnitsScope, setBulkUnitsScope] = useState<"selected" | "zero_stock">("selected");
  const [isUpdatingUnits, setIsUpdatingUnits] = useState(false);

  // Bulk Price Adjuster State
  const [priceAdjustModalOpen, setPriceAdjustModalOpen] = useState(false);
  const [adjustScope, setAdjustScope] = useState<"all" | "category" | "size" | "selected">("all");
  const [adjustCategory, setAdjustCategory] = useState(CATEGORIES[0] || "Pool Pumps");
  const [adjustSize, setAdjustSize] = useState<"Small" | "Medium" | "Large" | string>("Small");
  const [adjustMode, setAdjustMode] = useState<
    "percent_increase" | "percent_decrease" | "fixed_increase" | "fixed_decrease"
  >("percent_increase");
  const [adjustValue, setAdjustValue] = useState<number>(10);
  const [adjustMsrp, setAdjustMsrp] = useState(true);
  const [isAdjustingPrices, setIsAdjustingPrices] = useState(false);
  const [previewSearch, setPreviewSearch] = useState("");
  const [previewLimit, setPreviewLimit] = useState(15);

  // Full catalog query specifically for Bulk Price Adjuster (loads all ~8,312 products on demand)
  const { data: allExportProductsResult, isLoading: isLoadingAllProducts } = useQuery({
    queryKey: ["admin_bulk_prices_all_catalog"],
    queryFn: async () => {
      try {
        const res = await getAllProductsForExportDb();
        if (res.success && Array.isArray(res.products) && res.products.length > 0) {
          return res.products as Product[];
        }
      } catch (e) {
        console.error("Failed to query full catalog for bulk pricing:", e);
      }
      return defaultProductsList.length > 0 ? defaultProductsList : productsList;
    },
    enabled: priceAdjustModalOpen,
    staleTime: 5 * 60 * 1000,
  });

  const fullCatalogProducts: Product[] = allExportProductsResult || [];

  const bulkPoolProducts = useMemo(() => {
    if (fullCatalogProducts.length > 0) return fullCatalogProducts;
    if (defaultProductsList.length > 0) return defaultProductsList;
    return productsList;
  }, [fullCatalogProducts, defaultProductsList, productsList]);

  const totalBulkCount = Math.max(bulkPoolProducts.length, totalProducts);

  // Counts for scope selector
  const sizeProductsCount = useMemo(() => {
    const target = adjustSize.trim().toLowerCase();
    return bulkPoolProducts.filter((p) => {
      const pSize = (p.productSize || "").trim().toLowerCase();
      return pSize === target || pSize.includes(target);
    }).length;
  }, [bulkPoolProducts, adjustSize]);

  const categoryProductsCount = useMemo(() => {
    const target = adjustCategory.toLowerCase();
    return bulkPoolProducts.filter(
      (p) =>
        (p.category || "").toLowerCase() === target ||
        (p.parentCategory || "").toLowerCase() === target ||
        (p.subCategory || "").toLowerCase() === target,
    ).length;
  }, [bulkPoolProducts, adjustCategory]);

  // Affected products for bulk price adjust
  const affectedProducts = useMemo(() => {
    if (adjustScope === "selected") {
      const selectedSet = new Set(selectedIds);
      return bulkPoolProducts.filter((p) => selectedSet.has(p.id));
    }
    if (adjustScope === "size") {
      const target = adjustSize.trim().toLowerCase();
      return bulkPoolProducts.filter((p) => {
        const pSize = (p.productSize || "").trim().toLowerCase();
        return pSize === target || pSize.includes(target);
      });
    }
    if (adjustScope === "category") {
      const target = adjustCategory.toLowerCase();
      return bulkPoolProducts.filter(
        (p) =>
          (p.category || "").toLowerCase() === target ||
          (p.parentCategory || "").toLowerCase() === target ||
          (p.subCategory || "").toLowerCase() === target,
      );
    }
    return bulkPoolProducts;
  }, [bulkPoolProducts, adjustScope, adjustCategory, adjustSize, selectedIds]);

  // Preview updated price for a single product (exact math)
  const calculateAdjustedPrices = (p: Product) => {
    const currentPrice = Number(p.price) || 0;
    const currentMsrp = Number(p.msrp || p.price) || currentPrice;
    const val = Math.max(0, Number(adjustValue) || 0);

    let newPrice = currentPrice;
    let newMsrp = currentMsrp;

    if (adjustMode === "percent_increase") {
      newPrice = currentPrice * (1 + val / 100);
      newMsrp = currentMsrp * (1 + val / 100);
    } else if (adjustMode === "percent_decrease") {
      newPrice = Math.max(0.01, currentPrice * (1 - val / 100));
      newMsrp = Math.max(0.01, currentMsrp * (1 - val / 100));
    } else if (adjustMode === "fixed_increase") {
      newPrice = currentPrice + val;
      newMsrp = currentMsrp + val;
    } else if (adjustMode === "fixed_decrease") {
      newPrice = Math.max(0.01, currentPrice - val);
      newMsrp = Math.max(0.01, currentMsrp - val);
    }

    // Exact math rounded to 2 decimal places ($100 + 10% = $110, $100 - 10% = $90)
    newPrice = Math.round(newPrice * 100) / 100;
    newMsrp = Math.round(newMsrp * 100) / 100;

    return {
      price: newPrice,
      msrp: adjustMsrp ? newMsrp : currentMsrp,
    };
  };

  const handleApplyPriceAdjustment = async () => {
    if (affectedProducts.length === 0) return;
    setIsAdjustingPrices(true);

    try {
      const res = await bulkAdjustPricesDb({
        data: {
          scope: adjustScope,
          category: adjustScope === "category" ? adjustCategory : undefined,
          productSize: adjustScope === "size" ? adjustSize : undefined,
          selectedIds: adjustScope === "selected" ? selectedIds : undefined,
          mode: adjustMode,
          value: adjustValue,
          adjustMsrp,
        },
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to adjust prices");
      }

      const count = res.count ?? affectedProducts.length;

      // Update local state and cache immediately so admin table updates instantly
      const updatedList = productsList.map((p) => {
        let isAffected = false;
        if (adjustScope === "all") isAffected = true;
        else if (adjustScope === "selected") isAffected = selectedIds.includes(p.id);
        else if (adjustScope === "size") {
          const target = adjustSize.trim().toLowerCase();
          const pSize = (p.productSize || "").trim().toLowerCase();
          isAffected = pSize === target || pSize.includes(target);
        } else if (adjustScope === "category") {
          const target = adjustCategory.toLowerCase();
          isAffected =
            (p.category || "").toLowerCase() === target ||
            (p.parentCategory || "").toLowerCase() === target ||
            (p.subCategory || "").toLowerCase() === target;
        }
        if (isAffected) {
          const { price: newSalePrice } = calculateAdjustedPrices(p);
          return { ...p, salePrice: newSalePrice };
        }
        return p;
      });
      syncLocalProducts(updatedList);
      queryClient.setQueryData(["admin_all_products"], updatedList);
      queryClient.setQueryData(["products"], updatedList);

      // Invalidate queries so admin table and shop get updated prices from server
      queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
      queryClient.invalidateQueries({ queryKey: ["admin_bulk_prices_all_catalog"] });
      queryClient.invalidateQueries({ queryKey: ["all_products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });

      const targetLabel =
        adjustScope === "size"
          ? `${adjustSize} Size`
          : adjustScope === "category"
            ? `${adjustCategory}`
            : adjustScope === "selected"
              ? "Selected"
              : "Catalog";

      const desc =
        adjustMode === "percent_increase"
          ? `+${adjustValue}%`
          : adjustMode === "percent_decrease"
            ? `-${adjustValue}%`
            : adjustMode === "fixed_increase"
              ? `+$${adjustValue}`
              : `-$${adjustValue}`;

      triggerToast(
        `🎉 Sale price adjustment (${desc}) applied to all ${count.toLocaleString()} ${targetLabel} products!`,
      );
      setPriceAdjustModalOpen(false);
    } catch (err: any) {
      console.error("Failed to apply bulk price adjustment:", err);
      triggerToast(err?.message || "Error saving price adjustments to database.");
    } finally {
      setIsAdjustingPrices(false);
    }
  };

  // Bulk Import CSV/Excel State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [parsedProducts, setParsedProducts] = useState<Product[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importProgress, setImportProgress] = useState<{ current: number; total: number } | null>(
    null,
  );
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Single Add / Edit Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isMarkingOutOfStock, setIsMarkingOutOfStock] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Notification State
  const [toast, setToast] = useState("");

  // Form Fields State for all Schema Attributes (matching extracted_products_catalog.xlsx)
  const [parentCategory, setParentCategory] = useState("POOL & SPA");
  const [subCategory, setSubCategory] = useState("Automation");
  const [brand, setBrand] = useState("Pentair");
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [sku, setSku] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [price, setPrice] = useState(299.99);
  const [salePrice, setSalePrice] = useState<number | "">("");
  const [stock, setStock] = useState(25);
  const [productSize, setProductSize] = useState("Medium");
  const [details, setDetails] = useState("");
  const [img, setImg] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [description, setDescription] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [review1, setReview1] = useState("");
  const [review2, setReview2] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  // Derive categories dynamically from loaded products (reflects actual DB values)
  const dynamicCategories = useMemo(() => {
    const cats = new Set<string>();
    productsList.forEach((p) => {
      if (p.category) cats.add(p.category);
      if (p.parentCategory) cats.add(p.parentCategory);
      if (p.subCategory) cats.add(p.subCategory);
    });
    return Array.from(cats).sort();
  }, [productsList]);

  // Since filtering and pagination are now server-side, productsList is already the correct page
  const filteredProducts = productsList;

  const paginatedProducts = productsList;

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredProducts.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const executeBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkDeleting(true);

    const total = selectedIds.length;
    const idsToDelete = [...selectedIds];
    setDeleteProgress({ current: 0, total });

    const batchSize = 100;
    for (let i = 0; i < idsToDelete.length; i += batchSize) {
      const batch = idsToDelete.slice(i, i + batchSize);
      try {
        await bulkDeleteProductsDb({ data: { ids: batch } });
      } catch (err) {
        console.error("Failed batch delete:", err);
      }
      const current = Math.min(i + batchSize, total);
      setDeleteProgress({ current, total });
    }

    const deleteSet = new Set(idsToDelete);
    const updated = productsList.filter((p) => !deleteSet.has(p.id));
    syncLocalProducts(updated);

    setSelectedIds([]);
    setShowBulkDeleteModal(false);
    setIsBulkDeleting(false);
    setDeleteProgress(null);
    triggerToast(`Successfully deleted ${total} product${total > 1 ? "s" : ""} from database.`);

    invalidateProductsCache(queryClient);
    queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
  };

  const handleBulkUpdateUnits = async () => {
    try {
      setIsUpdatingUnits(true);
      const targetIds = bulkUnitsScope === "selected" ? selectedIds : undefined;
      const res = await bulkUpdateStockDb({
        data: {
          ids: targetIds,
          scope: bulkUnitsScope,
          stock: Number(bulkUnitsValue) || 0,
          mode: bulkUnitsMode,
        },
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to update units");
      }

      // Invalidate queries so admin table and stock counts reload immediately
      invalidateProductsCache(queryClient);
      queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
      queryClient.invalidateQueries({ queryKey: ["admin_bulk_prices_all_catalog"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["all_products"] });

      const count =
        res.count ?? (bulkUnitsScope === "selected" ? selectedIds.length : stockCounts.zero);
      const desc =
        bulkUnitsMode === "set"
          ? `Set to ${bulkUnitsValue} units`
          : `Added +${bulkUnitsValue} units`;
      triggerToast(
        `🎉 Successfully updated stock (${desc}) for ${count.toLocaleString()} products!`,
      );
      setShowBulkUnitsModal(false);
      if (bulkUnitsScope === "selected") {
        setSelectedIds([]);
      }
    } catch (err: any) {
      console.error("Bulk update units failed:", err);
      triggerToast(err?.message || "Error updating product units.");
    } finally {
      setIsUpdatingUnits(false);
    }
  };

  const deleteProduct = async () => {
    if (!deleteId) return;
    const item = productsList.find((p) => p.id === deleteId);
    const updated = productsList.filter((p) => p.id !== deleteId);
    syncLocalProducts(updated);
    queryClient.setQueryData(["admin_all_products"], updated);
    queryClient.setQueryData(["products"], updated);
    triggerToast(`Product '${item?.name}' removed from catalog.`);
    setDeleteId(null);

    try {
      await deleteProductDb({ data: { id: deleteId } });
      invalidateProductsCache(queryClient);
      queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
      queryClient.invalidateQueries({ queryKey: ["all_products"] });
    } catch (err) {
      console.error("Failed to delete product from DB:", err);
    }
  };

  const handleDeleteAllProducts = async () => {
    if (
      !confirm(
        "Are you sure you want to PERMANENTLY remove ALL products from both the website and the database?",
      )
    )
      return;
    setIsBulkDeleting(true);
    try {
      await deleteAllProductsDb();
      syncLocalProducts([]);
      setSelectedIds([]);
      queryClient.setQueryData(["admin_all_products"], []);
      queryClient.setQueryData(["products"], []);
      triggerToast("All products removed from website and database.");
      invalidateProductsCache(queryClient);
      queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
      queryClient.invalidateQueries({ queryKey: ["all_products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      console.error("Failed to delete all products:", err);
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Native Excel (.xlsx) & CSV Template Downloader
  const downloadSampleExcel = async () => {
    let XLSX = typeof window !== "undefined" ? (window as any).XLSX : null;
    if (!XLSX && typeof document !== "undefined") {
      try {
        XLSX = await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
          script.onload = () => resolve((window as any).XLSX);
          script.onerror = () => reject(new Error("Failed to load Excel library"));
          document.head.appendChild(script);
        });
      } catch (err) {
        console.error("Failed to load XLSX for template download", err);
      }
    }

    const sampleData = [
      {
        Category: "Pool & Spa",
        "Sub Category": "Pumps",
        Manufacturer: "Pentair",
        Name: "SuperFlo VS 1.5 HP Variable Speed Pump",
        "Display Name": "Pentair SuperFlo VS 1.5 HP Energy Efficient Pump",
        SKU: "011533",
        Price: 1249.99,
        "Qty Available": 35,
        "Product Size": "Medium Freight",
        Details: "1.5 HP, 115V/230V, Variable Speed, Ultra Quiet",
        "Image Link": commingSoonImg,
        "SEO Keywords": "pentair, pool pump, superflo, variable speed, energy star",
        "Product Description":
          "The Pentair SuperFlo VS Pump brings the energy savings of variable speed technology to standard pool applications at an affordable price.",
        Specifications:
          "Warranty: 2 Years Limited; Volts: 115V/230V; Horsepower: 1.5 HP; Port Size: 1.5 inch",
        "5-Star Review 1":
          "Extremely quiet operation and reduced our electric bill by nearly 65% in the first month!",
        "5-Star Review 2": "Commercial grade durability. Easy installation for pool technicians.",
      },
      {
        Category: "Pool & Spa",
        "Sub Category": "Heaters",
        Manufacturer: "Hayward",
        Name: "Universal H-Series 400K BTU Natural Gas Heater",
        "Display Name": "Hayward Universal H-Series 400,000 BTU Gas Pool Heater",
        SKU: "H400FDN",
        Price: 2899.0,
        "Qty Available": 18,
        "Product Size": "Heavy Freight (LTL)",
        Details: "400K BTU, Natural Gas, Cupro Nickel Heat Exchanger, Low NOx",
        "Image Link": commingSoonImg,
        "SEO Keywords": "hayward, pool heater, h-series, 400k btu, natural gas",
        "Product Description":
          "Hayward Universal H-Series heaters represent the executive standard of high efficiency performance for in-ground pools and spas.",
        Specifications:
          "Warranty: 3 Years Limited; Fuel: Natural Gas; Heating Capacity: 400000 BTU; Heat Exchanger: Cupro Nickel",
        "5-Star Review 1":
          "Heats our 25,000 gallon pool in under 4 hours. Unmatched heating performance!",
        "5-Star Review 2": "Solid construction and straightforward digital LED interface.",
      },
      {
        Category: "Pool & Spa",
        "Sub Category": "Salt Systems",
        Manufacturer: "Jandy",
        Name: "TruClear Salt Chlorinator System 30k",
        "Display Name": "Jandy TruClear Compact Salt Water Chlorination Generator",
        SKU: "TRU30K",
        Price: 849.5,
        "Qty Available": 22,
        "Product Size": "Standard Parcel",
        Details: "30,000 Gallon Capacity, Transparent Cell Window, Self-Cleaning",
        "Image Link": commingSoonImg,
        "SEO Keywords": "jandy, salt system, truclear, chlorinator, saltwater pool",
        "Product Description":
          "Compact salt chlorination generator designed for easy installation and crystal clear pool water.",
        Specifications:
          "Warranty: 2 Years Limited; Pool Size: Up to 30000 Gallons; Output: 0.93 lbs/day",
        "5-Star Review 1": "Water feels smooth as silk and no harsh chlorine odor. Fantastic unit!",
        "5-Star Review 2": "Easy to inspect cell window and very reliable control panel.",
      },
    ];

    try {
      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Products Template");
      XLSX.writeFile(workbook, "poolsby_product_import_template.xlsx");
      triggerToast("Downloaded native Excel (.xlsx) product import template!");
    } catch (err) {
      console.error("XLSX template write error:", err);
      const csvContent = generateSampleCSV();
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "poolsby_product_import_template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("Downloaded CSV product import template!");
    }
  };

  // Full Catalog Excel (.xlsx) Exporter
  const handleExportExcel = async () => {
    setIsExporting(true);
    triggerToast("⏳ Preparing Excel export of all products...");
    try {
      let exportItems: Product[] = [];
      try {
        const res = await getAllProductsForExportDb();
        if (res.success && Array.isArray(res.products) && res.products.length > 0) {
          exportItems = res.products;
        }
      } catch (err) {
        console.error("Failed to fetch all products from DB for export:", err);
      }

      if (exportItems.length === 0) {
        exportItems = defaultProductsList.length > 0 ? defaultProductsList : productsList;
      }

      if (exportItems.length === 0) {
        triggerToast("No products found to export.");
        setIsExporting(false);
        return;
      }

      const rows = exportItems.map(formatProductToExcelRow);
      const worksheet = XLSX.utils.json_to_sheet(rows);

      // Auto-fit generous column widths
      worksheet["!cols"] = [
        { wch: 18 }, // Category
        { wch: 18 }, // Sub Category
        { wch: 18 }, // Manufacturer
        { wch: 38 }, // Name
        { wch: 42 }, // Display Name
        { wch: 16 }, // SKU
        { wch: 12 }, // Price
        { wch: 14 }, // Qty Available
        { wch: 20 }, // Product Size
        { wch: 38 }, // Details
        { wch: 38 }, // Image Link
        { wch: 32 }, // SEO Keywords
        { wch: 55 }, // Product Description
        { wch: 48 }, // Specifications
        { wch: 45 }, // 5-Star Review 1
        { wch: 45 }, // 5-Star Review 2
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Products Catalog");

      const dateStr = new Date().toISOString().split("T")[0];
      const filename = `poolsby_products_catalog_${dateStr}.xlsx`;
      XLSX.writeFile(workbook, filename);

      triggerToast(`🎉 Successfully exported ${exportItems.length} products to ${filename}!`);
    } catch (err: any) {
      console.error("Export Excel error:", err);
      triggerToast("Failed to export Excel file: " + (err.message || "Unknown error"));
    } finally {
      setIsExporting(false);
    }
  };

  // Handle File Selection (XLSX, XLS, CSV, or JSON)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    try {
      const items = await parseExcelOrCSV(file);
      if (items.length === 0) {
        triggerToast("Could not parse products. Please check file headers or formatting.");
      } else {
        setParsedProducts(items);
        triggerToast(`🎉 Ready to import ${items.length} products from ${file.name}`);
      }
    } catch (err) {
      console.error("Error reading spreadsheet file:", err);
      triggerToast("Error reading file. Please ensure it is a valid CSV, XLSX, or XLS file.");
    }
  };

  // Execute Bulk Upload to MongoDB & Local Cache
  const executeBulkImport = async () => {
    if (parsedProducts.length === 0) return;
    setIsImporting(true);

    const total = parsedProducts.length;
    setImportProgress({ current: 0, total });

    const batchSize = 100;
    let hasError = false;

    for (let i = 0; i < total; i += batchSize) {
      const batch = parsedProducts.slice(i, i + batchSize);
      try {
        await bulkSaveProductsDb({ data: { products: batch } });
      } catch (err) {
        console.error("Bulk save error in batch:", err);
        hasError = true;
      }
      const current = Math.min(i + batchSize, total);
      setImportProgress({ current, total });
    }

    if (!hasError) {
      const combined = [...productsList, ...parsedProducts];
      syncLocalProducts(combined);
      queryClient.setQueryData(["admin_all_products"], combined);
      queryClient.setQueryData(["products"], combined);

      invalidateProductsCache(queryClient);
      queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
      queryClient.invalidateQueries({ queryKey: ["all_products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });

      triggerToast(`🎉 Successfully imported ${total} products to catalog & database!`);
      setImportModalOpen(false);
      setParsedProducts([]);
      setFileName("");
    } else {
      triggerToast("Error saving some products to database.");
    }

    setIsImporting(false);
    setImportProgress(null);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setParentCategory("POOL & SPA");
    setSubCategory("Automation");
    setBrand("Pentair");
    setName("");
    setDisplayName("");
    setSku("");
    setPartNumber("");
    setPrice(299.99);
    setSalePrice("");
    setStock(25);
    setProductSize("Medium");
    setDetails("");
    setImg("");
    setSeoKeywords("");
    setDescription("");
    setSpecifications("Brand: Pentair; Product Type: Pool equipment; Warranty: 2 Years Limited");
    setReview1("");
    setReview2("");
    setFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setParentCategory(p.parentCategory || "POOL & SPA");
    setSubCategory(p.subCategory || p.category || "Automation");
    setBrand(p.brand || "Pentair");
    setName(p.name || "");
    setDisplayName(p.displayName || p.name || "");
    setSku(p.sku || "");
    setPartNumber(p.partNumber || p.specs?.["Part Number"] || "");
    setPrice(p.price || 0);
    setSalePrice(p.salePrice ?? "");
    setStock(p.stock ?? 0);
    setProductSize(p.productSize || "Medium");
    setDetails(p.details || "");
    setImg(p.img || "");
    setSeoKeywords(p.seoKeywords || "");
    setDescription(p.description || "");

    const specStr =
      p.rawSpecifications ||
      (p.specs
        ? Object.entries(p.specs)
            .filter(([k, v]) => Boolean(k) && Boolean(v))
            .map(([k, v]) => `${k}: ${v}`)
            .join("; ")
        : "");
    setSpecifications(specStr);

    setReview1(p.reviews && p.reviews[0] ? p.reviews[0].content : "");
    setReview2(p.reviews && p.reviews[1] ? p.reviews[1].content : "");

    setFormOpen(true);
  };

  const handleMarkOutOfStock = async () => {
    if (!editingProduct) {
      setStock(0);
      return;
    }
    setIsMarkingOutOfStock(true);
    try {
      const res = await bulkUpdateStockDb({
        data: {
          ids: [editingProduct.id],
          scope: "selected",
          stock: 0,
          mode: "set",
        },
      });
      if (res.success) {
        setStock(0);
        setEditingProduct({ ...editingProduct, stock: 0 });
        invalidateProductsCache(queryClient);
        queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
        queryClient.invalidateQueries({ queryKey: ["product-detail", editingProduct.id] });
        queryClient.invalidateQueries({ queryKey: ["quick_dashboard_stats"] });
        queryClient.invalidateQueries({ queryKey: ["full_dashboard_metrics"] });
        triggerToast(
          `Product '${editingProduct.displayName || editingProduct.name}' is now marked as Out of Stock!`,
        );
        setFormOpen(false);
      } else {
        triggerToast(`Failed to mark product out of stock: ${res.error || "Unknown error"}`);
      }
    } catch (err: any) {
      console.error("Mark out of stock failed:", err);
      triggerToast("Error updating product stock status.");
    } finally {
      setIsMarkingOutOfStock(false);
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brand.trim() || !sku.trim()) {
      triggerToast("Please fill in required fields (Name, Brand/Manufacturer, SKU).");
      return;
    }

    setIsSavingProduct(true);

    try {
      // Parse specifications string into key-value map
      const specsMap: Record<string, string> = {};
      if (specifications.trim()) {
        const parts = specifications.split(/;|\||\n/);
        parts.forEach((part) => {
          const colon = part.indexOf(":");
          if (colon !== -1) {
            const k = part.substring(0, colon).trim();
            const v = part.substring(colon + 1).trim();
            if (k && v) specsMap[k] = v;
          } else if (part.trim()) {
            specsMap[`Spec ${Object.keys(specsMap).length + 1}`] = part.trim();
          }
        });
      }
      if (partNumber.trim()) {
        specsMap["Part Number"] = partNumber.trim();
      }
      if (sku.trim() && !specsMap["SKU"]) {
        specsMap["SKU"] = sku.trim();
      }

      const idSlug = sku.trim().toLowerCase().replace(/[^a-z0-9]/g, "-");

      // Construct 5-star customer reviews
      const reviewsArr: Review[] = [];
      if (review1.trim()) {
        reviewsArr.push({
          id: `rev-1-${idSlug}`,
          author: editingProduct?.reviews?.[0]?.author || "Verified Trade Pro",
          rating: 5,
          date: editingProduct?.reviews?.[0]?.date || "Verified Purchase",
          title: editingProduct?.reviews?.[0]?.title || "Commercial & Service Pro Fitment",
          content: review1.trim(),
        });
      }
      if (review2.trim()) {
        reviewsArr.push({
          id: `rev-2-${idSlug}`,
          author: editingProduct?.reviews?.[1]?.author || "Verified Pool Owner",
          rating: 5,
          date: editingProduct?.reviews?.[1]?.date || "Verified Purchase",
          title: editingProduct?.reviews?.[1]?.title || "Direct OEM Replacement",
          content: review2.trim(),
        });
      }

      const finalImg = img.trim() !== "" ? img.trim() : commingSoonImg;
      const finalCatalogName = name.trim();
      const finalDisplayName = displayName.trim() || finalCatalogName;
      const finalCat = subCategory.trim() || parentCategory.trim() || "Automation";
      const finalDesc =
        description.trim() ||
        `${finalDisplayName} (${partNumber.trim() ? `Part #${partNumber.trim()}` : `SKU ${sku.trim()}`}) supplied for commercial and residential swimming pool systems.`;
      const finalSalePrice =
        salePrice !== "" && salePrice !== undefined && Number(salePrice) > 0
          ? Number(salePrice)
          : undefined;
      const basePrice = Number(price) || 0;

      if (editingProduct) {
        const updatedProduct: Product = {
          ...editingProduct,
          name: finalCatalogName,
          displayName: finalDisplayName,
          brand: brand.trim(),
          category: finalCat,
          parentCategory: parentCategory.trim(),
          subCategory: subCategory.trim(),
          price: basePrice,
          salePrice: finalSalePrice,
          msrp: Math.round(basePrice * 1.25 * 100) / 100,
          sku: sku.trim(),
          partNumber: partNumber.trim(),
          stock: Number(stock) || 0,
          productSize: productSize.trim() || "Medium",
          details: details.trim(),
          description: finalDesc,
          seoKeywords: seoKeywords.trim(),
          rawSpecifications: specifications.trim(),
          img: finalImg,
          specs: specsMap,
          reviews: reviewsArr,
        };

        const res = await saveProductDb({ data: { product: updatedProduct } });
        if (res.success) {
          triggerToast(`Product '${finalDisplayName}' updated in database!`);
        } else {
          triggerToast(`Error updating product in DB: ${res.error || "Unknown error"}`);
        }

        invalidateProductsCache(queryClient);
        queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
        queryClient.invalidateQueries({ queryKey: ["product-detail", editingProduct.id] });
        queryClient.invalidateQueries({ queryKey: ["quick_dashboard_stats"] });
        queryClient.invalidateQueries({ queryKey: ["full_dashboard_metrics"] });
      } else {
        const newId = `p-${idSlug}`;
        const newProduct: Product = {
          id: newId,
          name: finalCatalogName,
          displayName: finalDisplayName,
          brand: brand.trim(),
          category: finalCat,
          parentCategory: parentCategory.trim(),
          subCategory: subCategory.trim(),
          price: basePrice,
          salePrice: finalSalePrice,
          msrp: Math.round(basePrice * 1.25 * 100) / 100,
          rating: 5.0,
          img: finalImg,
          sku: sku.trim(),
          partNumber: partNumber.trim(),
          stock: Number(stock) || 0,
          productSize: productSize.trim() || "Medium",
          details: details.trim(),
          description: finalDesc,
          seoKeywords: seoKeywords.trim(),
          rawSpecifications: specifications.trim(),
          specs: specsMap,
          reviews: reviewsArr,
        };

        const res = await saveProductDb({ data: { product: newProduct } });
        if (res.success) {
          triggerToast(`🎉 Product '${finalDisplayName}' saved to database!`);
        } else {
          triggerToast(`Error saving product to DB: ${res.error || "Unknown error"}`);
        }

        invalidateProductsCache(queryClient);
        queryClient.invalidateQueries({ queryKey: ["admin_all_products"] });
        queryClient.invalidateQueries({ queryKey: ["quick_dashboard_stats"] });
        queryClient.invalidateQueries({ queryKey: ["full_dashboard_metrics"] });
      }

      setFormOpen(false);
    } catch (err: any) {
      console.error("Failed to save product:", err);
      triggerToast("Error saving product: " + (err.message || "Unknown error"));
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      triggerToast("Image must be smaller than 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const res = await uploadImage({
          data: {
            filename: file.name,
            base64: base64String,
          },
        });

        if (res.success && res.url) {
          setImg(res.url);
          triggerToast("Image uploaded successfully!");
        } else {
          triggerToast(res.error || "Failed to upload image.");
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      triggerToast("Error reading file.");
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl flex items-center gap-2 shadow-lg text-xs font-bold"
          >
            <CheckCircle className="size-4.5 text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header and Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl xs:text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2 sm:gap-3 flex-wrap">
            <span>Products Catalog</span>
            <span className="text-xs sm:text-xs font-bold bg-slate-100 text-slate-600 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-slate-200">
              {dbLoading
                ? "Loading..."
                : stockFilter === "zero"
                  ? `${totalProducts.toLocaleString()} items (0 Units Out of Stock)`
                  : stockFilter === "low"
                    ? `${totalProducts.toLocaleString()} items (Low Stock)`
                    : stockFilter === "in_stock"
                      ? `${totalProducts.toLocaleString()} items (In Stock)`
                      : searchTerm || selectedCategory !== "all"
                        ? `${totalProducts.toLocaleString()} items (filtered)`
                        : `${totalProducts.toLocaleString()} items`}
            </span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Manage wholesale products, inventories, and pricing metrics.
          </p>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {productsList.length > 0 && (
            <button
              onClick={handleDeleteAllProducts}
              className="py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-600 hover:text-white font-extrabold text-xs sm:text-xs shadow-xs hover:shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              <Trash2 className="size-3.5" /> <span>Delete All</span>
            </button>
          )}
          <button
            onClick={() => {
              setBulkUnitsScope(selectedIds.length > 0 ? "selected" : "zero_stock");
              setShowBulkUnitsModal(true);
            }}
            className="py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 hover:bg-cyan-600 hover:text-white font-extrabold text-xs sm:text-xs shadow-xs hover:shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            title="Bulk update inventory units across products"
          >
            <Package className="size-3.5" /> <span>Bulk Units</span>
          </button>
          <button
            onClick={() => setPriceAdjustModalOpen(true)}
            className="py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white font-extrabold text-xs sm:text-xs shadow-xs hover:shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            <TrendingUp className="size-3.5" /> <span>Bulk Prices</span>
          </button>
          <button
            onClick={handleExportExcel}
            disabled={isExporting}
            className="py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-600 hover:text-white font-extrabold text-xs sm:text-xs shadow-xs hover:shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Export all products to Excel file (.xlsx)"
          >
            {isExporting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" /> <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="size-3.5" /> <span>Export Excel</span>
              </>
            )}
          </button>
          <button
            onClick={() => setImportModalOpen(true)}
            className="py-2 sm:py-2.5 px-3 sm:px-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white font-extrabold text-xs sm:text-xs shadow-xs hover:shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="size-3.5" /> <span>Import Excel</span>
          </button>
          <button
            onClick={openAddModal}
            className="py-2 sm:py-2.5 px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black text-xs sm:text-xs shadow-md hover:shadow-lg hover:brightness-110 flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer border border-cyan-400/40"
          >
            <Plus className="size-4" /> <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Interactive Stock & Catalog KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Catalog Card */}
        <button
          type="button"
          onClick={() => {
            setStockFilter("all");
            setCurrentPage(1);
          }}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            stockFilter === "all"
              ? "bg-blue-50/70 border-blue-400 shadow-md ring-2 ring-blue-500/20"
              : "bg-white border-slate-200/70 hover:border-slate-300 shadow-xs hover:shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Total Catalog
            </span>
            <div className="size-7 sm:size-8 rounded-xl bg-blue-100 text-blue-600 grid place-items-center">
              <ShoppingBag className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-slate-900">
              {stockCounts.total.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">All catalog SKUs</p>
          </div>
        </button>

        {/* 0 Units / Out of Stock Card */}
        <button
          type="button"
          onClick={() => {
            setStockFilter(stockFilter === "zero" ? "all" : "zero");
            setCurrentPage(1);
          }}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            stockFilter === "zero"
              ? "bg-rose-50 border-rose-400 shadow-md ring-2 ring-rose-500/30"
              : "bg-white border-slate-200/70 hover:border-rose-200 shadow-xs hover:shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-rose-600 flex items-center gap-1">
              <span>0 Units</span>
              <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded font-black">Out of Stock</span>
            </span>
            <div className="size-7 sm:size-8 rounded-xl bg-rose-100 text-rose-600 grid place-items-center">
              <AlertTriangle className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-rose-600 flex items-baseline gap-2">
              <span>{stockCounts.zero.toLocaleString()}</span>
              <span className="text-xs font-bold text-rose-500">
                {stockFilter === "zero" ? "Viewing Active" : "Click to view"}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Items with 0 inventory</p>
          </div>
        </button>

        {/* Low Stock (<10) Card */}
        <button
          type="button"
          onClick={() => {
            setStockFilter(stockFilter === "low" ? "all" : "low");
            setCurrentPage(1);
          }}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            stockFilter === "low"
              ? "bg-amber-50 border-amber-400 shadow-md ring-2 ring-amber-500/30"
              : "bg-white border-slate-200/70 hover:border-amber-200 shadow-xs hover:shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-600">
              Low Stock (&lt;10)
            </span>
            <div className="size-7 sm:size-8 rounded-xl bg-amber-100 text-amber-600 grid place-items-center">
              <AlertTriangle className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-amber-600 flex items-baseline gap-2">
              <span>{stockCounts.low.toLocaleString()}</span>
              <span className="text-xs font-bold text-amber-500">
                {stockFilter === "low" ? "Viewing Active" : "Click to view"}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Reorder threshold</p>
          </div>
        </button>

        {/* In Stock (10+) Card */}
        <button
          type="button"
          onClick={() => {
            setStockFilter(stockFilter === "in_stock" ? "all" : "in_stock");
            setCurrentPage(1);
          }}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
            stockFilter === "in_stock"
              ? "bg-emerald-50 border-emerald-400 shadow-md ring-2 ring-emerald-500/30"
              : "bg-white border-slate-200/70 hover:border-emerald-200 shadow-xs hover:shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              In Stock (10+)
            </span>
            <div className="size-7 sm:size-8 rounded-xl bg-emerald-100 text-emerald-600 grid place-items-center">
              <CheckCircle className="size-3.5 sm:size-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-emerald-600 flex items-baseline gap-2">
              <span>{stockCounts.inStock.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-500">
                {stockFilter === "in_stock" ? "Viewing Active" : "Click to view"}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Healthy inventory</p>
          </div>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_200px_200px] gap-3 sm:gap-4 bg-white border border-slate-200/60 p-3.5 sm:p-4 rounded-2xl sm:rounded-[2rem] shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-3 sm:top-3.5 size-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by SKU, Part Number, Manufacturer, or Display Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 h-10 sm:h-11 border border-slate-200 bg-slate-50 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white transition-all"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="h-10 sm:h-11 px-3 border border-slate-200 bg-slate-50 rounded-xl text-xs font-bold focus:outline-none focus:border-primary focus:bg-white cursor-pointer"
        >
          <option value="all">All Categories</option>
          {dynamicCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => {
            setStockFilter(e.target.value as any);
            setCurrentPage(1);
          }}
          className={`h-10 sm:h-11 px-3 border rounded-xl text-xs font-bold focus:outline-none focus:bg-white cursor-pointer transition-colors ${
            stockFilter === "zero"
              ? "border-rose-400 bg-rose-50 text-rose-700"
              : stockFilter === "low"
                ? "border-amber-400 bg-amber-50 text-amber-700"
                : stockFilter === "in_stock"
                  ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-50 text-slate-700"
          }`}
        >
          <option value="all">Stock: All ({stockCounts.total.toLocaleString()})</option>
          <option value="zero">⚠️ 0 Units Only ({stockCounts.zero.toLocaleString()})</option>
          <option value="low">⚡ Low Stock &lt;10 ({stockCounts.low.toLocaleString()})</option>
          <option value="in_stock">✅ In Stock 10+ ({stockCounts.inStock.toLocaleString()})</option>
        </select>
      </div>

      {/* Bulk Action Toolbar Banner */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-2xl sm:rounded-[1.5rem] flex flex-col xs:flex-row xs:items-center justify-between shadow-xl border border-slate-800 gap-3 sm:gap-4"
          >
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="size-6 sm:size-7 rounded-full bg-rose-500/20 text-rose-400 font-bold text-xs grid place-items-center border border-rose-500/30 shrink-0">
                {selectedIds.length}
              </span>
              <span className="text-xs font-bold text-slate-200 truncate">
                {selectedIds.length} product{selectedIds.length > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap">
              <button
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Deselect All
              </button>
              <button
                onClick={() => {
                  setBulkUnitsScope("selected");
                  setShowBulkUnitsModal(true);
                }}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 sm:gap-2 shadow-lg transition active:scale-95 cursor-pointer"
              >
                <Package className="size-3.5 sm:size-4" /> <span>Update Units ({selectedIds.length})</span>
              </button>
              <button
                onClick={() => setShowBulkDeleteModal(true)}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 sm:gap-2 shadow-lg transition active:scale-95 cursor-pointer"
              >
                <Trash2 className="size-3.5 sm:size-4" /> <span>Delete ({selectedIds.length})</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products Table (Desktop & Mobile Responsive Dual Mode) */}
      <div className="bg-white border border-slate-200/60 rounded-2xl sm:rounded-[2rem] overflow-hidden shadow-sm">
        {/* Mobile Product Card List (< md screens) */}
        <div className="block md:hidden divide-y divide-slate-100">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map((p) => {
              const isLow = p.stock < 10;
              const isSelected = selectedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`p-3.5 transition-colors ${isSelected ? "bg-amber-50/60" : "hover:bg-slate-50/50"}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="pt-1 shrink-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleSelectOne(p.id, e.target.checked)}
                        className="size-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                      />
                    </div>

                    <div className="size-14 rounded-xl bg-slate-100/80 border border-slate-200/50 flex items-center justify-center overflow-hidden shrink-0">
                      {p.img ? (
                        <img
                          src={p.img}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="size-full object-contain p-1"
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith("/assets/commingsoon.png"))
                              e.currentTarget.src = "/assets/commingsoon.png";
                          }}
                        />
                      ) : (
                        <Package className="size-5 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">
                        {p.displayName || p.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-600">
                          {p.brand?.replace(/Swim Distributors/gi, "Pool Supply Wholesalers")}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-slate-700">SKU: {p.sku}</span>
                        {(p.partNumber || p.specs?.["Part Number"]) && (
                          <>
                            <span>•</span>
                            <span className="font-mono font-bold text-cyan-700">
                              Part #: {p.partNumber || p.specs?.["Part Number"]}
                            </span>
                          </>
                        )}
                        {p.productSize && (
                          <>
                            <span>•</span>
                            <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                              Size: {p.productSize}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-slate-100">
                        <div>
                          <div className="flex items-baseline gap-2.5 flex-wrap">
                            <div>
                              <span className="text-xs uppercase font-bold text-slate-400 block leading-none mb-0.5">
                                Price
                              </span>
                              <span className="font-black text-sm text-slate-900">
                                {formatUSD(p.price)}
                              </span>
                            </div>
                            {p.salePrice && p.salePrice > 0 && (
                              <div>
                                <span className="text-xs uppercase font-bold text-emerald-600 block leading-none mb-0.5">
                                  Sale Price
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="font-black text-sm text-emerald-700">
                                    {formatUSD(p.salePrice)}
                                  </span>
                                  {p.salePrice > p.price && (
                                    <span className="text-xs font-black bg-emerald-100 text-emerald-700 border border-emerald-300/60 px-1 py-0.2 rounded">
                                      +{Math.round(((p.salePrice - p.price) / p.price) * 100)}%
                                    </span>
                                  )}
                                  {p.salePrice < p.price && (
                                    <span className="text-xs font-black bg-amber-100 text-amber-700 border border-amber-300/60 px-1 py-0.2 rounded">
                                      -{Math.round(((p.price - p.salePrice) / p.price) * 100)}%
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {(p.stock ?? 0) <= 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-extrabold">
                                <PackageX className="size-3" />
                                Out of Stock
                              </span>
                            ) : (
                              <>
                                {isLow && (
                                  <AlertTriangle className="size-3 text-rose-500 animate-pulse" />
                                )}
                                <span
                                  className={`text-xs ${isLow ? "text-rose-600 font-bold" : "text-slate-500"}`}
                                >
                                  {p.stock} in stock
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditModal(p)}
                            className="size-8 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 grid place-items-center transition cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit className="size-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="size-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 grid place-items-center transition cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 text-slate-400 font-semibold text-xs">
              No products matching search or filters.
            </div>
          )}
        </div>

        {/* Desktop Table (>= md screens) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider">
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredProducts.length > 0 && selectedIds.length === filteredProducts.length
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="size-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                    title="Select All Products"
                  />
                </th>
                <th className="p-4 font-bold">Image</th>
                <th className="p-4 font-bold">Display Name / Manufacturer</th>
                <th className="p-4 font-bold">SKU</th>
                <th className="p-4 font-bold">Part Number</th>
                <th className="p-4 font-bold">Category</th>
                <th className="p-4 font-bold text-center">Size</th>
                <th className="p-4 font-bold text-right">Price</th>
                <th className="p-4 font-bold text-right">Sale Price</th>
                <th className="p-4 font-bold text-center">Qty Available</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {paginatedProducts.length > 0 ? (
                paginatedProducts.map((p) => {
                  const isLow = p.stock < 10;
                  const isSelected = selectedIds.includes(p.id);
                  const partNum = p.partNumber || p.specs?.["Part Number"] || "";
                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-slate-50/50 transition-colors group ${isSelected ? "bg-amber-50/50" : ""}`}
                    >
                      <td className="p-4 w-12 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectOne(p.id, e.target.checked)}
                          className="size-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                        />
                      </td>
                      <td className="p-4">
                        <div className="size-12 rounded-xl bg-slate-100/80 border border-slate-200/50 flex items-center justify-center overflow-hidden">
                          {p.img ? (
                            <img
                              src={p.img}
                              alt={p.displayName || p.name}
                              referrerPolicy="no-referrer"
                              className="size-full object-contain p-1"
                              onError={(e) => {
                                if (!e.currentTarget.src.endsWith("/assets/commingsoon.png"))
                                  e.currentTarget.src = "/assets/commingsoon.png";
                              }}
                            />
                          ) : (
                            <Package className="size-5 text-slate-400" />
                          )}
                        </div>
                      </td>
                      <td className="p-4 max-w-[280px]">
                        <div className="font-bold text-slate-900 truncate">
                          {p.displayName || p.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 truncate">
                          {p.brand?.replace(/Swim Distributors/gi, "Pool Supply Wholesalers")}
                          {p.name && p.displayName && p.name !== p.displayName
                            ? ` • ${p.name}`
                            : ""}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-slate-800 font-mono">{p.sku}</td>
                      <td className="p-4 font-bold font-mono text-cyan-700">
                        {partNum ? (
                          <span className="px-2 py-0.5 rounded bg-cyan-50 border border-cyan-200/80 text-cyan-800">
                            {partNum}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600">
                          {p.subCategory || p.category}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold border ${p.productSize ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-slate-50 text-slate-400 border-slate-200"}`}
                        >
                          {p.productSize || "—"}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="font-bold text-slate-900">{formatUSD(p.price)}</div>
                      </td>
                      <td className="p-4 text-right">
                        {p.salePrice && p.salePrice > 0 ? (
                          <div>
                            <div className="font-bold text-emerald-700">
                              {formatUSD(p.salePrice)}
                            </div>
                            {p.salePrice > p.price && (
                              <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-emerald-700 bg-emerald-100/80 border border-emerald-300/60 px-1.5 py-0.5 rounded-md mt-0.5 shadow-2xs">
                                +{Math.round(((p.salePrice - p.price) / p.price) * 100)}%
                              </span>
                            )}
                            {p.salePrice < p.price && (
                              <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-amber-700 bg-amber-100/80 border border-amber-300/60 px-1.5 py-0.5 rounded-md mt-0.5 shadow-2xs">
                                -{Math.round(((p.price - p.salePrice) / p.price) * 100)}%
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 font-semibold">—</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {(p.stock ?? 0) <= 0 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold whitespace-nowrap">
                              <PackageX className="size-3.5" />
                              Out of Stock
                            </span>
                          ) : (
                            <>
                              {isLow && (
                                <AlertTriangle className="size-3.5 text-rose-500 animate-pulse" />
                              )}
                              <span className={isLow ? "text-rose-600 font-bold" : "text-slate-800"}>
                                {p.stock} units
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            to="/products/$productId"
                            params={{ productId: p.id }}
                            target="_blank"
                            className="size-8 rounded-lg hover:bg-slate-100 text-slate-600 grid place-items-center transition cursor-pointer"
                            title="View Product Details Page"
                          >
                            <ExternalLink className="size-4" />
                          </Link>
                          <button
                            onClick={() => openEditModal(p)}
                            className="size-8 rounded-lg hover:bg-slate-100 text-blue-600 grid place-items-center transition cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit className="size-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="size-8 rounded-lg hover:bg-slate-100 text-rose-600 grid place-items-center transition cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-slate-400 font-semibold">
                    No products matching search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 px-4 sm:px-5 py-3 bg-slate-50/50 gap-2.5 sm:gap-0">
            <span className="text-xs sm:text-xs text-slate-400 font-semibold">
              Showing {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, totalProducts)} of {totalProducts.toLocaleString()}{" "}
              products
            </span>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="size-7 sm:size-8 rounded-lg hover:bg-slate-200 disabled:opacity-30 grid place-items-center transition cursor-pointer"
              >
                <ChevronLeft className="size-4 text-slate-600" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page = i + 1;
                if (totalPages > 5) {
                  if (currentPage <= 3) page = i + 1;
                  else if (currentPage >= totalPages - 2) page = totalPages - 4 + i;
                  else page = currentPage - 2 + i;
                }
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`size-7 sm:size-8 rounded-lg text-xs sm:text-xs font-bold transition cursor-pointer ${page === currentPage ? "bg-slate-900 text-white" : "hover:bg-slate-200 text-slate-600"}`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="size-7 sm:size-8 rounded-lg hover:bg-slate-200 disabled:opacity-30 grid place-items-center transition cursor-pointer"
              >
                <ChevronRight className="size-4 text-slate-600" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Import Excel / CSV Modal */}
      <AnimatePresence>
        {importModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => !isImporting && setImportModalOpen(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-24px)] max-w-2xl bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200/60 p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 sm:pb-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="size-9 sm:size-11 rounded-xl sm:rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center shrink-0">
                    <FileSpreadsheet className="size-5 sm:size-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                      Bulk Import Products
                    </h3>
                    <p className="text-xs sm:text-xs text-slate-500">
                      Upload product list CSV or Excel export into database.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setImportModalOpen(false)}
                  className="size-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 grid place-items-center transition cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Sample Template Download Bar */}
              <div className="bg-emerald-50/70 border border-emerald-200/60 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-bold text-emerald-900 block">Need a sample format?</span>
                  <span className="text-emerald-700 text-xs">
                    Download our 16-column sample template (.xlsx) with preconfigured pool
                    categories, shipping sizes & schemas.
                  </span>
                </div>
                <button
                  onClick={downloadSampleExcel}
                  className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100/50 transition shrink-0 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <Download className="size-3.5" /> <span>Download Template</span>
                </button>
              </div>

              {/* Dropzone File Upload */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-emerald-500 bg-slate-50/60 hover:bg-emerald-50/30 p-5 sm:p-6 rounded-xl sm:rounded-2xl text-center cursor-pointer transition-all space-y-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <UploadCloud className="size-8 sm:size-10 text-emerald-600 mx-auto" />
                <div className="text-xs font-bold text-slate-700">
                  {fileName ? (
                    <span className="text-emerald-700 font-extrabold">{fileName}</span>
                  ) : (
                    "Click to select or drag & drop Excel (.csv, .xlsx, .json)"
                  )}
                </div>
                <p className="text-xs text-slate-400 font-semibold">
                  Supports CSV (UTF-8), Excel CSV, or JSON exports
                </p>
              </div>

              {/* Parsed Products Preview Table */}
              {parsedProducts.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 px-1">
                    <span>Parsed Catalog Preview</span>
                    <span className="text-emerald-600 bg-emerald-50 px-2 sm:px-2.5 py-0.5 rounded-full border border-emerald-200 text-xs">
                      {parsedProducts.length} items ready
                    </span>
                  </div>

                  <div className="max-h-40 sm:max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs text-slate-700 bg-white">
                    {parsedProducts.slice(0, 6).map((p, idx) => (
                      <div key={idx} className="p-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{p.name}</div>
                          <div className="text-xs text-slate-400 flex items-center gap-1.5 flex-wrap">
                            <span>
                              {p.brand} • {p.category}
                            </span>
                            {p.productSize && (
                              <span className="font-semibold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">
                                Size: {p.productSize}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-emerald-700">${p.price}</div>
                          <div className="text-xs text-slate-400 font-mono">SKU: {p.sku}</div>
                        </div>
                      </div>
                    ))}
                    {parsedProducts.length > 6 && (
                      <div className="p-2 text-center text-xs font-bold text-slate-400 bg-slate-50">
                        ...and {parsedProducts.length - 6} more products
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              {isImporting && importProgress && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Importing products...</span>
                    <span>
                      {importProgress.current} / {importProgress.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${(importProgress.current / importProgress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Import Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 sm:gap-3 pt-2">
                <button
                  onClick={() => {
                    setImportModalOpen(false);
                    setParsedProducts([]);
                    setFileName("");
                  }}
                  disabled={isImporting}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={executeBulkImport}
                  disabled={parsedProducts.length === 0 || isImporting}
                  className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isImporting ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  <span>
                    Import {parsedProducts.length > 0 ? `${parsedProducts.length} Items` : "File"}
                  </span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add / Edit Form Modal */}
      <AnimatePresence>
        {formOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setFormOpen(false)}
              className="fixed inset-0 z-50 bg-black"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-51 w-[calc(100vw-24px)] max-w-2xl bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200/60 p-4 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 sm:pb-4 mb-4 sm:mb-6">
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                  {editingProduct ? "Edit Wholesale Product" : "Add New Wholesale Product"}
                </h3>
                <button
                  onClick={() => setFormOpen(false)}
                  className="size-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 grid place-items-center transition cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <form onSubmit={saveProduct} className="space-y-3.5 sm:space-y-4">
                {/* Section 1: Classification */}
                <div className="bg-slate-50 border border-slate-200/70 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl space-y-2.5 sm:space-y-3">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    1. Categorization & Brand
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className="block text-xs font-bold text-slate-600 mb-1">
                        Parent Category
                      </span>
                      <select
                        value={parentCategory}
                        onChange={(e) => setParentCategory(e.target.value)}
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                      >
                        <option value="POOL & SPA">POOL & SPA</option>
                        <option value="PARTS & HARDWARE">PARTS & HARDWARE</option>
                        <option value="CHEMICALS">CHEMICALS</option>
                        <option value="MAINTENANCE & CLEANING">MAINTENANCE & CLEANING</option>
                        <option value="SAFETY & ACCESSIBILITY">SAFETY & ACCESSIBILITY</option>
                        <option value="SHOP ALL">SHOP ALL</option>
                        <option value="Pool & Spa">Pool & Spa</option>
                        <option value="Parts & Hardware">Parts & Hardware</option>
                        <option value="Chemicals">Chemicals</option>
                        <option value="Maintenance & Cleaning">Maintenance & Cleaning</option>
                        <option value="Safety & Accessibility">Safety & Accessibility</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-xs font-bold text-slate-600 mb-1">
                        Sub Category
                      </span>
                      <select
                        value={subCategory}
                        onChange={(e) => setSubCategory(e.target.value)}
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-xs font-bold text-slate-600 mb-1">
                        Manufacturer (Brand)
                      </span>
                      <input
                        type="text"
                        required
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="e.g. Pentair, Hayward, Jandy"
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold focus:outline-none focus:border-indigo-500 transition"
                      />
                    </label>
                  </div>
                </div>

                {/* Section 2: Product Titles & Identifiers (Name, Display Name, SKU, Part Number) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Name (Catalog / System Name)
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Powerflex Detachable Rope 150' w/tab"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Display Name (Public Title)
                    </span>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Coverstar Powerflex Detachable Rope 150' with Tab"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      SKU
                    </span>
                    <input
                      type="text"
                      required
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="e.g. CAC2062150"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-cyan-700 mb-1">
                      Part Number
                    </span>
                    <input
                      type="text"
                      value={partNumber}
                      onChange={(e) => setPartNumber(e.target.value)}
                      placeholder="e.g. CAC2062150 (optional if different or same as SKU)"
                      className="w-full h-9 px-3 rounded-xl border border-cyan-200 bg-cyan-50/40 text-xs font-mono font-bold text-cyan-900 focus:outline-none focus:border-cyan-500 transition"
                    />
                  </label>
                </div>

                {/* Section 3: Pricing, Stock & Product Size */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Wholesale Price ($)
                    </span>
                    <input
                      type="number"
                      required
                      min={0.01}
                      step="0.01"
                      value={price === 0 ? "" : price}
                      onChange={(e) => setPrice(e.target.value === "" ? 0 : Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-extrabold focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
                      Sale Price ($)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="e.g. 349.99"
                      value={salePrice === "" ? "" : salePrice}
                      onChange={(e) =>
                        setSalePrice(e.target.value === "" ? "" : Number(e.target.value))
                      }
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-extrabold text-emerald-700 focus:outline-none focus:border-emerald-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Qty Available (Stock)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={Number.isNaN(stock) ? "" : stock}
                      onChange={(e) =>
                        setStock(e.target.value === "" ? 0 : Math.max(0, Number(e.target.value)))
                      }
                      className={`w-full h-9 px-3 rounded-xl border text-xs font-extrabold focus:outline-none transition ${
                        stock <= 0
                          ? "border-rose-300 bg-rose-50 text-rose-700 focus:border-rose-500"
                          : "border-slate-200 bg-slate-50 text-slate-900 focus:border-indigo-500"
                      }`}
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Product Size (Shipping Tier)
                    </span>
                    <input
                      type="text"
                      value={productSize}
                      onChange={(e) => setProductSize(e.target.value)}
                      placeholder="e.g. Medium Freight, Small, Large"
                      list="product-size-datalist"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-none focus:border-indigo-500 transition"
                    />
                    <datalist id="product-size-datalist">
                      <option value="Small" />
                      <option value="Medium" />
                      <option value="Large" />
                      <option value="Small Package" />
                      <option value="Medium Parcel" />
                      <option value="Medium Freight" />
                      <option value="Heavy Freight (LTL)" />
                      <option value="Oversized Skid" />
                      <option value="Standard" />
                    </datalist>
                  </label>
                </div>

                {/* Quick Stock Availability Control */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border ${
                    stock <= 0
                      ? "bg-rose-50/80 border-rose-200"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {stock <= 0 ? (
                      <PackageX className="size-4 text-rose-600 shrink-0" />
                    ) : (
                      <CheckCircle className="size-4 text-emerald-600 shrink-0" />
                    )}
                    <div className="text-xs">
                      <span className="font-bold text-slate-700">Stock Status: </span>
                      {stock <= 0 ? (
                        <span className="font-extrabold text-rose-600">
                          Out of Stock (0 units)
                        </span>
                      ) : (
                        <span className="font-extrabold text-emerald-700">
                          In Stock ({stock} units available)
                        </span>
                      )}
                    </div>
                  </div>
                  {stock <= 0 ? (
                    <button
                      type="button"
                      onClick={() => setStock(25)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                    >
                      Set Back In Stock (25)
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isMarkingOutOfStock || isSavingProduct}
                      onClick={handleMarkOutOfStock}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                      {isMarkingOutOfStock ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <PackageX className="size-3.5" />
                      )}
                      <span>Product is Out of Stock</span>
                    </button>
                  )}
                </div>

                {/* Section 4: Details & Image */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Feature Details / Short Summary
                    </span>
                    <input
                      type="text"
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="e.g. 1.5 HP, 115V/230V, Variable Speed, Ultra Quiet"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <div className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Image Link (URL or Upload)
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={img}
                        onChange={(e) => setImg(e.target.value)}
                        placeholder="https://... or click upload"
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition min-w-0"
                      />
                      <label className="h-9 px-3 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition">
                        {isUploading ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="size-3.5" />
                        )}
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Section 5: SEO Keywords & Specs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      SEO Keywords
                    </span>
                    <input
                      type="text"
                      value={seoKeywords}
                      onChange={(e) => setSeoKeywords(e.target.value)}
                      placeholder="e.g. pentair, pool pump, superflo, variable speed"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Specifications
                    </span>
                    <input
                      type="text"
                      value={specifications}
                      onChange={(e) => setSpecifications(e.target.value)}
                      placeholder="e.g. Warranty: 2 Years; Volts: 115V/230V; HP: 1.5 HP"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition"
                    />
                  </label>
                </div>

                {/* Section 6: Product Description */}
                <label className="block">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Product Description
                  </span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter full commercial product description, features, and specs (optional)..."
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-indigo-500 transition resize-none"
                  />
                </label>

                {/* Section 7: 5-Star Customer Reviews */}
                <div className="bg-amber-50/60 border border-amber-200/70 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl space-y-2.5 sm:space-y-3">
                  <div className="flex items-center gap-2">
                    <Star className="size-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                      5-Star Verified Customer Reviews
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs font-bold text-amber-800 mb-1">
                        5-Star Review 1
                      </span>
                      <textarea
                        rows={2}
                        value={review1}
                        onChange={(e) => setReview1(e.target.value)}
                        placeholder="e.g. Extremely quiet operation and reduced our electric bill by 65%!"
                        className="w-full p-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:outline-none focus:border-amber-500 transition resize-none"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-xs font-bold text-amber-800 mb-1">
                        5-Star Review 2
                      </span>
                      <textarea
                        rows={2}
                        value={review2}
                        onChange={(e) => setReview2(e.target.value)}
                        placeholder="e.g. Commercial grade durability and easy installation for technicians."
                        className="w-full p-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:outline-none focus:border-amber-500 transition resize-none"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-slate-100">
                  <div>
                    {editingProduct && (
                      <button
                        type="button"
                        disabled={isMarkingOutOfStock || isSavingProduct || (editingProduct.stock ?? 0) <= 0 && stock <= 0}
                        onClick={handleMarkOutOfStock}
                        className="px-4 py-2 sm:py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {isMarkingOutOfStock ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <PackageX className="size-3.5" />
                        )}
                        <span>
                          {(editingProduct.stock ?? 0) <= 0 && stock <= 0
                            ? "Already Out of Stock"
                            : "Product is Out of Stock"}
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5 sm:gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUploading || isSavingProduct || isMarkingOutOfStock}
                      className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-gradient-ocean text-white font-semibold text-xs hover:opacity-95 transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                    >
                      {isSavingProduct && <Loader2 className="size-3.5 animate-spin" />}
                      <span>{editingProduct ? "Save Changes" : "Create Product"}</span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Single Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteId(null)}
              className="fixed inset-0 z-[60] bg-black"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-24px)] max-w-sm bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200/60 p-5 sm:p-6 text-center shadow-[0_8px_30px_rgb(0,0,0,0.08)]"
            >
              <AlertTriangle className="size-10 sm:size-12 text-rose-500 mx-auto animate-bounce mb-2 sm:mb-3" />
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">Delete Product</h3>
              <p className="text-xs text-slate-500 mt-1.5 sm:mt-2 leading-relaxed">
                Are you sure you want to delete this product? This will remove the item from active
                consumer catalog grids. This action cannot be undone.
              </p>

              <div className="flex gap-2.5 sm:gap-3 mt-5 sm:mt-6 justify-center">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteProduct}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 transition cursor-pointer"
                >
                  Delete Item
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bulk Delete Modal */}
      <AnimatePresence>
        {showBulkDeleteModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => !isBulkDeleting && setShowBulkDeleteModal(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-24px)] max-w-md bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200/60 p-4 sm:p-6 shadow-2xl space-y-3 sm:space-y-4 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-rose-100 text-rose-600 grid place-items-center shrink-0">
                  <Trash2 className="size-5 sm:size-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                    Delete {selectedIds.length} Products?
                  </h3>
                  <p className="text-xs sm:text-xs text-slate-500 mt-0.5">
                    This will permanently remove the selected items from database & catalog.
                  </p>
                </div>
              </div>

              <div className="max-h-36 sm:max-h-44 overflow-y-auto bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-xs space-y-1 text-left scrollbar-thin">
                {productsList
                  .filter((p) => selectedIds.includes(p.id))
                  .slice(0, 6)
                  .map((p) => (
                    <div key={p.id} className="font-semibold text-slate-700 truncate">
                      • {p.name} <span className="text-xs text-slate-400">({p.sku})</span>
                    </div>
                  ))}
                {selectedIds.length > 6 && (
                  <div className="text-slate-400 font-bold pt-1 text-xs">
                    ...and {selectedIds.length - 6} more items
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 sm:gap-3 justify-end pt-2">
                <button
                  onClick={() => setShowBulkDeleteModal(false)}
                  disabled={isBulkDeleting}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={executeBulkDelete}
                  disabled={isBulkDeleting}
                  className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition flex items-center gap-1.5 sm:gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isBulkDeleting ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  <span>Delete ({selectedIds.length})</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bulk Update Units (Stock) Modal */}
      <AnimatePresence>
        {showBulkUnitsModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => !isUpdatingUnits && setShowBulkUnitsModal(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-24px)] max-w-lg bg-white rounded-2xl sm:rounded-[2rem] border border-slate-200/60 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-cyan-100 text-cyan-600 grid place-items-center shrink-0">
                    <Package className="size-5 sm:size-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                      Bulk Update Units (Stock)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Quickly update inventory counts across catalog products.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBulkUnitsModal(false)}
                  disabled={isUpdatingUnits}
                  className="size-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Scope Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Target Scope
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBulkUnitsScope("selected")}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                      bulkUnitsScope === "selected"
                        ? "border-cyan-500 bg-cyan-50/50 ring-2 ring-cyan-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-800">Selected Products</span>
                    <span className="text-[11px] text-cyan-700 font-bold">
                      {selectedIds.length} item{selectedIds.length !== 1 ? "s" : ""} selected
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkUnitsScope("zero_stock")}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                      bulkUnitsScope === "zero_stock"
                        ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-800">All 0-Unit Products</span>
                    <span className="text-[11px] text-rose-600 font-bold">
                      {stockCounts.zero.toLocaleString()} out of stock
                    </span>
                  </button>
                </div>
              </div>

              {/* Mode Selection: Set exact vs Increase */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Adjustment Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBulkUnitsMode("set")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer text-center ${
                      bulkUnitsMode === "set"
                        ? "border-cyan-500 bg-cyan-600 text-white shadow-xs"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    Set Exact Quantity
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkUnitsMode("increase")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer text-center ${
                      bulkUnitsMode === "increase"
                        ? "border-cyan-500 bg-cyan-600 text-white shadow-xs"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    Add to Existing Stock (+)
                  </button>
                </div>
              </div>

              {/* Units Input & Quick Presets */}
              <div className="space-y-2 bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
                  {bulkUnitsMode === "set" ? "New Stock Value (Units)" : "Units to Add (+)"}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={bulkUnitsValue}
                    onChange={(e) => setBulkUnitsValue(Math.max(0, parseInt(e.target.value) || 0))}
                    className="flex-1 h-11 px-3.5 rounded-xl border border-slate-300 bg-white font-black text-slate-900 text-base focus:outline-none focus:border-cyan-500 shadow-inner"
                  />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setBulkUnitsValue((v) => Math.max(0, v - 5))}
                      className="h-11 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 font-bold text-xs text-slate-700 cursor-pointer"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkUnitsValue((v) => v + 10)}
                      className="h-11 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 font-bold text-xs text-slate-700 cursor-pointer"
                    >
                      +10
                    </button>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[11px] font-bold text-slate-400 mr-1">Presets:</span>
                  {[0, 10, 25, 50, 100, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setBulkUnitsValue(preset);
                        setBulkUnitsMode("set");
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        bulkUnitsValue === preset && bulkUnitsMode === "set"
                          ? "bg-cyan-100 border-cyan-400 text-cyan-800"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {preset === 0 ? "0 (Out of stock)" : `${preset} units`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Preview List */}
              {bulkUnitsScope === "selected" && selectedIds.length > 0 && (
                <div className="max-h-32 overflow-y-auto bg-slate-50 border border-slate-200/60 rounded-xl p-3 text-xs space-y-1.5 scrollbar-thin">
                  <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    Preview Affected Items ({selectedIds.length})
                  </div>
                  {productsList
                    .filter((p) => selectedIds.includes(p.id))
                    .slice(0, 5)
                    .map((p) => (
                      <div key={p.id} className="flex items-center justify-between font-semibold text-slate-700">
                        <span className="truncate max-w-[280px]">• {p.name}</span>
                        <span className="text-xs font-mono shrink-0">
                          <span className={p.stock < 10 ? "text-rose-600" : "text-slate-500"}>{p.stock}</span>
                          {" → "}
                          <span className="text-cyan-600 font-black">
                            {bulkUnitsMode === "set" ? bulkUnitsValue : p.stock + bulkUnitsValue}
                          </span>
                        </span>
                      </div>
                    ))}
                  {selectedIds.length > 5 && (
                    <div className="text-slate-400 font-bold pt-0.5 text-xs">
                      ...and {selectedIds.length - 5} more items
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5 sm:gap-3 justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkUnitsModal(false)}
                  disabled={isUpdatingUnits}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBulkUpdateUnits}
                  disabled={isUpdatingUnits || (bulkUnitsScope === "selected" && selectedIds.length === 0)}
                  className="px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-xs transition flex items-center gap-1.5 sm:gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isUpdatingUnits ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Package className="size-3.5" />
                      <span>
                        Apply {bulkUnitsValue} Units to{" "}
                        {bulkUnitsScope === "selected"
                          ? `${selectedIds.length} Selected`
                          : `${stockCounts.zero.toLocaleString()} 0-Unit`} Products
                      </span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bulk Price Adjustment Modal */}
      <AnimatePresence>
        {priceAdjustModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => !isAdjustingPrices && setPriceAdjustModalOpen(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-24px)] max-w-xl bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-200/80 p-4 sm:p-8 shadow-2xl space-y-4 sm:space-y-6 max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-600 grid place-items-center shrink-0">
                    <TrendingUp className="size-5 sm:size-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                      Bulk Price Adjuster
                    </h3>
                    <p className="text-xs sm:text-xs text-slate-500 mt-0.5">
                      Adjust pricing across catalog by percentage or fixed dollar amounts
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPriceAdjustModalOpen(false)}
                  className="size-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition cursor-pointer"
                >
                  <X className="size-4 text-slate-500" />
                </button>
              </div>

              {/* Step 1: Target Scope */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    1. Target Scope
                  </span>
                  {isLoadingAllProducts && (
                    <span className="text-xs text-indigo-600 font-bold flex items-center gap-1">
                      <Loader2 className="size-3 animate-spin" /> Loading all products...
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "all", label: "All Products", count: totalBulkCount },
                    { id: "size", label: "By Size", count: sizeProductsCount },
                    { id: "category", label: "By Category", count: categoryProductsCount },
                    { id: "selected", label: "Selected Only", count: selectedIds.length },
                  ].map((s) => {
                    const active = adjustScope === s.id;
                    const disabled = s.id === "selected" && selectedIds.length === 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setAdjustScope(s.id as any)}
                        className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-bold shadow-xs ring-1 ring-indigo-500/30"
                            : disabled
                              ? "opacity-40 cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
                        }`}
                      >
                        <div className="text-xs font-bold leading-tight">{s.label}</div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {s.count.toLocaleString()} items
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Product Size Selector when Size scope is active */}
                {adjustScope === "size" && (
                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Select Target Product Size:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["Small", "Medium", "Large"] as const).map((size) => {
                        const target = size.toLowerCase();
                        const count = bulkPoolProducts.filter((p) => {
                          const pSize = (p.productSize || "").trim().toLowerCase();
                          return pSize === target || pSize.includes(target);
                        }).length;
                        const isSelected = adjustSize.toLowerCase() === target;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setAdjustSize(size)}
                            className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                              isSelected
                                ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-extrabold shadow-xs ring-2 ring-indigo-500/20"
                                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                            }`}
                          >
                            <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1.5">
                              <Package
                                className={`size-3.5 ${isSelected ? "text-indigo-600" : "text-slate-400"}`}
                              />
                              <span>{size}</span>
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 ${isSelected ? "text-indigo-600 font-bold" : "text-slate-400"}`}
                            >
                              {count.toLocaleString()} products
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Category Dropdown when Category scope is active */}
                {adjustScope === "category" && (
                  <div className="pt-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Select Target Category:
                    </label>
                    <select
                      value={adjustCategory}
                      onChange={(e) => setAdjustCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold focus:outline-none focus:border-indigo-500"
                    >
                      {CATEGORIES.map((cat) => {
                        const target = cat.toLowerCase();
                        const count = bulkPoolProducts.filter(
                          (p) =>
                            (p.category || "").toLowerCase() === target ||
                            (p.parentCategory || "").toLowerCase() === target ||
                            (p.subCategory || "").toLowerCase() === target,
                        ).length;
                        return (
                          <option key={cat} value={cat}>
                            {cat} ({count.toLocaleString()} products)
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>

              {/* Step 2: Adjustment Mode */}
              <div className="space-y-2">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  2. Adjustment Method
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "percent_increase", label: "+ % Increase", sub: "e.g. +10%" },
                    { id: "percent_decrease", label: "- % Decrease", sub: "e.g. -5%" },
                    { id: "fixed_increase", label: "+ $ Fixed", sub: "e.g. +$25" },
                    { id: "fixed_decrease", label: "- $ Fixed", sub: "e.g. -$10" },
                  ].map((m) => {
                    const active = adjustMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAdjustMode(m.id as any)}
                        className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? "border-indigo-600 bg-indigo-600 text-white font-bold shadow-xs"
                            : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                        }`}
                      >
                        <div className="text-xs">{m.label}</div>
                        <div
                          className={`text-xs ${active ? "text-indigo-100" : "text-slate-400"}`}
                        >
                          {m.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Value Input & Presets */}
              <div className="space-y-2">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  3. Enter{" "}
                  {adjustMode.startsWith("percent") ? "Percentage Value (%)" : "Dollar Amount ($)"}
                </span>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-3 text-slate-400 font-extrabold text-sm">
                      {adjustMode.startsWith("percent") ? "%" : "$"}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step={adjustMode.startsWith("percent") ? "1" : "0.5"}
                      value={adjustValue}
                      onChange={(e) => setAdjustValue(Math.max(0, Number(e.target.value)))}
                      className="w-full h-11 pl-9 pr-4 rounded-xl border border-slate-200 bg-slate-50 font-black text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>

                  {/* Dynamic Preset Buttons for % and $ (Increase & Decrease) */}
                  <div className="flex flex-wrap gap-1">
                    {(adjustMode.startsWith("percent")
                      ? [5, 10, 15, 20, 25]
                      : [5, 10, 25, 50, 100]
                    ).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAdjustValue(val)}
                        className={`px-2.5 py-1.5 sm:py-2 rounded-lg border text-xs font-extrabold transition cursor-pointer flex-1 sm:flex-none ${
                          adjustValue === val
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {adjustMode.includes("decrease") ? "-" : "+"}
                        {adjustMode.startsWith("percent") ? `${val}%` : `$${val}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 4: Options */}
              <div className="bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-200/80 p-3.5 sm:p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adjustMsrp}
                    onChange={(e) => setAdjustMsrp(e.target.checked)}
                    className="size-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Proportionally Adjust MSRP Retail Price
                    </div>
                    <div className="text-xs text-slate-500">
                      Applies the same percentage or fixed delta to manufacturer list price
                    </div>
                  </div>
                </label>
              </div>

              {/* Step 5: Live Sample Calculation Preview */}
              {affectedProducts.length > 0 &&
                (() => {
                  const sTerm = previewSearch.trim().toLowerCase();
                  const filteredPreview = sTerm
                    ? affectedProducts.filter(
                        (p) =>
                          (p.name || "").toLowerCase().includes(sTerm) ||
                          (p.sku || "").toLowerCase().includes(sTerm) ||
                          (p.brand || "").toLowerCase().includes(sTerm),
                      )
                    : affectedProducts;
                  const shownItems = filteredPreview.slice(0, previewLimit);

                  return (
                    <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-xs sm:text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                          Live Preview ({affectedProducts.length.toLocaleString()} items affected)
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">
                          Showing {shownItems.length} of {filteredPreview.length.toLocaleString()}
                        </span>
                      </div>

                      {/* Preview search filter */}
                      {affectedProducts.length > 5 && (
                        <div className="relative">
                          <Search className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Filter preview by name, SKU, or brand..."
                            value={previewSearch}
                            onChange={(e) => setPreviewSearch(e.target.value)}
                            className="w-full pl-8 pr-3 h-8 rounded-lg border border-indigo-200/80 bg-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      )}

                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs scrollbar-thin">
                        {shownItems.map((p) => {
                          const { price: newP } = calculateAdjustedPrices(p);
                          const diff = newP - p.price;
                          return (
                            <div
                              key={p.id}
                              className="flex flex-col xs:flex-row xs:items-center justify-between bg-white p-2.5 rounded-xl border border-indigo-100 gap-1.5 xs:gap-0"
                            >
                              <div className="truncate font-semibold text-slate-700 max-w-[240px] flex items-center gap-1.5">
                                <span className="truncate">{p.name}</span>
                                <span className="text-xs text-slate-400 shrink-0">({p.sku})</span>
                                {p.productSize && (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                                    {p.productSize}
                                  </span>
                                )}
                              </div>
                              <div className="text-left xs:text-right shrink-0">
                                <span className="text-slate-400 text-xs mr-1.5 font-medium">
                                  Cost: ${p.price.toFixed(2)}
                                </span>
                                <span className="font-extrabold text-emerald-700">
                                  Sale Price: ${newP.toFixed(2)}
                                </span>
                                <span
                                  className={`ml-1.5 text-xs font-bold px-1.5 py-0.5 rounded ${diff >= 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
                                >
                                  {diff >= 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Show more button */}
                      {filteredPreview.length > previewLimit && (
                        <div className="flex justify-center pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewLimit((prev) => Math.min(prev + 50, filteredPreview.length))
                            }
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 px-3 py-1 rounded-lg hover:bg-indigo-50 transition cursor-pointer"
                          >
                            Show 50 More (Remaining:{" "}
                            {(filteredPreview.length - previewLimit).toLocaleString()})
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 sm:gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setPriceAdjustModalOpen(false)}
                  disabled={isAdjustingPrices}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-slate-100 font-semibold text-xs text-slate-500 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyPriceAdjustment}
                  disabled={isAdjustingPrices || affectedProducts.length === 0}
                  className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg flex items-center gap-2 transition disabled:opacity-50 cursor-pointer active:scale-97"
                >
                  {isAdjustingPrices ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />{" "}
                      <span>
                        Saving Changes to {affectedProducts.length.toLocaleString()} Products...
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingUp className="size-3.5" />{" "}
                      <span>Apply to {affectedProducts.length.toLocaleString()} Products</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
