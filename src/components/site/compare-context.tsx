import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { type Product, getProductImage } from "@/lib/products";
import { formatUSD, useCart } from "@/components/site/cart-context";
import { Scale, X, ShoppingBag, CheckCircle2, ArrowRight, Trash2 } from "lucide-react";

type CompareCtx = {
  items: Product[];
  add: (product: Product) => void;
  remove: (id: string) => void;
  toggle: (product: Product) => void;
  has: (id: string) => boolean;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const Ctx = createContext<CompareCtx | null>(null);
const COMPARE_KEY = "aquapro_compare_v1";

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(COMPARE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed.slice(0, 4));
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  const value = useMemo<CompareCtx>(
    () => ({
      items,
      add: (product) => {
        setItems((prev) => {
          if (prev.some((p) => p.id === product.id)) return prev;
          const next = [...prev, product].slice(-4);
          return next;
        });
      },
      remove: (id) => setItems((prev) => prev.filter((p) => p.id !== id)),
      toggle: (product) => {
        setItems((prev) => {
          if (prev.some((p) => p.id === product.id)) {
            return prev.filter((p) => p.id !== product.id);
          }
          return [...prev, product].slice(-4);
        });
      },
      has: (id) => items.some((p) => p.id === id),
      clear: () => {
        setItems([]);
        setIsOpen(false);
      },
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    }),
    [items, isOpen],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <CompareFloatingBar />
      <CompareModal />
    </Ctx.Provider>
  );
}

export function useCompare() {
  const c = useContext(Ctx);
  if (!c) {
    return {
      items: [],
      add: () => {},
      remove: () => {},
      toggle: () => {},
      has: () => false,
      clear: () => {},
      isOpen: false,
      open: () => {},
      close: () => {},
    } as CompareCtx;
  }
  return c;
}

function CompareFloatingBar() {
  const { items, remove, clear, open } = useCompare();
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl bg-slate-900/95 backdrop-blur-md text-white border border-cyan-500/40 rounded-2xl shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 overflow-x-auto py-0.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-400 shrink-0">
          <Scale className="size-4" />
          <span>Compare ({items.length}/4)</span>
        </div>
        <div className="flex items-center gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl pl-2 pr-1.5 py-1 text-xs max-w-[160px]"
            >
              <img
                src={getProductImage(item.img)}
                alt={item.name}
                width={24}
                height={24}
                className="size-6 rounded bg-white object-contain p-0.5 shrink-0"
              />
              <span className="truncate font-semibold text-slate-200">{item.sku || item.name}</span>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                aria-label={`Remove ${item.name} from comparison`}
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 ml-auto">
        <button
          type="button"
          onClick={clear}
          className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center gap-1"
        >
          <Trash2 className="size-3.5" />
          <span>Clear</span>
        </button>
        <button
          type="button"
          onClick={open}
          className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold transition shadow-md cursor-pointer flex items-center gap-1.5"
        >
          <span>Compare Side-by-Side</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function CompareModal() {
  const { items, isOpen, close, remove, clear } = useCompare();
  const { add: addToCart } = useCart();

  if (!isOpen || items.length === 0) return null;

  // Gather unique clean spec keys across compared items
  const specKeys = Array.from(
    new Set(
      items.flatMap((p) =>
        Object.keys(p.specs || {})
          .map((k) => k.replace(/^[•\-\s]+/, "").trim())
          .filter(
            (k) =>
              k &&
              !k.toLowerCase().includes("quality check") &&
              !k.toLowerCase().includes("brand / manufacturer") &&
              !k.toLowerCase().includes("exact product name"),
          ),
      ),
    ),
  ).slice(0, 10);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scale className="size-5 text-cyan-400" />
            <h2 id="compare-modal-title" className="text-lg font-extrabold tracking-tight">
              Equipment Side-by-Side Technical Comparison ({items.length})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clear}
              className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={close}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              aria-label="Close comparison dialog"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="overflow-auto flex-1 p-6">
          <table className="w-full border-collapse text-left min-w-[640px]">
            <thead>
              <tr>
                <th className="w-44 p-3 bg-slate-50 border border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500 align-top">
                  Equipment Attribute
                </th>
                {items.map((item) => (
                  <th
                    key={item.id}
                    className="p-4 bg-white border border-slate-200 align-top min-w-[200px]"
                  >
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-200">
                        {item.brand && item.brand.toLowerCase() !== "nan" ? item.brand : "OEM Supply"}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <img
                      src={getProductImage(item.img)}
                      alt={item.name}
                      width={120}
                      height={120}
                      className="h-28 w-full object-contain bg-slate-50 rounded-xl p-2 mb-3"
                    />
                    <Link
                      to="/products/$productId"
                      params={{ productId: item.id }}
                      onClick={close}
                      className="text-sm font-extrabold text-slate-900 hover:text-cyan-600 line-clamp-2 leading-snug block mb-2"
                    >
                      {item.name}
                    </Link>
                    <div className="text-lg font-black text-slate-900 mb-3">
                      {formatUSD(item.price)}
                    </div>
                    <button
                      type="button"
                      disabled={item.stock === 0}
                      onClick={() =>
                        addToCart(
                          {
                            id: item.id,
                            name: item.name,
                            brand: item.brand,
                            price: item.price,
                            img: item.img,
                            productSize: item.productSize,
                          },
                          1,
                        )
                      }
                      className="w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-200 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <ShoppingBag className="size-3.5" />
                      <span>{item.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs text-slate-700">
              <tr>
                <td className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900">
                  Manufacturer Part / SKU
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border border-slate-200 font-mono font-bold">
                    {item.sku || item.id}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900">
                  Category
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border border-slate-200">
                    {item.category && item.category !== "Search Catalog"
                      ? item.category
                      : "Pool Equipment & Parts"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900">
                  Inventory Status
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border border-slate-200">
                    {item.stock > 0 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                        <CheckCircle2 className="size-3.5" /> In Stock ({item.stock} units)
                      </span>
                    ) : (
                      <span className="text-rose-600 font-bold">Out of Stock</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900">
                  Shipping Policy
                </td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border border-slate-200 font-semibold text-cyan-800">
                    Free Nationwide Shipping ({item.productSize || "Standard"} Tier)
                  </td>
                ))}
              </tr>
              {specKeys.map((key) => (
                <tr key={key}>
                  <td className="p-3 bg-slate-50 border border-slate-200 font-bold text-slate-900">
                    {key}
                  </td>
                  {items.map((item) => {
                    const rawSpecs = item.specs || {};
                    const matchingEntry = Object.entries(rawSpecs).find(
                      ([k]) => k.replace(/^[•\-\s]+/, "").trim().toLowerCase() === key.toLowerCase(),
                    );
                    const val = matchingEntry?.[1];
                    return (
                      <td key={item.id} className="p-3 border border-slate-200">
                        {val && String(val).toLowerCase() !== "nan" ? String(val) : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

