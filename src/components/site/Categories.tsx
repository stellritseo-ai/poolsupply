import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import pump from "@/assets/cat-pump.jpg";
import heater from "@/assets/cat-heater.jpg";
import light from "@/assets/cat-light.jpg";
import filter from "@/assets/cat-filter.jpg";
import cleaner from "@/assets/cat-cleaner.jpg";
import automation from "@/assets/cat-automation.jpg";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getCategoryCountsDb } from "@/lib/api/products.functions";

const baseCats = [
  { name: "Pool Pumps", slug: "pool-pumps", canonicalSlug: "commercial-pool-pumps", categoryKey: "pumps", img: pump },
  { name: "Pool Heaters", slug: "pool-heaters", canonicalSlug: "pool-heaters", categoryKey: "heaters", img: heater },
  { name: "Pool Lights", slug: "pool-lights", canonicalSlug: "pool-lights", categoryKey: "lights", img: light },
  { name: "Pool Filters", slug: "pool-filters", canonicalSlug: "commercial-pool-filters", categoryKey: "filters", img: filter },
  { name: "Pool Cleaners", slug: "pool-cleaners", canonicalSlug: "robotic-pool-cleaners", categoryKey: "cleaners", img: cleaner },
  {
    name: "Automation Systems",
    slug: "automation-systems",
    canonicalSlug: "pool-automation-systems",
    categoryKey: "automation",
    img: automation,
  },
];

const DEFAULT_CATEGORY_COUNTS: Record<string, number> = {
  "pool-pumps": 56,
  "pool-heaters": 57,
  "pool-lights": 99,
  "pool-filters": 56,
  "pool-cleaners": 22,
  "automation-systems": 28,
};

export function Categories() {
  const { data: countsData } = useQuery({
    queryKey: ["category-counts"],
    queryFn: async () => {
      try {
        const res = await getCategoryCountsDb();
        if (res?.success && res.counts) {
          return res.counts;
        }
      } catch {
        // Fallback silently to default counts if crawler or network blocks _serverFn
      }
      return DEFAULT_CATEGORY_COUNTS;
    },
    initialData: DEFAULT_CATEGORY_COUNTS,
    staleTime: 5 * 60 * 1000,
  });

  const getCount = (cat: (typeof baseCats)[number]) => {
    const count = countsData?.[cat.slug] ?? DEFAULT_CATEGORY_COUNTS[cat.slug] ?? 0;
    return `${count}+ products`;
  };
  return (
    <section id="categories" className="py-[60px] bg-surface">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 sm:mb-14">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[oklch(0.50_0.14_232)] font-semibold">
              Best Seller Categories
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-[35px] font-extrabold tracking-tight">
              Everything your pool needs, <span className="text-gradient">expertly curated.</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {baseCats.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
            >
              <Link
                to="/shop/$category"
                params={{ category: c.canonicalSlug }}
                className="group relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-white border border-border/80 p-3 sm:p-5 hover:shadow-[0_30px_60px_-15px_oklch(0.50_0.14_232/0.12)] hover:border-primary/30 transition-all duration-500 hover:-translate-y-1.5 flex flex-col justify-between h-full block"
              >
                <div className="relative aspect-[4/3] w-full mb-3 sm:mb-5 grid place-items-center overflow-hidden rounded-[1.2rem] sm:rounded-[1.5rem] bg-gradient-to-b from-surface to-muted/40 border border-border/40">
                  {/* Subtle overlay reflection */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Floating Image */}
                  <img
                    src={c.img}
                    alt={c.name}
                    loading="lazy"
                    width={800}
                    height={600}
                    className="w-[82%] h-[82%] object-contain mix-blend-multiply group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-700 ease-out"
                  />

                  {/* Floating pill badge */}
                  <span className="absolute top-4 left-4 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary bg-white/90 backdrop-blur border border-white/50 rounded-full shadow-sm flex items-center gap-1.5">
                    {getCount(c)}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-1 px-1">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors duration-300">
                      {c.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground group-hover:text-primary transition-all duration-300 mt-1">
                      Explore Equipment{" "}
                      <ArrowUpRight className="size-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>

                  <span className="size-10 rounded-full bg-muted group-hover:bg-primary group-hover:text-white text-foreground/80 grid place-items-center transition-all duration-300 shadow-sm active:scale-90 shrink-0">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
