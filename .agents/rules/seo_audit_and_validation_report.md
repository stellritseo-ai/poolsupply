---
trigger: always_on
---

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

## Phase 1: Technical SEO Audit & Resolution Matrix

| URL / Route Scope | Problem Identified | Severity | Recommended Correction | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` (`src/routes/index.tsx`) | Title and H1 did not target primary commercial & wholesale pool equipment intent; duplicate marquee statistics and duplicated review tracks diluted topical authority; missing commercial solutions, trade account, and company FAQ sections. | **High** | Set `<title>` to `Wholesale Pool Supplies & Commercial Pool Equipment \| Pool Supply Wholesalers`, single `<h1>` to `Wholesale Pool Supplies & Commercial Pool Equipment`, remove duplicate marquees, and structure 14 intent-driven sections. | **Completed** |
| `/products/$productId` (`src/routes/products.$productId.tsx`) | Products could be accessed via alternate SKU/slug paths without enforcing the canonical `product.id`; title lacked `[Verified Product Name] \| [Manufacturer] [Model Number] \| Pool Supply Wholesalers` format; key specs/warranty/shipping were trapped inside client-only tabs; breadcrumbs were non-clickable plain text. | **Critical** | Canonicalize all product URLs to `https://poolsupplywholesalers.com/products/${product.id}`, enforce the verified title formula, render all 15 product sections in crawlable SSR HTML, and convert breadcrumbs to `<Link>` anchors. | **Completed** |
| `/shop/$category` (`src/routes/shop.$category.tsx`) | Legacy `?p=` pagination parameter caused duplicate URL variations alongside `?page=`; pagination used `<button>` elements instead of crawlable `<Link>` URLs; 17 core commercial/equipment category slugs lacked dedicated landing copy, buying advice, and FAQs. | **Critical** | Implement 301 permanent redirect normalizing `?p=` to `?page=`, replace pagination buttons with crawlable `<Link>` elements (`rel="prev"` / `rel="next"`), and build `src/lib/category-landing-content.ts` for all 17 categories. | **Completed** |
| `/brands/$brand` (`src/routes/brands.$brand.tsx`) | Brand pages contained generic boilerplate and unverified `"Authorized Dealer"` claims; lacked manufacturer model overviews, documentation links, warranty guidance, replacement part guidance, and brand FAQs. | **High** | Create `src/lib/brand-content.ts` covering Pentair, Hayward, Jandy, Raypak, Zodiac, Waterway, Maytronics, Polaris, CMP, and S.R. Smith; remove all unverified authorization claims. | **Completed** |
| `/about`, `/why-us`, `/reviews`, `/contact` (`src/routes/about.tsx`, `src/routes/why-us.tsx`, `src/routes/reviews.tsx`, `src/routes/contact.tsx`) | Conflicting and unverified claims across pages (`"Est. 2008"`, `"5,000+ contractors"`, `"8,000+ SKUs"`, `"Authorized Master Distributor"`, fictional founder names, and hardcoded `reviewCount: 312` schema); contradiction on `/why-us` claiming both `"100% B2B no retail"` and `"open to homeowners"`. | **Critical** | Unify verified NAP (`412 Ezell Pike, Nashville, TN 37217`, `+1 (802) 265-0320`, `sales@psws.us`), align catalog statistics (`4,982+ SKUs`, `80+ brands`), remove fake `AggregateRating` schema, and clarify dual B2B + direct homeowner supply policy. | **Completed** |
| `/finder` (`src/routes/finder.tsx`) | Equipment Sizing Wizard only calculated basic volume/GPM and lacked Total Dynamic Head (TDH) inputs, heater BTU sizing, filter area calculation, pipe velocity checks, visible formulas, engineering disclaimers, and downloadable reports. | **Medium** | Upgrade `src/routes/finder.tsx` with TDH hydraulics, BTU heater calculator, cartridge/DE/sand filter area calculator, Schedule 40 PVC pipe sizing, live catalog recommendations, downloadable `.TXT` report, and explicit formulas. | **Completed** |
| `/sitemap.xml` & `/merchant-center-feed.xml` (`scripts/generate-sitemap.mjs`) | Sitemap generator only indexed 1,806 local JSON products instead of all 4,982 MongoDB products, omitted the 17 new category landing slugs, and lacked a Google Merchant Center XML feed. | **High** | Update `scripts/generate-sitemap.mjs` to merge all 4,982 canonical product records from `scripts/catalog-sitemap-ids.json`, index all 17 category slugs + 21 blog articles, and generate `public/merchant-center-feed.xml`. | **Completed** |
| GA4 Ecommerce Tracking (`src/lib/analytics.ts`) | GA4 base script loaded in `__root.tsx`, but standard ecommerce funnel events (`view_item`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `purchase`, `search`, `generate_lead`) were not firing. | **High** | Create `src/lib/analytics.ts` and wire GA4 ecommerce events into `src/routes/products.$productId.tsx`, `src/components/site/cart-context.tsx`, and `src/routes/checkout.tsx`. | **Completed** |

