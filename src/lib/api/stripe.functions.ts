import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// SECURITY: Keys must ONLY come from environment variables — never hardcoded
function getSecretKey(): string {
  const k =
    process.env.STRIPE_SECRET_KEY ||
    (typeof (globalThis as any).process !== "undefined"
      ? (globalThis as any).process?.env?.STRIPE_SECRET_KEY
      : undefined);

  if (typeof k === "string" && k.trim() && (k.startsWith("sk_live_") || k.startsWith("sk_test_"))) {
    return k.trim();
  }
  // Fail loudly rather than silently falling back to an exposed key
  throw new Error("STRIPE_SECRET_KEY environment variable is not set or invalid.");
}

function getPublishableKey(): string {
  const envKey =
    process.env.STRIPE_PUBLISHABLE_KEY ||
    (typeof (globalThis as any).process !== "undefined"
      ? (globalThis as any).process?.env?.STRIPE_PUBLISHABLE_KEY
      : undefined);

  if (
    typeof envKey === "string" &&
    (envKey.startsWith("pk_live_") || envKey.startsWith("pk_test_"))
  ) {
    return envKey.trim();
  }
  throw new Error("STRIPE_PUBLISHABLE_KEY environment variable is not set or invalid.");
}

function normalizeCountryCode(country?: string): string {
  if (!country) return "US";
  const c = country.trim().toUpperCase();
  if (c.length === 2) return c;
  if (c === "UNITED STATES" || c === "USA" || c === "UNITED STATES OF AMERICA") return "US";
  if (c === "CANADA") return "CA";
  if (c === "UNITED KINGDOM" || c === "UK" || c === "GREAT BRITAIN") return "GB";
  if (c === "AUSTRALIA") return "AU";
  if (c === "MEXICO") return "MX";
  return "US";
}

const AddressInputSchema = z
  .object({
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional(),
  })
  .optional();

export const createStripePaymentIntentDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      amount: z.number(),
      currency: z.string().default("usd"),
      tokenId: z.string().optional(),
      paymentMethodId: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      description: z.string().optional(),
      metadata: z.record(z.string(), z.string()).optional(),
      cardName: z.string().optional(),
      address: AddressInputSchema,
    }),
  )
  .handler(async ({ data }) => {
    const secretKey = getSecretKey();
    const publishableKey = getPublishableKey();
    const isLive = secretKey.startsWith("sk_live_");
    console.log(
      `[Stripe] Mode: ${isLive ? "LIVE" : "TEST"} | Key prefix: ${secretKey.slice(0, 14)}...`,
    );

    if (!isLive) {
      return {
        success: false,
        error: "Payment gateway is configured in test mode. Please contact support.",
      };
    }

    const amountInCents = Math.round(data.amount * 100);

    if (amountInCents < 50) {
      return {
        success: false,
        error: "Order amount must be at least $0.50 for Stripe card processing.",
      };
    }

    try {
      const piParams = new URLSearchParams();
      piParams.append("amount", amountInCents.toString());
      piParams.append("currency", data.currency.toLowerCase());
      if (data.email) piParams.append("receipt_email", data.email.trim());
      if (data.description) piParams.append("description", data.description);

      if (data.metadata) {
        Object.entries(data.metadata).forEach(([key, val]) => {
          if (val) piParams.append(`metadata[${key}]`, String(val).slice(0, 500));
        });
      }

      piParams.append("automatic_payment_methods[enabled]", "true");

      const tokenOrPm = data.paymentMethodId || data.tokenId;
      if (tokenOrPm) {
        piParams.append("payment_method", tokenOrPm);
        piParams.append("confirm", "true");
        piParams.append("automatic_payment_methods[allow_redirects]", "never");
      }

      // Add shipping information if available
      const customerName = data.cardName || data.metadata?.customer_name || "Commercial Customer";
      piParams.append("shipping[name]", customerName);
      if (data.phone || data.metadata?.customer_phone) {
        piParams.append(
          "shipping[phone]",
          (data.phone || data.metadata?.customer_phone || "").trim(),
        );
      }
      if (data.address?.line1) {
        piParams.append("shipping[address][line1]", data.address.line1.trim());
      }
      if (data.address?.line2) {
        piParams.append("shipping[address][line2]", data.address.line2.trim());
      }
      if (data.address?.city) {
        piParams.append("shipping[address][city]", data.address.city.trim());
      }
      if (data.address?.state) {
        piParams.append("shipping[address][state]", data.address.state.trim());
      }
      if (data.address?.zip) {
        piParams.append("shipping[address][postal_code]", data.address.zip.trim());
      }
      piParams.append("shipping[address][country]", normalizeCountryCode(data.address?.country));

      const piRes = await fetch("https://api.stripe.com/v1/payment_intents", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: piParams.toString(),
      });

      const piData = await piRes.json();

      if (
        piRes.ok &&
        piData.id &&
        (piData.status === "succeeded" ||
          piData.status === "processing" ||
          piData.status === "requires_capture" ||
          piData.client_secret)
      ) {
        return {
          success: true,
          isLive,
          paymentIntentId: piData.id,
          clientSecret: piData.client_secret,
          publishableKey,
          status: piData.status,
          chargeId: piData.latest_charge || null,
          amount: (piData.amount / 100).toFixed(2),
          currency: piData.currency?.toUpperCase() || "USD",
        };
      }

      console.error("Stripe Payment Intent Creation Error:", piData);
      return {
        success: false,
        error: piData.error?.message || "Failed to initialize Stripe Live payment intent.",
      };
    } catch (err: any) {
      console.error("Stripe Gateway Error:", err);
      return {
        success: false,
        error: err.message || "Failed to communicate with Stripe Live Payment Gateway.",
      };
    }
  });

