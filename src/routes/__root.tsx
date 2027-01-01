import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ServerCrash, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/components/site/cart-context";
import { CompareProvider } from "@/components/site/compare-context";
import { AuthProvider } from "@/components/site/auth-context";
import { CartDrawer } from "@/components/site/CartDrawer";
import { getGlobalSettings } from "@/lib/api/settings.functions";
import { getProductsDb } from "@/lib/api/products.functions";
import { syncLocalProducts } from "@/lib/products";
import { Toaster } from "@/components/ui/sonner";
import { FloatingChat } from "@/components/FloatingChat";
import { Analytics } from "@vercel/analytics/react";

// Suppress benign third-party browser extension message passing errors & hydration noise
if (typeof window !== "undefined") {
  // 1. Unhandled promise rejections from extensions (like Scrnli content-script-start.js)
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event?.reason;
    const msg = String(reason?.message || reason || "");
    const stack = String(reason?.stack || "");
    if (
      msg.includes("Could not establish connection") ||
      msg.includes("Receiving end does not exist") ||
      msg.includes("message port closed before a response was received") ||
      stack.includes("content-script") ||
      stack.includes("chrome-extension://") ||
      stack.includes("moz-extension://")
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  // 2. Global error events from extensions
  window.addEventListener("error", (event) => {
    const msg = String(event?.message || "");
    const filename = String(event?.filename || "");
    if (
      msg.includes("Could not establish connection") ||
      msg.includes("Receiving end does not exist") ||
      filename.includes("content-script") ||
      filename.includes("chrome-extension://") ||
      filename.includes("moz-extension://")
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  // 3. Filter React hydration mismatch caused by browser extension DOM mutations
  const originalConsoleError = console.error;
  console.error = function (...args: any[]) {
    const fullText = args.map((a) => (typeof a === "string" ? a : a?.message || "")).join(" ");
    if (
      fullText.includes("scrnli_recorder_root") ||
      fullText.includes("Could not establish connection. Receiving end does not exist") ||
      (fullText.includes("Hydration failed") &&
        (fullText.includes("extension") || fullText.includes("scrnli"))) ||
      (fullText.includes("server rendered HTML didn't match the client") &&
        fullText.includes("scrnli"))
    ) {
      return; // Safely ignore extension-injected DOM mismatches
    }
    originalConsoleError.apply(console, args);
  };
}

function NotFoundComponent() {
  useEffect(() => {
    document.title = "404 Page Not Found | Pool Supply Wholesalers";
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
          <Link
            to="/shop/$category"
            params={{ category: "all" }}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Browse Wholesale Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error instanceof Error ? error : new Error(String(error)), {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Wholesale Pool Supplies & Commercial Pool Equipment | Pool Supply Wholesalers" },
      {
        name: "description",
        content:
          "Shop pool pumps, heaters, filters, automation systems, pool parts and professional equipment from leading manufacturers. Explore Pool Supply Wholesalers.",
      },
      {
        name: "keywords",
        content:
          "wholesale pool supplies USA, commercial pool equipment wholesale, buy pool equipment online United States, wholesale pool supplies to public, pool equipment distributor USA, commercial pool pumps, variable speed pool pumps, gas pool heaters, pool cartridge filters, salt chlorinators, pentair intelliflo wholesale, hayward pool heater, jandy pro series, raypak pool heaters, pool contractor trade pricing, nationwide pool supply shipping",
      },
      { name: "author", content: "Pool Supply Wholesalers" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "google-site-verification", content: "CDr17vilh1CBHkk-IZPe0Lfqyifp7JGZ6sEvlMrx2Qc" },
      { name: "msvalidate.01", content: "028651FABCA0EB84B344A4A9221DFA02" },
      { name: "p:domain_verify", content: "3c0e481d59e293dcf841340939e5b999" },

      // Nationwide USA & Regional Geo targeting
      { name: "geo.region", content: "US-TN" },
      { name: "geo.placename", content: "Nashville, Tennessee, United States" },
      { name: "geo.position", content: "36.0966917;-86.6731171" },
      { name: "ICBM", content: "36.0966917, -86.6731171" },

      // Prevent iOS auto-linking of phone numbers
      { name: "format-detection", content: "telephone=no" },

      { name: "theme-color", content: "#020617" },
      { property: "og:site_name", content: "Pool Supply Wholesalers" },
      {
        property: "og:title",
        content: "Pool Supply Wholesalers — Direct Wholesale to Retail Pool Equipment",
      },
      {
        property: "og:description",
        content:
          "Direct wholesale to retail access to Pentair, Hayward, Jandy & Raypak commercial pool pumps, heaters, filters & automation. Same-day shipping nationwide.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.poolsupplywholesalers.com/" },
      { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Pool Supply Wholesalers — Commercial Pool Equipment" },
      { property: "og:locale", content: "en_US" },

      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@poolsupplywholesalers" },
      { name: "twitter:creator", content: "@poolsupplywholesalers" },
      {
        name: "twitter:title",
        content: "Pool Supply Wholesalers — Wholesale to Retail Pool Supplies",
      },
      {
        name: "twitter:description",
        content:
          "Wholesale to retail distributor for pool builders, service pros, and homeowners. Fast shipping from TN, CA, TX, and FL hubs.",
      },
      { name: "twitter:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
    ],
    links: [
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "512x512", href: "/favicon.png" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://js.stripe.com" },
      { rel: "dns-prefetch", href: "https://js.stripe.com" },
      { rel: "preconnect", href: "https://www.googletagmanager.com" },
      { rel: "dns-prefetch", href: "https://www.googletagmanager.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap",
      },
      // NOTE: no hreflang — single-language site. A root-level hreflang pointing at "/"
      // was being inherited by every page, telling Google all URLs were the homepage.
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Pool Supply Wholesalers",
      alternateName: ["PSW", "Pool Supply Wholesalers Online"],
      url: "https://www.poolsupplywholesalers.com",
      description:
        "Pool Supply Wholesalers — wholesale pool supplies and commercial equipment online at trade pricing.",
      publisher: {
        "@type": "Organization",
        name: "Pool Supply Wholesalers",
        url: "https://www.poolsupplywholesalers.com",
        logo: "https://www.poolsupplywholesalers.com/logo.png",
      },
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.poolsupplywholesalers.com/shop/all?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": ["Organization", "WholesaleStore", "Store"],
      name: "Pool Supply Wholesalers",
      alternateName: ["PSW", "Pool Supply Wholesalers Online"],
      url: "https://www.poolsupplywholesalers.com",
      logo: "https://www.poolsupplywholesalers.com/logo.png",
      image: "https://www.poolsupplywholesalers.com/about-hero.png",
      telephone: "+1-802-265-0320",
      email: "sales@psws.us",
      priceRange: "$$",
      description:
        "Wholesale and commercial pool equipment supplier offering pool pumps, gas heaters, heat pumps, cartridge and DE filters, automation systems, salt chlorine generators, and replacement parts from leading manufacturers.",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+1-802-265-0320",
        contactType: "customer service",
        email: "sales@psws.us",
        areaServed: "US",
        availableLanguage: "English",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "412 Ezell Pike",
        addressLocality: "Nashville",
        addressRegion: "TN",
        postalCode: "37217",
        addressCountry: "US",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 36.0966917,
        longitude: -86.6731171,
      },
      hasMap:
        "https://www.google.com/maps/place/Pool+Supply+Wholesalers/@36.0966917,-86.6731171,17z/data=!3m1!4b1!4m6!3m5!1s0x88646f70a84099cb:0x52606fa42aa95036!8m2!3d36.0966917!4d-86.6731171!16s%2Fg%2F11p7hb0fqz",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "17:00",
        },
      ],
      areaServed: {
        "@type": "Country",
        name: "United States",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Wholesale & Commercial Pool Equipment Catalog",
        itemListElement: [
          { "@type": "OfferCatalog", name: "Commercial & Variable Speed Pool Pumps" },
          { "@type": "OfferCatalog", name: "Gas Pool Heaters & Electric Heat Pumps" },
          { "@type": "OfferCatalog", name: "Commercial, Cartridge & DE Pool Filters" },
          { "@type": "OfferCatalog", name: "Salt Chlorine Generators & Replacement Cells" },
          { "@type": "OfferCatalog", name: "Pool Automation Systems & Controls" },
          { "@type": "OfferCatalog", name: "Pool Plumbing, Motors & Replacement Parts" },
        ],
      },
      sameAs: [
        "https://www.google.com/maps/place/Pool+Supply+Wholesalers/@36.0966917,-86.6731171,17z/data=!3m1!4b1!4m6!3m5!1s0x88646f70a84099cb:0x52606fa42aa95036!8m2!3d36.0966917!4d-86.6731171!16s%2Fg%2F11p7hb0fqz",
        "https://nextdoor.com/pages/pool-supply-wholesalers-nashville-tn/",
        "https://www.thomasnet.com/company/pool-supply-wholesalers-31016287/profile",
        "https://www.facebook.com/poolsupplywholesalers",
        "https://www.instagram.com/poolsupplywholesalers",
        "https://www.linkedin.com/company/pool-supply-wholesalers",
        "https://www.crunchbase.com/organization/pool-supply-wholesalers",
        "https://www.houzz.com/pro/webuser-391582461/pool-supply-wholesalers",
        "https://www.pinterest.com/poolsupplywholesalers/",
        "https://poolsupplywholesalers.substack.com/",
        "https://linktr.ee/poolsupplywholesalers",
        "https://about.me/poolsupply",
        "https://www.quora.com/profile/Jonathan-Rodriguez-2315",
        "https://gravatar.com/poolsupplywholesalers",
        "https://poolsupplywholesalers.wordpress.com/",
        "https://poolsupplywholesalers.blogspot.com/",
        "https://sites.google.com/view/pool-supply-wholesalers",
        "https://www.openstreetmap.org/node/14539770430",
        "https://www.youtube.com/@poolsupplywholesalers",
      ],
      knowsAbout: [
        "Commercial Pool Equipment",
        "Variable Speed Pool Pumps",
        "Gas Pool Heaters",
        "Pool Cartridge Filters",
        "Salt Chlorine Generators",
        "Pool Automation Systems",
        "Wholesale Pool Supplies",
      ],
    },
    // LocalBusiness + FAQPage live on the homepage route only (see routes/index.tsx).
  ];

  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        {/* ── Google Tag Manager (GTM-5FJZ7PMT → GA4 G-KBGCQS360D) ── */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5FJZ7PMT');`,
          }}
        />
        {/* ── End GTM ── */}
        {/* google-site-verification is already in head() meta array above — no duplicate needed here */}
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var extIds = ['scrnli_recorder_root', 'loom-companion-mv3', 'grammarly-extension-root'];
                  for (var i = 0; i < extIds.length; i++) {
                    var el = document.getElementById(extIds[i]);
                    if (el && el.parentNode) {
                      el.parentNode.removeChild(el);
                    }
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        {/* GTM noscript fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5FJZ7PMT"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [maintenanceNotice, setMaintenanceNotice] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    async function checkMaintenance() {
      // Never block the admin dashboard
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
        return;
      }

      try {
        const res = await getGlobalSettings();
        if (isMounted) {
          if (res.success && res.settings?.maintenanceMode) {
            setIsMaintenance(true);
            if (res.settings.maintenanceNotice) {
              setMaintenanceNotice(res.settings.maintenanceNotice);
            }
          } else {
            setIsMaintenance(false);
          }
        }
      } catch {
        // Ignore transient network failures during crawler rendering
      }
    }

    checkMaintenance();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isMaintenance && !router.state.location.pathname.startsWith("/admin")) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6 text-center font-sans overflow-hidden bg-slate-900 selection:bg-white/20">
        {/* Background Blur Image */}
        <div
          className="absolute inset-0 z-0 opacity-50 scale-110"
          style={{
            backgroundImage: `url('https://res.cloudinary.com/dmanafb84/image/upload/v1780845960/pool-products/uinvsu9cddj77qn8nnvn.png')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(24px)",
          }}
        />

        {/* Glassmorphism Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-xl mx-auto rounded-[2.5rem] overflow-hidden p-10 sm:p-14 border border-white/20 shadow-2xl"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
          }}
        >
          <div className="absolute top-0 left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6, type: "spring", stiffness: 200 }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl relative"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.02))",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <div className="absolute inset-0 rounded-full border border-white/20 animate-[spin_5s_linear_infinite]" />
            <div className="absolute inset-2 rounded-full border border-white/10 animate-[spin_4s_linear_infinite_reverse]" />
            <ServerCrash className="w-10 h-10 sm:w-12 sm:h-12 text-white/90 drop-shadow-md" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-4xl sm:text-5xl font-black text-white mb-5 tracking-tight drop-shadow-sm"
          >
            System Upgrade
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-white/80 text-sm sm:text-base font-medium leading-relaxed mb-10 max-w-md mx-auto"
          >
            {maintenanceNotice ||
              "We are currently performing scheduled maintenance to serve you better. We'll be back online shortly with exciting new updates."}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-black/20 border border-white/10 text-xs sm:text-xs font-bold text-white/90 uppercase tracking-[0.15em] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
            </span>
            Under Maintenance
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <CompareProvider>
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
            <CartDrawer />
            <Toaster />
            <FloatingChat />
            <Analytics />
          </CompareProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
