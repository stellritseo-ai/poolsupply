import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BLOG_ARTICLES, type BlogArticle } from "@/lib/blog-content";
import {
  BookOpen,
  ArrowRight,
  Clock,
  ChevronRight,
  Tag,
  Calendar,
  User,
  TrendingUp,
  Zap,
  Shield,
  Wrench,
  Layers,
  BarChart3,
  Star,
  Search,
  Lightbulb,
  CheckCircle2,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/blog/")({
  head: () => {
    const pageUrl = "https://www.poolsupplywholesalers.com/blog";

    const breadcrumbLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.poolsupplywholesalers.com",
        },
        { "@type": "ListItem", position: 2, name: "Pool Equipment Blog", item: pageUrl },
      ],
    };

    const blogLd = {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Pool Supply Wholesalers — Pool Equipment Blog",
      url: pageUrl,
      description:
        "Expert pool equipment guides, buying comparisons, contractor tips, and commercial pool supply industry insights from Pool Supply Wholesalers.",
      publisher: {
        "@type": "Organization",
        name: "Pool Supply Wholesalers",
        url: "https://www.poolsupplywholesalers.com",
        logo: { "@type": "ImageObject", url: "https://www.poolsupplywholesalers.com/logo.png" },
      },
      blogPost: BLOG_ARTICLES.map((a) => ({
        "@type": "BlogPosting",
        headline: a.title,
        description: a.excerpt,
        url: `https://www.poolsupplywholesalers.com/blog/${a.slug}`,
        datePublished: a.date,
        author: { "@type": "Person", name: a.author },
        image: a.image,
        keywords: a.tags.join(", "),
      })),
    };

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I choose the right variable speed pool pump for a commercial pool?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "For commercial pools, calculate Total Dynamic Head (TDH) and required turnover rate first. Select a DOE-compliant variable speed pump like Pentair IntelliFloXF or Hayward TriStar VS rated for your required GPM at peak head. Commercial installations require 4-to-6-hour turnover compliance.",
          },
        },
        {
          "@type": "Question",
          name: "What is the difference between a cartridge filter and a sand filter?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Cartridge filters offer superior filtration down to 10-15 microns with zero backwash water loss — ideal for drought-prone regions and commercial compliance. Sand filters capture particles down to 20-40 microns, cost less upfront, and use simple multi-port backwashing.",
          },
        },
        {
          "@type": "Question",
          name: "How long does a commercial pool pump motor last?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Commercial pool pump motors typically last 8-12 years under continuous operation when properly sized and ventilated. Early replacement warning signs include humming without starting, bearing scream/screech, high amperage draw, capacitor failure, and thermal trip errors.",
          },
        },
        {
          "@type": "Question",
          name: "What is the best pool automation system for commercial pools?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Top commercial pool automation systems include Pentair IntelliConnect & EasyTouch (supporting up to 40 auxiliary circuits), Hayward OmniLogic (advanced mobile app control and multi-body support), and Jandy AquaLink RS (proven commercial multi-pool control).",
          },
        },
        {
          "@type": "Question",
          name: "How do I size a salt chlorinator for a commercial pool?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Multiply pool volume in gallons by 1.5 to calculate minimum required chlorine cell output in grams/hour. For a 50,000-gallon pool, you need at least 75g/hr output (e.g. dual Pentair IntelliChlor IC60 or Hayward T-CELL-15 systems). Upsize by 25-50% for high bather loads.",
          },
        },
      ],
    };

    const articleListLd = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Pool Equipment Guides & Articles",
      url: pageUrl,
      numberOfItems: BLOG_ARTICLES.length,
      itemListElement: BLOG_ARTICLES.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `https://www.poolsupplywholesalers.com/blog/${a.slug}`,
        name: a.title,
      })),
    };

    return {
      meta: [
        {
          title:
            "Pool Equipment Blog — Buying Guides, Comparisons & Contractor Tips | Pool Supply Wholesalers",
        },
        {
          name: "description",
          content:
            "Expert pool equipment guides: variable speed pump selection, Pentair vs Hayward comparisons, cartridge vs sand filters, pool automation setup, salt chlorinator sizing, and commercial pool supply checklists.",
        },
        {
          name: "keywords",
          content:
            "pool equipment blog, pool pump buying guide, Pentair vs Hayward comparison, cartridge filter vs sand filter, pool automation system guide, salt chlorinator sizing, commercial pool supply list, pool contractor tips, variable speed pool pump guide, pool heater comparison 2026",
        },
        {
          property: "og:title",
          content:
            "Pool Equipment Blog — Expert Guides & Contractor Tips | Pool Supply Wholesalers",
        },
        {
          property: "og:description",
          content:
            "Authoritative pool equipment guides from America's leading wholesale distributor. Pump selection, filter comparisons, automation setup, and commercial pool supply insights.",
        },
        { property: "og:url", content: pageUrl },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Pool Supply Wholesalers" },
        { property: "og:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content: "Pool Equipment Blog — Buying Guides & Contractor Tips",
        },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@poolsupplywholesalers" },
        { name: "twitter:creator", content: "@poolsupplywholesalers" },
        { name: "twitter:title", content: "Pool Equipment Blog — Buying Guides & Contractor Tips" },
        {
          name: "twitter:description",
          content:
            "Expert guides on pool pumps, heaters, filters, automation, and salt chlorinators from Pool Supply Wholesalers.",
        },
        { name: "twitter:image", content: "https://www.poolsupplywholesalers.com/about-hero.png" },
        { name: "article:publisher", content: "https://www.poolsupplywholesalers.com" },
      ],
      links: [
        { rel: "canonical", href: pageUrl },
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: "Pool Supply Wholesalers Blog",
          href: `${pageUrl}/feed.xml`,
        },
      ],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
        { type: "application/ld+json", children: JSON.stringify(blogLd) },
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
        { type: "application/ld+json", children: JSON.stringify(articleListLd) },
      ],
    };
  },
  component: BlogPage,
});

