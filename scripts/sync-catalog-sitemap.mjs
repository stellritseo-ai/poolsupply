import fs from "fs";
import path from "path";
import { MongoClient } from "mongodb";

/**
 * Read-only MongoDB export script to sync live salePrice, stock, brand, specs,
 * and images into scripts/catalog-sitemap-ids.json so sitemap-products.xml and
 * public/merchant-center-feed.xml match live checkout pricing to the exact cent.
 *
 * Usage: node --env-file=.env scripts/sync-catalog-sitemap.mjs
 */

const OUT_PATH = path.join(process.cwd(), "scripts/catalog-sitemap-ids.json");

async function main() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI in environment. Run with: node --env-file=.env scripts/sync-catalog-sitemap.mjs");
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();
  try {
    const db = client.db(process.env.MONGODB_DB || "aquapro");
    const col = db.collection("products");

    const docs = await col
      .find(
        {},
        {
          projection: {
            _id: 1,
            id: 1,
            sku: 1,
            partNumber: 1,
            name: 1,
            displayName: 1,
            brand: 1,
            category: 1,
            parentCategory: 1,
            subCategory: 1,
            img: 1,
            price: 1,
            salePrice: 1,
            msrp: 1,
            stock: 1,
            description: 1,
            details: 1,
            gtin: 1,
            upc: 1,
            specs: 1,
          },
        },
      )
      .toArray();

    const exported = docs
      .map((doc) => {
        const id = doc.id || doc._id?.toString();
        if (!id) return null;
        const wholesalePrice = Number(doc.price) || 0;
        const salePrice = Number(doc.salePrice) > 0 ? Number(doc.salePrice) : wholesalePrice;
        const gtin =
          doc.gtin ||
          doc.upc ||
          doc.specs?.GTIN ||
          doc.specs?.UPC ||
          doc.specs?.["UPC Code"] ||
          undefined;

        return {
          id,
          sku: doc.sku || "",
          partNumber: doc.partNumber || doc.specs?.["Part Number"] || doc.sku || "",
          name: doc.displayName || doc.name || "",
          brand: doc.brand || "",
          category: doc.category || "",
          parentCategory: doc.parentCategory || "",
          subCategory: doc.subCategory || "",
          img: doc.img || "",
          wholesalePrice,
          salePrice,
          price: salePrice,
          msrp: Number(doc.msrp) || 0,
          stock: Number(doc.stock) || 0,
          description: doc.description || doc.details || "",
          ...(gtin ? { gtin: String(gtin).replace(/\D/g, "") } : {}),
        };
      })
      .filter(Boolean);

    fs.writeFileSync(OUT_PATH, JSON.stringify(exported, null, 2));
    console.log(`Synced ${exported.length} live MongoDB products (with exact salePrice) -> ${OUT_PATH}`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Failed to sync catalog-sitemap-ids.json:", err);
  process.exit(1);
});