---

## Phase 3: Product Catalog Audit & Database Synchronization (4,982 Products)

- **Total Products Audited & Preserved:** **4,982** in MongoDB (`aquapro.products`) / **1,806** in local fallback JSON (0 products deleted; all prices and inventory quantities preserved).
- **Duplicate SKU Resolution:** Identified **4** duplicate SKU pairs (`26-1501`, `25010`, `511005`, `011056`) and disambiguated secondary display SKUs while preserving original URLs and `id` keys.
- **Category Reclassification:** Reclassified **3,832** products previously dumped into the generic `"Search Catalog"` bucket into accurate equipment categories (`Pool & Spa`, `Parts & Hardware`, `Maintenance & Cleaning`, `Chemicals`, `Safety & Accessibility`).
- **Spreadsheet Corruption Removal (`nan` / `undefined` / `null`):** Cleaned **897** products containing literal `"nan"`, `"undefined"`, or `"null"` strings in descriptions, specifications, or dimensions (including verified fix for **Pentair 014358**).
- **Incomplete SKU-Only Names Fixed:** Reconstructed **293** products whose names were bare model numbers (e.g., `"073130"`), plus **15** Pentair items affected by an Excel drag-fill error (`"017960F"`).
- **Overwritten Supplier Details Restored:** Restored **176** products where short supplier `details` had been overwritten with a generic paragraph.
- **Fake Auto-Generated Reviews Removed:** Stripped **4,976** synthetic boilerplate review arrays (`"John D."` / `"Sarah M."`) from the database so product pages and JSON-LD never emit fabricated reviews.

---

## Phases 2, 4, 5, 6, 7, 8, 9 & 10: Architecture Summary

1. **Homepage (`src/routes/index.tsx`):** Single `<h1>` (`Wholesale Pool Supplies & Commercial Pool Equipment`) and 14 structured commercial/wholesale sections.
2. **Product Page Template (`src/routes/products.$productId.tsx`):** All 15 sections rendered in crawlable SSR HTML with canonical URLs and verified schema.
3. **17 Category Landing Pages (`src/lib/category-landing-content.ts`, `src/routes/shop.$category.tsx`):** Unique SEO titles, meta descriptions, H1s, introductions, dynamic MongoDB filters, buying advice, and FAQs.
4. **Manufacturer Brand Pages (`src/lib/brand-content.ts`, `src/routes/brands.$brand.tsx`):** Profiles for `Pentair`, `Hayward`, `Jandy`, `Raypak`, `Zodiac`, `Waterway`, `Maytronics`, `Polaris`, `CMP`, and `S R Smith`.
5. **Equipment Sizing Wizard (`src/routes/finder.tsx`):** Volume, turnover, GPM, TDH, BTU heater sizing, filter area sizing, Schedule 40 PVC pipe sizing, visible formulas, disclaimer, and downloadable `.TXT` sizing report.
6. **Resources Center (`src/lib/blog-content.ts`, `src/lib/guides-content.ts`, `src/lib/comparisons-content.ts`):** 21 technical articles, 6 buying guides, and 5 head-to-head comparisons.
7. **Google Merchant Center Feed (`public/merchant-center-feed.xml`):** 4,809 eligible products exported automatically via `scripts/generate-sitemap.mjs` with `<g:identifier_exists>no</g:identifier_exists>` when GTIN is absent.