const CATEGORIES = [
  { label: "All Articles", value: "all", icon: BookOpen },
  { label: "Pool Pumps", value: "pumps", icon: Zap },
  { label: "Heaters", value: "heaters", icon: Lightbulb },
  { label: "Filters", value: "filters", icon: Shield },
  { label: "Automation", value: "automation", icon: Layers },
  { label: "Salt Systems", value: "salt", icon: Wrench },
  { label: "Commercial", value: "commercial", icon: BarChart3 },
];

const POPULAR_TOPICS = [
  "Variable Speed Pumps",
  "Pentair vs Hayward",
  "Commercial Pool Equipment",
  "Salt Chlorinators",
  "Pool Automation",
  "Filter Sizing",
  "Pool Heater BTU",
  "OEM Replacement Parts",
];

function ArticleCard({ article, index }: { article: BlogArticle; index: number }) {
  const CategoryIcon = CATEGORIES.find((c) => c.value === article.category)?.icon || BookOpen;

  return (
    <motion.article
      id={article.slug}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="group bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_38px_-10px_rgba(2,132,199,0.14)] hover:border-cyan-500/40 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
      aria-label={article.title}
    >
      {/* Card Image Strip */}
      <Link
        to="/blog/$slug"
        params={{ slug: article.slug }}
        className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden shrink-0 block group/img"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={article.image}
          alt={article.title}
          width={480}
          height={300}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

        {/* Category Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/70 border border-white/15 backdrop-blur-md text-white text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
          <CategoryIcon className="size-3 text-cyan-400" />
          <span>{article.categoryLabel}</span>
        </div>

        {/* Highlight Tag */}
        {article.highlight && (
          <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-xs">
            {article.highlight}
          </div>
        )}

        {/* Date and Read Time in preview */}
        <div className="absolute bottom-0 left-0 right-0 p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-white/90 drop-shadow-xs">
            <Clock className="size-3 text-cyan-300" />
            <span>{article.readTime}</span>
            <span className="mx-0.5 opacity-50">·</span>
            <Calendar className="size-3 text-cyan-300" />
            <span>
              {new Date(article.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5 space-y-3">
        <h2 className="text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug group-hover:text-cyan-700 transition-colors line-clamp-2">
          <Link to="/blog/$slug" params={{ slug: article.slug }} className="hover:underline">
            {article.title}
          </Link>
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed flex-1 line-clamp-3">
          {article.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap [flex-wrap:balance] gap-1.5 pt-0.5">
          {article.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/80"
            >
              <Tag className="size-2.5 text-cyan-600/80" />
              {tag}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-semibold truncate max-w-[60%]">
            <User className="size-3 text-cyan-600 shrink-0" />
            <span className="truncate">{article.author}</span>
          </div>
          <Link
            to="/blog/$slug"
            params={{ slug: article.slug }}
            className="text-xs font-extrabold text-cyan-700 hover:text-cyan-800 flex items-center gap-1 group-hover:gap-1.5 transition-all shrink-0"
          >
            Read Guide <ArrowRight className="size-3.5 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function FeaturedCard({ article }: { article: BlogArticle }) {
  const CategoryIcon = CATEGORIES.find((c) => c.value === article.category)?.icon || BookOpen;

  return (
    <motion.article
      id={article.slug}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="group relative bg-white rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_-8px_rgba(15,23,42,0.07)] hover:shadow-[0_20px_44px_-12px_rgba(2,132,199,0.16)] hover:border-cyan-500/40 transition-all duration-300 overflow-hidden"
      aria-label={`Featured: ${article.title}`}
    >
      <div className="grid md:grid-cols-[1.08fr_1fr]">
        {/* Image Side */}
        <Link
          to="/blog/$slug"
          params={{ slug: article.slug }}
          className="relative min-h-60 md:min-h-full aspect-[16/10] md:aspect-auto bg-slate-900 overflow-hidden block group/img"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={article.image}
            alt={article.title}
            width={640}
            height={420}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

          {/* Featured badge */}
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
            <Star className="size-3 fill-white" />
            Featured Guide
          </div>

          {/* Category */}
          <div className="absolute bottom-3.5 left-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/70 border border-white/20 backdrop-blur-md text-white text-[11px] font-extrabold uppercase tracking-wider">
            <CategoryIcon className="size-3 text-cyan-300" />
            <span>{article.categoryLabel}</span>
          </div>

          {/* Read time top right */}
          <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-black/60 border border-white/20 backdrop-blur-md text-[11px] font-bold text-white/90">
            {article.readTime}
          </div>
        </Link>

        {/* Content Side */}
        <div className="p-6 sm:p-7 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-50 border border-cyan-200/80 text-cyan-800 text-[11px] font-extrabold uppercase tracking-wider">
              <TrendingUp className="size-3 text-cyan-600" />
              Editor's Technical Pick
            </div>

            <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug group-hover:text-cyan-700 transition-colors">
              <Link to="/blog/$slug" params={{ slug: article.slug }} className="hover:underline">
                {article.title}
              </Link>
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
              {article.excerpt}
            </p>

            <div className="flex flex-wrap [flex-wrap:balance] gap-1.5 pt-0.5">
              {article.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/80"
                >
                  <Tag className="size-2.5 text-cyan-600/80" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
              <Calendar className="size-3.5 text-cyan-600" />
              <span>
                {new Date(article.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <Link
              to="/blog/$slug"
              params={{ slug: article.slug }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-cyan-600 text-white text-xs font-extrabold transition-all shadow-xs active:scale-95 group-hover:gap-2"
            >
              Read Full Guide
              <ArrowRight className="size-3.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredArticles = useMemo(() => {
    return BLOG_ARTICLES.filter((a) => {
      const matchesCat = selectedCategory === "all" || a.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Featured article: pick first featured match or first in filtered list
  const featured = useMemo(() => {
    if (searchQuery || selectedCategory !== "all") {
      return null;
    }
    return BLOG_ARTICLES.find((a) => a.featured) || BLOG_ARTICLES[0];
  }, [searchQuery, selectedCategory]);

  const gridArticles = useMemo(() => {
    if (featured) {
      return filteredArticles.filter((a) => a.slug !== featured.slug);
    }
    return filteredArticles;
  }, [filteredArticles, featured]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      <Header alwaysDark />

      <main className="flex-1">
        {/* ─── LUXURY EDITORIAL HERO ─── */}
        <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 lg:pt-36 lg:pb-16 bg-gradient-to-b from-[#030e1c] via-[#061a32] to-[#041223] border-b border-cyan-500/20 overflow-hidden text-white">
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.07] pointer-events-none" />
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[320px] rounded-full pointer-events-none opacity-40"
            style={{
              background:
                "radial-gradient(circle, rgba(6,182,212,0.32) 0%, rgba(2,132,199,0.12) 55%, transparent 80%)",
              filter: "blur(64px)",
            }}
          />

          <div className="relative max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-6"
            >
              <Link to="/" className="hover:text-cyan-300 transition-colors">
                Home
              </Link>
              <ChevronRight className="size-3 text-slate-600" />
              <span className="text-cyan-300 font-bold">Pool Equipment Resource Hub</span>
            </nav>

            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest text-cyan-300 bg-cyan-950/70 border border-cyan-500/35 shadow-inner">
                  <BookOpen className="size-3 text-cyan-400" />
                  Technical Engineering & Buying Guides
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.1]">
                  Commercial & Residential{" "}
                  <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                    Pool Equipment
                  </span>{" "}
                  Guides
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium max-w-2xl">
                  Hydraulic sizing formulas, DOE variable-speed pump comparisons, BTU heating
                  calculators, and OEM replacement part guides from Pool Supply Wholesalers.
                </p>

                {/* Search Bar */}
                <div className="relative max-w-xl pt-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pump sizing, Pentair vs Hayward, heaters…"
                    aria-label="Search blog articles"
                    className="w-full pl-10 pr-9 h-12 rounded-xl bg-white/95 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition-all shadow-lg"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Refined Frosted Glass Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 sm:gap-4">
                {[
                  {
                    value: `${BLOG_ARTICLES.length} Guides`,
                    label: "Technical Articles",
                    icon: BookOpen,
                  },
                  { value: "5,000+", label: "Catalog SKUs", icon: Layers },
                  { value: "80+", label: "Equipment Brands", icon: TrendingUp },
                  { value: "100%", label: "OEM Specifications", icon: Star },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.06 + 0.1, duration: 0.35 }}
                      className="p-4 sm:p-5 rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 text-center space-y-1.5 hover:border-cyan-400/40 hover:bg-white/[0.09] transition-all"
                    >
                      <Icon className="size-4.5 text-cyan-400 mx-auto" />
                      <div className="text-xl sm:text-2xl font-black text-white tracking-tight">
                        {stat.value}
                      </div>
                      <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                        {stat.label}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Category Filter Tabs Dock */}
            <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-2 flex-wrap [flex-wrap:balance]">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 font-extrabold"
                        : "bg-white/[0.07] border border-white/15 text-slate-200 hover:border-cyan-400/50 hover:text-white"
                    }`}
                    aria-pressed={isSelected}
                  >
                    <Icon className="size-3.5" />
                    {cat.label}
                  </button>
                );
              })}
              {(selectedCategory !== "all" || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  className="text-xs font-bold text-cyan-300 hover:text-rose-300 px-2.5 py-1.5 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <X className="size-3.5" /> Reset Filters
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ─── MAIN CONTENT (Wide Full-Alignment Layout) ─── */}
        <section className="py-10 sm:py-14">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
            <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
              {/* Articles Column */}
              <div className="space-y-8 min-w-0">
                {/* Featured Post (shown if no active search or category filter) */}
                {featured && (
                  <div>
                    <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3.5 flex items-center gap-2">
                      <Star className="size-3.5 text-cyan-600" /> Featured Engineering Guide
                    </h2>
                    <FeaturedCard article={featured} />
                  </div>
                )}

                {/* Article Grid (3 Spacious Columns Across 1536px Container) */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                      <BookOpen className="size-3.5 text-cyan-600" />
                      {featured
                        ? `All Equipment Guides (${gridArticles.length})`
                        : `Matching Guides (${filteredArticles.length})`}
                    </h2>
                    {searchQuery && (
                      <span className="text-xs font-medium text-slate-500">
                        Results for "{searchQuery}"
                      </span>
                    )}
                  </div>

                  {gridArticles.length === 0 ? (
                    <div className="p-10 text-center bg-white rounded-2xl border border-slate-200/80 space-y-3 shadow-2xs">
                      <Search className="size-8 text-slate-300 mx-auto" />
                      <h3 className="text-base font-black text-slate-800">
                        No matching articles found
                      </h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Try clearing your search term or selecting another category to see our
                        complete guides.
                      </p>
                      <button
                        onClick={() => {
                          setSelectedCategory("all");
                          setSearchQuery("");
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-cyan-600 transition-all cursor-pointer"
                      >
                        Show All Articles
                      </button>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {gridArticles.map((article, i) => (
                        <ArticleCard key={article.slug} article={article} index={i} />
                      ))}
                    </div>
                  )}
                </div>

                {/* FAQ Section — AEO targeted */}
                <div className="pt-8 border-t border-slate-200/80">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-5 flex items-center gap-2">
                    <Lightbulb className="size-5 text-cyan-600" />
                    Pool Equipment FAQ — Answered by Wholesale Specialists
                  </h2>
                  <div className="space-y-3.5">
                    {[
                      {
                        q: "How do I choose the right variable speed pool pump for a commercial pool?",
                        a: "For commercial pools, calculate Total Dynamic Head (TDH) and required turnover rate first. Select a DOE-compliant variable speed pump like Pentair IntelliFloXF or Hayward TriStar VS rated for your required GPM at peak head. Commercial installations require 4-to-6-hour turnover compliance.",
                      },
                      {
                        q: "What is the difference between a cartridge filter and a sand filter?",
                        a: "Cartridge filters offer superior filtration down to 10-15 microns with zero backwash water loss — ideal for drought-prone regions and commercial compliance. Sand filters capture particles down to 20-40 microns, cost less upfront, and use simple multi-port backwashing.",
                      },
                      {
                        q: "How long does a commercial pool pump motor last?",
                        a: "A commercial pool pump motor typically lasts 8-12 years with proper maintenance. Signs it needs replacement include humming without starting, bearing scream, high amperage draw, capacitor failure, or thermal cutout tripping. Variable speed motors generally outlast single-speed motors.",
                      },
                      {
                        q: "What is the best pool automation system for commercial pools?",
                        a: "Top commercial pool automation systems include Pentair IntelliConnect and EasyTouch (up to 40 circuits), Hayward OmniLogic (best mobile app integration), and Jandy AquaLink RS (commercial multi-pool control). For large installations with multiple bodies of water, Hayward OmniLogic and Pentair EasyTouch offer scalable architectures.",
                      },
                      {
                        q: "How do I size a salt chlorinator for a commercial pool?",
                        a: "Multiply your pool volume in gallons by 1.5 to get the minimum required cell output in grams/hour. For a 50,000-gallon commercial pool, you need at least 75g/hr output. Pentair IntelliChlor IC60 (60g/hr) or Hayward T-CELL-15 (40g/hr) are popular commercial options. In high-use facilities, upsize by 25-50% to account for heavy bather load.",
                      },
                    ].map((faq, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.04 }}
                        className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-cyan-300 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="size-6 rounded-lg bg-cyan-50 border border-cyan-200/80 flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle2 className="size-3.5 text-cyan-600" />
                          </div>
                          <div className="space-y-1.5">
                            <h3 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                              {faq.q}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sleek Sticky Right Sidebar (272px) */}
              <aside className="space-y-4 lg:sticky lg:top-28">
                {/* Popular Topics */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3.5">
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <TrendingUp className="size-3.5 text-cyan-600" />
                    Popular Topics
                  </h3>
                  <div className="flex flex-wrap [flex-wrap:balance] gap-1.5">
                    {POPULAR_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        onClick={() => setSearchQuery(topic)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 hover:border-cyan-400 hover:text-cyan-700 hover:bg-cyan-50/50 transition-all cursor-pointer"
                      >
                        <Tag className="size-2.5 text-cyan-600" />
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Layers className="size-3.5 text-cyan-600" />
                    Browse by Category
                  </h3>
                  <nav className="space-y-1" aria-label="Blog categories">
                    {CATEGORIES.filter((c) => c.value !== "all").map((cat) => {
                      const Icon = cat.icon;
                      const count = BLOG_ARTICLES.filter((a) => a.category === cat.value).length;
                      const isSelected = selectedCategory === cat.value;
                      return (
                        <button
                          key={cat.value}
                          onClick={() => setSelectedCategory(cat.value)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-cyan-50 text-cyan-800 font-bold border border-cyan-200"
                              : "text-slate-600 hover:text-cyan-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="size-3.5 text-cyan-600 shrink-0" />
                            {cat.label}
                          </span>
                          <span
                            className={`size-5 rounded-full text-[11px] font-black flex items-center justify-center transition-colors ${
                              isSelected
                                ? "bg-cyan-600 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* CTA Widget */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#041223] via-[#07203c] to-[#06182c] border border-cyan-500/25 text-white space-y-3 shadow-md">
                  <h3 className="text-sm font-black leading-snug">
                    Need equipment sizing for your facility?
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Our commercial equipment specialists help contractors and pool owners match OEM
                    pumps, heaters, filters, and replacement parts.
                  </p>
                  <Link
                    to="/finder"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs transition-all active:scale-95 shadow-xs w-full justify-center"
                  >
                    Open Sizing Calculator
                    <ArrowRight className="size-3.5" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs transition-all w-full justify-center"
                  >
                    Talk to a Specialist
                  </Link>
                </div>

                {/* Featured Brands */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Shield className="size-3.5 text-cyan-600" />
                    Featured Brands
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5 text-xs font-bold text-slate-700">
                    {["Pentair", "Hayward", "Jandy", "Raypak", "Zodiac", "Waterway"].map(
                      (brand) => (
                        <Link
                          key={brand}
                          to="/brands/$brand"
                          params={{ brand: brand.toLowerCase() }}
                          className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-cyan-400 hover:text-cyan-700 transition-all"
                        >
                          <CheckCircle2 className="size-3 text-cyan-600 shrink-0" />
                          <span className="truncate">{brand}</span>
                        </Link>
                      ),
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ─── Bottom CTA ─── */}
        <section className="py-12 sm:py-14 bg-white border-t border-slate-200/80">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-cyan-800 bg-cyan-50 border border-cyan-200">
              <Star className="size-3 text-cyan-600" />
              5,000+ Catalog SKUs · 100% Free Nationwide Shipping
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Shop Our Full Wholesale{" "}
              <span className="bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                Equipment Catalog
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Pentair, Hayward, Jandy, Raypak, and Waterway equipment and OEM replacement parts —
              shipped same business day from our Nashville, TN and regional distribution hubs.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <Link
                to="/shop/$category"
                params={{ category: "all" }}
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-cyan-600 text-white font-extrabold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                Browse All Equipment
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-xl bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-800 font-extrabold text-xs sm:text-sm transition-all active:scale-95 flex items-center gap-2"
              >
                Request Commercial Quote
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
