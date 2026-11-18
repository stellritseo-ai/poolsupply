/**
 * Google Analytics 4 (GA4) & Google Tag Manager (GTM-5FJZ7PMT) Ecommerce Tracking
 * Implements standard GA4 ecommerce events via window.dataLayer.
 */

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  price?: number;
  quantity?: number;
  index?: number;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

function pushDataLayer(event: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer = window.dataLayer || [];
    // Clear previous ecommerce object per Google Tag Manager best practices
    if ("ecommerce" in payload) {
      window.dataLayer.push({ ecommerce: null });
    }
    window.dataLayer.push({
      event,
      ...payload,
    });
  } catch (err) {
    console.warn("Analytics tracking warning:", err);
  }
}

export function trackViewItem(product: {
  id: string;
  sku?: string;
  name: string;
  brand?: string;
  category?: string;
  price: number;
}) {
  const item: AnalyticsItem = {
    item_id: product.sku || product.id,
    item_name: product.name,
    item_brand: product.brand || "Pool Supply Wholesalers",
    item_category: product.category || "Pool Equipment",
    price: Number(product.price) || 0,
    quantity: 1,
  };

  pushDataLayer("view_item", {
    ecommerce: {
      currency: "USD",
      value: item.price,
      items: [item],
    },
  });
}

export function trackViewItemList(
  listName: string,
  products: Array<{
    id: string;
    sku?: string;
    name: string;
    brand?: string;
    category?: string;
    price: number;
  }>,
) {
  if (!products || products.length === 0) return;
  const items: AnalyticsItem[] = products.slice(0, 20).map((p, idx) => ({
    item_id: p.sku || p.id,
    item_name: p.name,
    item_brand: p.brand || "Pool Supply Wholesalers",
    item_category: p.category || listName,
    price: Number(p.price) || 0,
    quantity: 1,
    index: idx + 1,
  }));

  pushDataLayer("view_item_list", {
    ecommerce: {
      item_list_name: listName,
      items,
    },
  });
}

export function trackAddToCart(
  product: {
    id: string;
    sku?: string;
    name: string;
    brand?: string;
    category?: string;
    price: number;
  },
  quantity = 1,
) {
  const unitPrice = Number(product.price) || 0;
  pushDataLayer("add_to_cart", {
    ecommerce: {
      currency: "USD",
      value: +(unitPrice * quantity).toFixed(2),
      items: [
        {
          item_id: product.sku || product.id,
          item_name: product.name,
          item_brand: product.brand || "Pool Supply Wholesalers",
          item_category: product.category || "Pool Equipment",
          price: unitPrice,
          quantity,
        },
      ],
    },
  });
}

export function trackRemoveFromCart(
  product: {
    id: string;
    name: string;
    brand?: string;
    price: number;
  },
  quantity = 1,
) {
  const unitPrice = Number(product.price) || 0;
  pushDataLayer("remove_from_cart", {
    ecommerce: {
      currency: "USD",
      value: +(unitPrice * quantity).toFixed(2),
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_brand: product.brand || "Pool Supply Wholesalers",
          price: unitPrice,
          quantity,
        },
      ],
    },
  });
}

export function trackBeginCheckout(
  items: Array<{
    id: string;
    name: string;
    brand?: string;
    price: number;
    qty: number;
  }>,
  totalValue: number,
) {
  if (!items || items.length === 0) return;
  pushDataLayer("begin_checkout", {
    ecommerce: {
      currency: "USD",
      value: +Number(totalValue).toFixed(2),
      items: items.map((i, idx) => ({
        item_id: i.id,
        item_name: i.name,
        item_brand: i.brand || "Pool Supply Wholesalers",
        price: Number(i.price) || 0,
        quantity: i.qty || 1,
        index: idx + 1,
      })),
    },
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
  tax: number;
  shipping: number;
  coupon?: string | null;
  items: Array<{
    id: string;
    name: string;
    brand?: string;
    price: number;
    qty: number;
  }>;
}) {
  pushDataLayer("purchase", {
    ecommerce: {
      transaction_id: params.transactionId,
      currency: "USD",
      value: +Number(params.value).toFixed(2),
      tax: +Number(params.tax).toFixed(2),
      shipping: +Number(params.shipping).toFixed(2),
      ...(params.coupon ? { coupon: params.coupon } : {}),
      items: params.items.map((i, idx) => ({
        item_id: i.id,
        item_name: i.name,
        item_brand: i.brand || "Pool Supply Wholesalers",
        price: Number(i.price) || 0,
        quantity: i.qty || 1,
        index: idx + 1,
      })),
    },
  });
}

export function trackSearch(searchTerm: string, resultsCount?: number) {
  if (!searchTerm || searchTerm.trim().length < 2) return;
  pushDataLayer("search", {
    search_term: searchTerm.trim(),
    ...(typeof resultsCount === "number" ? { search_results_count: resultsCount } : {}),
  });
}

export function trackQuoteRequest(params: {
  source: string;
  subject?: string;
  sku?: string;
  estimatedValue?: number;
}) {
  pushDataLayer("generate_lead", {
    lead_source: params.source,
    lead_subject: params.subject || "Wholesale Quote Request",
    ...(params.sku ? { item_id: params.sku } : {}),
    currency: "USD",
    value: params.estimatedValue || 0,
  });
}

