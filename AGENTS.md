# Pool Supply Wholesalers — Master SEO & AI Search Transformation Report & Standing Rules

**Website:** https://poolsupplywholesalers.com/  
**Business:** Pool Supply Wholesalers (412 Ezell Pike, Nashville, TN 37217)  
**Phone:** +1 (802) 265-0320  
**Official Email:** `sales@psws.us` (Never use `@poolsupplywholesalers.com` emails)  
**Development Agency:** StellR IT LLC  

## Mandatory Guardrails for All Future Changes

1. **Official NAP & Contact Consistency:**
   - **Business Name:** Pool Supply Wholesalers
   - **Address:** 412 Ezell Pike, Nashville, TN 37217
   - **Phone:** +1 (802) 265-0320
   - **Email:** `sales@psws.us` (Must be used across all pages, footers, JSON-LD `Organization`/`ContactPoint` schemas, invoices, and admin settings).
   - **Hours:** Mon–Fri, 8:00 AM – 5:00 PM CT
2. **E-E-A-T & Claims Compliance:**
   - Never add unverified `"Authorized Dealer"` or `"Authorized Master Distributor"` claims.
   - Never add fabricated `AggregateRating` or synthetic review arrays to product pages or JSON-LD schemas (`AggregateRating` is only rendered when `realReviews.length > 0`).
   - Maintain accurate catalog metrics (`4,982+ SKUs`, `80+ brands`) and dual B2B trade + direct homeowner supply positioning.
3. **Catalog & Product Integrity:**
   - Preserve all **4,982** canonical MongoDB products (`aquapro.products`) and **1,806** fallback products (`src/lib/catalog-products.json`). Never delete products or invent GTINs, technical specs, or compatibility claims.
   - Always canonicalize product URLs to `https://poolsupplywholesalers.com/products/${product.id}`.
   - Product page `<title>` format: `[Verified Product Name] | [Manufacturer] [Model Number] | Pool Supply Wholesalers`.
4. **Category, Sitemap & Merchant Center Synchronization:**
   - Maintain `?p=` to `?page=` 301 canonicalization and crawlable `<Link>` pagination in `src/routes/shop.$category.tsx`.
   - When adding or updating products, categories, or articles, run `node scripts/generate-sitemap.mjs` (or `npm run build`) to regenerate `public/sitemap*.xml` and `public/merchant-center-feed.xml`.

---

## Reference Audit & Validation Report

See `.agents/rules/seo_audit_and_validation_report.md` for the full Phase 1–16 Technical SEO Audit & Validation Matrix.