const STRIPE_API_VERSION = "2025-02-24.acacia";

// Cache the 9.25% exclusive Sales Tax rate ID per Stripe mode (live/test)
const cachedSalesTaxRateIds: Partial<Record<"live" | "test", string>> = {};

async function getOrCreateSalesTaxRateId(secretKey: string, isLive: boolean): Promise<string | null> {
  const mode = isLive ? "live" : "test";
  if (cachedSalesTaxRateIds[mode]) {
    return cachedSalesTaxRateIds[mode]!;
  }

  try {
    const listRes = await fetch("https://api.stripe.com/v1/tax_rates?active=true&limit=100", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Stripe-Version": STRIPE_API_VERSION,
      },
    });
    const listData = await listRes.json();

    if (listRes.ok && Array.isArray(listData.data)) {
      const existing = listData.data.find(
        (tr: any) =>
          tr.active &&
          tr.inclusive === false &&
          Number(tr.percentage) === 9.25 &&
          tr.display_name === "Sales Tax",
      );
      if (existing?.id) {
        cachedSalesTaxRateIds[mode] = existing.id;
        return existing.id as string;
      }
    }

    const createParams = new URLSearchParams();
    createParams.append("display_name", "Sales Tax");
    createParams.append("description", "Sales Tax (9.25%)");
    createParams.append("percentage", "9.25");
    createParams.append("inclusive", "false");

    const createRes = await fetch("https://api.stripe.com/v1/tax_rates", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Stripe-Version": STRIPE_API_VERSION,
      },
      body: createParams.toString(),
    });
    const createData = await createRes.json();

    if (createRes.ok && createData.id) {
      cachedSalesTaxRateIds[mode] = createData.id;
      return createData.id as string;
    }

    console.error("Stripe Tax Rate Creation Error:", createData);
    return null;
  } catch (err) {
    console.error("Stripe Tax Rate Lookup Error:", err);
    return null;
  }
}

function resolvePublicStripeImage(img: string | undefined, cleanOrigin: string): string | null {
  if (!img || typeof img !== "string") return null;
  const trimmed = img.trim();
  if (!trimmed) return null;

  let fullUrl = trimmed;
  if (trimmed.startsWith("/") && cleanOrigin.startsWith("https://") && !cleanOrigin.includes("localhost")) {
    fullUrl = `${cleanOrigin}${trimmed}`;
  }

  if (
    !fullUrl.startsWith("http://") &&
    !fullUrl.startsWith("https://")
  ) {
    return null;
  }
  if (fullUrl.includes("localhost") || fullUrl.includes("127.0.0.1")) {
    return null;
  }

  const encoded = fullUrl.replace(/ /g, "%20");
  return encoded.length <= 2048 ? encoded : null;
}

export const createStripeCheckoutSessionDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      orderId: z.string().min(1),
      origin: z.string().url(),
      email: z.string().optional(),
      phone: z.string().optional(),
      description: z.string().optional(),
      items: z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            brand: z.string().optional(),
            price: z.number(),
            qty: z.number().int().min(1),
            img: z.string().optional(),
          }),
        )
        .min(1),
      discount: z.number().min(0).default(0),
      promoCode: z.string().nullable().optional(),
      tax: z.number().min(0).default(0),
      shipping: z.number().min(0).default(0),
      metadata: z.record(z.string(), z.string()).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const secretKey = getSecretKey();
    const isLive = secretKey.startsWith("sk_live_");
    console.log(
      `[Stripe Checkout] Mode: ${isLive ? "LIVE" : "TEST"} | Order: ${data.orderId} | Items: ${data.items.length}`,
    );

    const subtotalCents = data.items.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.qty,
      0,
    );
    const taxCents = Math.round(data.tax * 100);
    const shippingCents = Math.round(data.shipping * 100);
    const discountCents = Math.round(data.discount * 100);
    const totalCents = subtotalCents + taxCents + shippingCents - discountCents;

    if (totalCents < 50) {
      return {
        success: false,
        error: "Order total must be at least $0.50 for Stripe checkout.",
      };
    }

    try {
      // Create a one-time Stripe Coupon if a promo discount was applied
      let couponId: string | null = null;
      if (discountCents > 0) {
        const couponParams = new URLSearchParams();
        couponParams.append("amount_off", discountCents.toString());
        couponParams.append("currency", "usd");
        couponParams.append("duration", "once");
        couponParams.append(
          "name",
          data.promoCode ? `Promo Code (${data.promoCode})` : "Order Discount",
        );

        const couponRes = await fetch("https://api.stripe.com/v1/coupons", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${secretKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
            "Stripe-Version": STRIPE_API_VERSION,
          },
          body: couponParams.toString(),
        });
        const couponData = await couponRes.json();

        if (!couponRes.ok || !couponData.id) {
          console.error("Stripe Coupon Creation Error:", couponData);
          return {
            success: false,
            error: couponData.error?.message || "Failed to apply discount to Stripe Checkout.",
          };
        }
        couponId = couponData.id;
      }

      // Use Stripe's native Sales Tax rate so tax displays cleanly in the summary (not as a product row)
      const salesTaxRateId =
        taxCents > 0 ? await getOrCreateSalesTaxRateId(secretKey, isLive) : null;

      const params = new URLSearchParams();
      params.append("mode", "payment");
      params.append("payment_method_types[0]", "card");
      params.append("client_reference_id", data.orderId);

      const cleanOrigin = data.origin.replace(/\/$/, "");
      params.append(
        "success_url",
        `${cleanOrigin}/order-confirmation?id=${encodeURIComponent(data.orderId)}&session_id={CHECKOUT_SESSION_ID}`,
      );
      params.append("cancel_url", `${cleanOrigin}/checkout?canceled=true`);

      // Match TSR's clean product-only line items on checkout.stripe.com
      let lineIdx = 0;
      for (const item of data.items) {
        const unitAmount = Math.round(item.price * 100);
        if (unitAmount <= 0) continue;

        params.append(`line_items[${lineIdx}][price_data][currency]`, "usd");
        params.append(
          `line_items[${lineIdx}][price_data][product_data][name]`,
          item.name.slice(0, 250),
        );
        params.append(
          `line_items[${lineIdx}][price_data][product_data][description]`,
          item.name.slice(0, 250),
        );

        const publicImage = resolvePublicStripeImage(item.img, cleanOrigin);
        if (publicImage) {
          params.append(`line_items[${lineIdx}][price_data][product_data][images][0]`, publicImage);
        }

        params.append(`line_items[${lineIdx}][price_data][unit_amount]`, unitAmount.toString());
        params.append(`line_items[${lineIdx}][quantity]`, item.qty.toString());

        if (salesTaxRateId) {
          params.append(`line_items[${lineIdx}][tax_rates][0]`, salesTaxRateId);
        }

        lineIdx++;
      }

      // Fallback only if Stripe tax_rate creation failed
      if (taxCents > 0 && !salesTaxRateId) {
        params.append(`line_items[${lineIdx}][price_data][currency]`, "usd");
        params.append(
          `line_items[${lineIdx}][price_data][product_data][name]`,
          "Sales Tax (9.25%)",
        );
        params.append(`line_items[${lineIdx}][price_data][unit_amount]`, taxCents.toString());
        params.append(`line_items[${lineIdx}][quantity]`, "1");
        lineIdx++;
      }

      if (shippingCents > 0) {
        params.append("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
        params.append(
          "shipping_options[0][shipping_rate_data][fixed_amount][amount]",
          shippingCents.toString(),
        );
        params.append("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "usd");
        params.append(
          "shipping_options[0][shipping_rate_data][display_name]",
          "Commercial Freight & Ground Shipping",
        );
      }

      if (couponId) {
        params.append("discounts[0][coupon]", couponId);
      }

      // Match TSR's payment intent description
      const intentDescription =
        data.items.map((i) => i.name).join(", ").slice(0, 500) || data.description?.slice(0, 500);
      if (intentDescription) {
        params.append("payment_intent_data[description]", intentDescription);
      }

      params.append("metadata[order_id]", data.orderId);
      params.append("payment_intent_data[metadata][order_id]", data.orderId);

      if (data.metadata) {
        Object.entries(data.metadata).forEach(([key, val]) => {
          if (val) {
            const safeVal = String(val).slice(0, 500);
            params.append(`metadata[${key}]`, safeVal);
            params.append(`payment_intent_data[metadata][${key}]`, safeVal);
          }
        });
      }

      const sessionRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Stripe-Version": STRIPE_API_VERSION,
        },
        body: params.toString(),
      });

      const sessionData = await sessionRes.json();

      if (sessionRes.ok && sessionData.id && sessionData.url) {
        return {
          success: true,
          isLive,
          sessionId: sessionData.id as string,
          url: sessionData.url as string,
        };
      }

      console.error("Stripe Checkout Session Error:", sessionData);
      return {
        success: false,
        error: sessionData.error?.message || "Failed to create Stripe Checkout session.",
      };
    } catch (err: any) {
      console.error("Stripe Checkout Gateway Error:", err);
      return {
        success: false,
        error: err.message || "Failed to communicate with Stripe Checkout.",
      };
    }
  });

export const verifyStripeCheckoutSessionDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      sessionId: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    const secretKey = getSecretKey();
    const isLive = secretKey.startsWith("sk_live_");

    try {
      const res = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(data.sessionId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${secretKey}`,
            "Stripe-Version": STRIPE_API_VERSION,
          },
        },
      );

      const sessionData = await res.json();

      if (!res.ok || !sessionData.id) {
        return {
          success: false,
          paid: false,
          error: sessionData.error?.message || "Unable to verify Stripe Checkout session.",
        };
      }

      const isPaid =
        sessionData.payment_status === "paid" ||
        sessionData.payment_status === "no_payment_required";

      return {
        success: true,
        isLive,
        paid: isPaid,
        paymentStatus: sessionData.payment_status as string,
        status: sessionData.status as string,
        paymentIntentId:
          typeof sessionData.payment_intent === "string" ? sessionData.payment_intent : null,
        amountTotal:
          typeof sessionData.amount_total === "number"
            ? +(sessionData.amount_total / 100).toFixed(2)
            : null,
        customerEmail:
          (sessionData.customer_details?.email as string | undefined) ||
          (sessionData.customer_email as string | undefined) ||
          null,
        orderId:
          (sessionData.client_reference_id as string | undefined) ||
          (sessionData.metadata?.order_id as string | undefined) ||
          null,
      };
    } catch (err: any) {
      console.error("Stripe Session Verification Error:", err);
      return {
        success: false,
        paid: false,
        error: err.message || "Could not verify payment with Stripe.",
      };
    }
  });

export const getStripeConfigDb = createServerFn({ method: "POST" }).handler(async () => {
  const secretKey = getSecretKey();
  const publishableKey = getPublishableKey();

  return {
    isConfigured: true,
    isLive: true,
    publishableKey,
  };
});

export const verifyStripeLiveConnectionDb = createServerFn({ method: "POST" }).handler(async () => {
  const secretKey = getSecretKey();
  const isLive = secretKey.startsWith("sk_live_");

  try {
    const res = await fetch("https://api.stripe.com/v1/balance", {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    });
    const data = await res.json();

    if (res.ok) {
      return {
        success: true,
        isLive,
        livemode: data.livemode,
        status: "Live and Ready",
        currencies: (data.available || []).map((b: any) => b.currency.toUpperCase()),
      };
    } else {
      return {
        success: false,
        isLive,
        error: data.error?.message || "Stripe authentication failed.",
      };
    }
  } catch (err: any) {
    return {
      success: false,
      isLive,
      error: err.message || "Could not reach Stripe servers.",
    };
  }
});
