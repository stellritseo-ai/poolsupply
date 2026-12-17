import nodemailer from "nodemailer";

function getEnvSecret(key: string): string {
  const val =
    process.env[key] ||
    (typeof (globalThis as any).process !== "undefined"
      ? (globalThis as any).process?.env?.[key]
      : undefined);
  return typeof val === "string" ? val.trim() : "";
}

const DEFAULT_ADMIN_EMAILS = "jitenksony@gmail.com, pswelio@yahoo.com";

// Dynamically read admin recipient list from environment at runtime
export function getAdminRecipients(): string[] {
  const raw = getEnvSecret("ADMIN_NOTIFICATION_EMAIL") || DEFAULT_ADMIN_EMAILS;
  const parsed = raw
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  return parsed.length > 0 ? Array.from(new Set(parsed)) : ["jitenksony@gmail.com", "pswelio@yahoo.com"];
}

function getMailCredentials() {
  return {
    gmailUser: getEnvSecret("GMAIL_USER") || "jitenksony@gmail.com",
    gmailPass: getEnvSecret("GMAIL_APP_PASSWORD").replace(/\s+/g, ""),
    yahooUser: getEnvSecret("YAHOO_USER") || "pswelio@yahoo.com",
    yahooPass: getEnvSecret("YAHOO_APP_PASSWORD").replace(/\s+/g, ""),
  };
}

function createProviderTransporter(service: "yahoo" | "gmail", user: string, pass: string) {
  return nodemailer.createTransport({
    service,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
    auth: { user, pass },
  });
}

/**
 * Escapes unsafe HTML characters to prevent Email HTML Injection / XSS in mail clients.
 */
function escapeHtml(str?: string | number | null): string {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Sanitizes headers to prevent CRLF injection attacks.
 */
function sanitizeHeader(str?: string): string {
  if (!str) return "";
  return String(str)
    .replace(/[\r\n]+/g, " ")
    .trim();
}

/**
 * Robust dispatcher: reads SMTP credentials at call time, attempts sending via primary provider (Yahoo)
 * with tight serverless-safe timeouts, and automatically falls back to Gmail if primary fails.
 */
async function dispatchEmail(options: {
  subject: string;
  html: string;
  text?: string;
  recipients?: string[];
  replyTo?: string;
}) {
  const recipients =
    options.recipients && options.recipients.length > 0 ? options.recipients : getAdminRecipients();

  const toHeader = recipients.join(", ");
  const cleanSubject = sanitizeHeader(options.subject);
  const cleanReplyTo = options.replyTo ? sanitizeHeader(options.replyTo) : undefined;
  const { gmailUser, gmailPass, yahooUser, yahooPass } = getMailCredentials();

  // Primary: Yahoo Transport (matches sender pswelio@yahoo.com)
  let yahooErrorMsg = "";
  try {
    if (yahooUser && yahooPass) {
      const transporter = createProviderTransporter("yahoo", yahooUser, yahooPass);
      const info = await transporter.sendMail({
        from: `"Pool Supply Wholesalers" <${yahooUser}>`,
        to: toHeader,
        ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
        subject: cleanSubject,
        html: options.html,
        text: options.text,
      });
      console.log(
        `[Email Service - Yahoo] Notification dispatched to [${toHeader}]. MessageId: ${info.messageId}`,
      );
      return { success: true, provider: "yahoo", messageId: info.messageId, recipients };
    }
  } catch (yahooErr: any) {
    yahooErrorMsg = yahooErr?.message || String(yahooErr);
    console.warn(`[Email Service - Yahoo] Failed, falling back to Gmail:`, yahooErrorMsg);
  }

  // Fallback: Gmail Transport (matches sender jitenksony@gmail.com)
  try {
    if (gmailUser && gmailPass) {
      const transporter = createProviderTransporter("gmail", gmailUser, gmailPass);
      const info = await transporter.sendMail({
        from: `"Pool Supply Wholesalers" <${gmailUser}>`,
        to: toHeader,
        ...(cleanReplyTo ? { replyTo: cleanReplyTo } : {}),
        subject: cleanSubject,
        html: options.html,
        text: options.text,
      });
      console.log(
        `[Email Service - Gmail Fallback] Notification dispatched to [${toHeader}]. MessageId: ${info.messageId}`,
      );
      return { success: true, provider: "gmail", messageId: info.messageId, recipients };
    } else {
      throw new Error("No configured mail provider credentials found in environment variables.");
    }
  } catch (gmailErr: any) {
    console.error(`[Email Service] Both Yahoo and Gmail dispatchers failed:`, {
      yahoo: yahooErrorMsg,
      gmail: gmailErr?.message || String(gmailErr),
    });
    return { success: false, error: gmailErr?.message || yahooErrorMsg || "SMTP dispatch failed" };
  }
}

export interface SendOrderEmailPayload {
  id: string;
  placedAt: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  paymentStatus?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  items: Array<{
    id?: string;
    name: string;
    brand?: string;
    price: number;
    qty: number;
  }>;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  method?: string;
}

export async function sendNewOrderAdminNotification(order: SendOrderEmailPayload) {
  try {
    const formattedTotal = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(order.total || 0);

    const formattedSubtotal = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(order.subtotal || 0);

    const formattedShipping =
      order.shipping === 0
        ? "FREE (Standard / Freight)"
        : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
            order.shipping,
          );

    const formattedTax = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(order.tax || 0);

    const dateStr = new Date(order.placedAt || Date.now()).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const safeOrderId = escapeHtml(order.id);
    const safeCustomerName = escapeHtml(order.name);
    const safeCustomerEmail = escapeHtml(order.email);

    const itemsHtml = (order.items || [])
      .map(
        (item) => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px 8px; font-weight: bold; color: #1e293b; font-size: 13px;">
            ${escapeHtml(item.name)}
            ${item.brand ? `<div style="font-size: 11px; color: #64748b; font-weight: normal; margin-top: 2px;">Brand: ${escapeHtml(item.brand)}</div>` : ""}
          </td>
          <td style="padding: 12px 8px; text-align: center; color: #475569; font-size: 13px; font-weight: 600;">
            ${Number(item.qty) || 1}
          </td>
          <td style="padding: 12px 8px; text-align: right; color: #475569; font-size: 13px;">
            $${Number(item.price || 0).toFixed(2)}
          </td>
          <td style="padding: 12px 8px; text-align: right; font-weight: bold; color: #0f172a; font-size: 13px;">
            $${(Number(item.price || 0) * Number(item.qty || 1)).toFixed(2)}
          </td>
        </tr>`,
      )
      .join("");

    const addressText = order.address
      ? `${order.address.line1 || ""}, ${order.address.city || ""}, ${order.address.state || ""} ${order.address.zip || ""}, ${order.address.country || "United States"}`
      : "Not Provided / Pickup";
    const safeAddressText = escapeHtml(addressText);

    const mailOptions = {
      replyTo: order.email || undefined,
      subject: `🚨 New Order Received #${order.id} — ${formattedTotal} from ${order.name}`,
      text: `New Wholesale Order #${order.id}\nCustomer: ${order.name}\nEmail: ${order.email}\nPhone: ${order.phone || "N/A"}\nPayment: ${order.paymentStatus || order.method || "Stripe"}\nTotal: ${formattedTotal}\nAddress: ${addressText}`,
      html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Order #${safeOrderId}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 24px 0;">
          <tr>
            <td align="center">
              <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
                
                <!-- HEADER BANNER -->
                <tr>
                  <td style="background: linear-gradient(135deg, #061220 0%, #091f38 50%, #040d1a 100%); padding: 32px 28px; text-align: left; border-bottom: 2px solid #0089C9;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: #59D2F3; margin-bottom: 6px;">
                      ⚡ Real-Time Wholesale Order Notification
                    </div>
                    <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">
                      New Customer Order Placed
                    </h1>
                    <p style="margin: 6px 0 0 0; color: #94a3b8; font-size: 13px;">
                      Order ID: <strong style="color: #ffffff; font-family: monospace;">#${safeOrderId}</strong> · Placed on ${escapeHtml(dateStr)}
                    </p>
                  </td>
                </tr>

                <!-- HIGHLIGHT SUMMARY HUD -->
                <tr>
                  <td style="padding: 24px 28px 12px 28px;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="50%" style="padding: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-right: 8px;">
                          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #64748b;">Total Amount Paid</div>
                          <div style="font-size: 22px; font-weight: 900; color: #0284c7; margin-top: 4px;">${formattedTotal}</div>
                        </td>
                        <td width="8"></td>
                        <td width="50%" style="padding: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
                          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #64748b;">Fulfillment Status</div>
                          <div style="font-size: 14px; font-weight: 800; color: #059669; margin-top: 6px;">
                            <span style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 8px; border-radius: 6px;">Pending Dispatch</span>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- CUSTOMER & SHIPPING INFORMATION -->
                <tr>
                  <td style="padding: 12px 28px;">
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 10px;">
                        Customer & Shipping Information
                      </div>
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; color: #334155;">
                        <tr>
                          <td style="padding: 4px 0; width: 120px; font-weight: bold; color: #64748b;">Customer Name:</td>
                          <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${safeCustomerName}</td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Email Address:</td>
                          <td style="padding: 4px 0;"><a href="mailto:${safeCustomerEmail}" style="color: #0284c7; text-decoration: none; font-weight: 600;">${safeCustomerEmail}</a></td>
                        </tr>
                        ${order.phone ? `<tr><td style="padding: 4px 0; font-weight: bold; color: #64748b;">Phone Number:</td><td style="padding: 4px 0; font-weight: 600; color: #334155;">${escapeHtml(order.phone)}</td></tr>` : ""}
                        ${order.company ? `<tr><td style="padding: 4px 0; font-weight: bold; color: #64748b;">Company:</td><td style="padding: 4px 0; font-weight: 600; color: #334155;">${escapeHtml(order.company)}</td></tr>` : ""}
                        ${order.paymentStatus ? `<tr><td style="padding: 4px 0; font-weight: bold; color: #64748b;">Payment Status:</td><td style="padding: 4px 0; font-weight: 700; color: #059669;">${escapeHtml(order.paymentStatus)}</td></tr>` : ""}
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Delivery Address:</td>
                          <td style="padding: 4px 0; font-weight: 600; color: #334155;">${safeAddressText}</td>
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ITEMIZED ITEMS BREAKDOWN -->
                <tr>
                  <td style="padding: 12px 28px 24px 28px;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 12px;">
                      Order Line Items (${order.items?.length || 0})
                    </div>
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                      <thead>
                        <tr style="background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1;">
                          <th style="padding: 8px; text-align: left; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase;">Item Description</th>
                          <th style="padding: 8px; text-align: center; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; width: 40px;">Qty</th>
                          <th style="padding: 8px; text-align: right; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; width: 80px;">Price</th>
                          <th style="padding: 8px; text-align: right; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; width: 80px;">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${itemsHtml}
                      </tbody>
                    </table>

                    <!-- TOTALS BREAKDOWN -->
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 16px; border-top: 2px solid #e2e8f0; padding-top: 12px; font-size: 13px;">
                      <tr>
                        <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Subtotal</td>
                        <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #334155;">${formattedSubtotal}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Freight Shipping</td>
                        <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #334155;">${formattedShipping}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Estimated Tax</td>
                        <td style="padding: 4px 0; text-align: right; font-weight: 700; color: #334155;">${formattedTax}</td>
                      </tr>
                      <tr style="border-top: 1px solid #cbd5e1;">
                        <td style="padding: 10px 0; font-size: 15px; font-weight: 900; color: #0f172a;">Grand Total</td>
                        <td style="padding: 10px 0; text-align: right; font-size: 18px; font-weight: 900; color: #0284c7;">${formattedTotal}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- ACTION BUTTON -->
                <tr>
                  <td align="center" style="padding: 0 28px 32px 28px;">
                    <a href="https://www.poolsupplywholesalers.com/admin/orders" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 800; padding: 14px 28px; border-radius: 12px; box-shadow: 0 4px 12px rgba(2,132,199,0.35); text-transform: uppercase; letter-spacing: 0.5px;">
                      Open Order in Admin Dashboard →
                    </a>
                  </td>
                </tr>

                <!-- FOOTER -->
                <tr>
                  <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
                    Pool Supply Wholesalers Automated Telemetry Notification · Delivered to ${escapeHtml(getAdminRecipients().join(", "))}
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
      `,
    };

    const result = await dispatchEmail(mailOptions);
    return result;
  } catch (error: any) {
    console.error("[Email Service] Error preparing order notification email:", error);
    return { success: false, error: error.message };
  }
}

export interface SendContactEmailPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  id?: string;
}

export async function sendContactEmailAdminNotification(contact: SendContactEmailPayload) {
  try {
    const dateStr = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const safeName = escapeHtml(contact.name);
    const safeEmail = escapeHtml(contact.email);
    const safePhone = escapeHtml(contact.phone || "Not Provided");
    const safeSubject = escapeHtml(contact.subject || "General Inquiry");
    const safeMessage = escapeHtml(contact.message);
    const safeId = escapeHtml(contact.id);

    const mailOptions = {
      replyTo: contact.email || undefined,
      subject: `📬 New Web Inquiry: ${contact.subject || "General Inquiry"} — from ${contact.name}`,
      text: `New Contact Submission:\nName: ${contact.name}\nEmail: ${contact.email}\nPhone: ${contact.phone || "N/A"}\nSubject: ${contact.subject || "General"}\nMessage: ${contact.message}`,
      html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Inquiry from ${safeName}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 24px 0;">
          <tr>
            <td align="center">
              <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
                
                <!-- HEADER BANNER -->
                <tr>
                  <td style="background: linear-gradient(135deg, #061220 0%, #091f38 50%, #040d1a 100%); padding: 32px 28px; text-align: left; border-bottom: 2px solid #0089C9;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: #59D2F3; margin-bottom: 6px;">
                      📩 Real-Time Web Desk Notification
                    </div>
                    <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">
                      New Contact Form Inquiry
                    </h1>
                    <p style="margin: 6px 0 0 0; color: #94a3b8; font-size: 13px;">
                      Submitted on ${escapeHtml(dateStr)} ${safeId ? `· ID: <strong style="color: #ffffff;">#${safeId}</strong>` : ""}
                    </p>
                  </td>
                </tr>

                <!-- SENDER DETAILS -->
                <tr>
                  <td style="padding: 24px 28px 12px 28px;">
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 10px;">
                        Sender Contact Details
                      </div>
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; color: #334155;">
                        <tr>
                          <td style="padding: 4px 0; width: 120px; font-weight: bold; color: #64748b;">Full Name:</td>
                          <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${safeName}</td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Email Address:</td>
                          <td style="padding: 4px 0;"><a href="mailto:${safeEmail}" style="color: #0284c7; text-decoration: none; font-weight: 600;">${safeEmail}</a></td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Phone Number:</td>
                          <td style="padding: 4px 0; font-weight: 600; color: #334155;">${safePhone}</td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Subject / Dept:</td>
                          <td style="padding: 4px 0; font-weight: 700; color: #0284c7;">${safeSubject}</td>
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- INQUIRY MESSAGE -->
                <tr>
                  <td style="padding: 12px 28px 24px 28px;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 8px;">
                      Message Content
                    </div>
                    <div style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 18px; font-size: 14px; line-height: 1.6; color: #1e293b; white-space: pre-wrap;">${safeMessage}</div>
                  </td>
                </tr>

                <!-- FOOTER -->
                <tr>
                  <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
                    Pool Supply Wholesalers Automated Telemetry Notification · Delivered to ${escapeHtml(getAdminRecipients().join(", "))}
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
      `,
    };

    const result = await dispatchEmail(mailOptions);
    return result;
  } catch (error: any) {
    console.error("[Email Service] Error preparing contact notification email:", error);
    return { success: false, error: error.message };
  }
}

export interface SendChatEmailPayload {
  sessionId: string;
  senderName?: string;
  senderEmail?: string;
  senderPhone?: string;
  messageText: string;
  timestamp?: string;
  recipients?: string[];
}

export async function sendFirstChatMessageAdminNotification(payload: SendChatEmailPayload) {
  try {
    const dateStr = new Date(payload.timestamp || Date.now()).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const safeName = escapeHtml(payload.senderName || "Website Visitor");
    const safeEmail = escapeHtml(payload.senderEmail || "Not Provided");
    const safePhone = escapeHtml(payload.senderPhone || "Not Provided");
    const safeSessionId = escapeHtml(payload.sessionId);
    const safeMessage = escapeHtml(payload.messageText);
    const textSnippet =
      payload.messageText.length > 50
        ? payload.messageText.substring(0, 47) + "..."
        : payload.messageText;
    const safeSubjectSnippet = sanitizeHeader(textSnippet);

    const recipients =
      payload.recipients && payload.recipients.length > 0
        ? payload.recipients
        : getAdminRecipients();

    const mailOptions = {
      recipients,
      replyTo: payload.senderEmail || undefined,
      subject: `💬 New Live Chat: "${safeSubjectSnippet}" — from ${safeName}`,
      text: `New Live Chat Started\n\nSession ID: #${payload.sessionId}\nVisitor Name: ${payload.senderName || "Website Visitor"}\nEmail: ${payload.senderEmail || "Not Provided"}\nPhone: ${payload.senderPhone || "Not Provided"}\nTime: ${dateStr}\n\nFirst Message:\n${payload.messageText}\n\nOpen Live Chat in Admin Dashboard:\nhttps://www.poolsupplywholesalers.com/admin/chat?session=${encodeURIComponent(payload.sessionId)}`,
      html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Live Chat from ${safeName}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 24px 0;">
          <tr>
            <td align="center">
              <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
                
                <!-- HEADER BANNER -->
                <tr>
                  <td style="background: linear-gradient(135deg, #061220 0%, #091f38 50%, #040d1a 100%); padding: 32px 28px; text-align: left; border-bottom: 2px solid #0089C9;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: #59D2F3; margin-bottom: 6px;">
                      💬 Real-Time Live Chat Alert
                    </div>
                    <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">
                      New Visitor Started Live Chat
                    </h1>
                    <p style="margin: 6px 0 0 0; color: #94a3b8; font-size: 13px;">
                      Session ID: <strong style="color: #ffffff; font-family: monospace;">#${safeSessionId}</strong> · ${escapeHtml(dateStr)}
                    </p>
                  </td>
                </tr>

                <!-- VISITOR DETAILS -->
                <tr>
                  <td style="padding: 24px 28px 12px 28px;">
                    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                      <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 10px;">
                        Visitor Information
                      </div>
                      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; color: #334155;">
                        <tr>
                          <td style="padding: 4px 0; width: 120px; font-weight: bold; color: #64748b;">Visitor Name:</td>
                          <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${safeName}</td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Email Address:</td>
                          <td style="padding: 4px 0;">${payload.senderEmail ? `<a href="mailto:${safeEmail}" style="color: #0284c7; text-decoration: none; font-weight: 600;">${safeEmail}</a>` : `<span style="color: #94a3b8;">Not Provided</span>`}</td>
                        </tr>
                        <tr>
                          <td style="padding: 4px 0; font-weight: bold; color: #64748b;">Phone Number:</td>
                          <td style="padding: 4px 0; font-weight: 600; color: #334155;">${safePhone}</td>
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- FIRST MESSAGE -->
                <tr>
                  <td style="padding: 12px 28px 24px 28px;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 8px;">
                      First Chat Message
                    </div>
                    <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px; font-size: 14px; line-height: 1.6; color: #166534; white-space: pre-wrap; font-weight: 500;">${safeMessage}</div>
                  </td>
                </tr>

                <!-- ACTION BUTTON -->
                <tr>
                  <td align="center" style="padding: 0 28px 32px 28px;">
                    <a href="https://www.poolsupplywholesalers.com/admin/chat?session=${encodeURIComponent(payload.sessionId)}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 800; padding: 14px 28px; border-radius: 12px; box-shadow: 0 4px 12px rgba(2,132,199,0.35); text-transform: uppercase; letter-spacing: 0.5px;">
                      Open Live Chat in Admin Dashboard →
                    </a>
                  </td>
                </tr>

                <!-- FOOTER -->
                <tr>
                  <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
                    Pool Supply Wholesalers Automated Telemetry Notification · Delivered to ${escapeHtml(recipients.join(", "))}
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
      `,
    };

    const result = await dispatchEmail(mailOptions);
    return result;
  } catch (error: any) {
    console.error("[Email Service] Error sending live chat notification:", error);
    return { success: false, error: error.message };
  }
}


function buildSimpleAdminEmailHtml(opts: {
  badge: string;
  heading: string;
  subtitle: string;
  rows: Array<{ label: string; value: string; isEmail?: boolean }>;
  bodyTitle?: string;
  bodyText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}) {
  const rowsHtml = opts.rows
    .map(
      (r) => `
      <tr>
        <td style="padding: 5px 0; width: 140px; font-weight: bold; color: #64748b; vertical-align: top;">${escapeHtml(r.label)}:</td>
        <td style="padding: 5px 0; font-weight: 600; color: #0f172a;">${
          r.isEmail && r.value
            ? `<a href="mailto:${escapeHtml(r.value)}" style="color: #0284c7; text-decoration: none;">${escapeHtml(r.value)}</a>`
            : escapeHtml(r.value || "Not Provided")
        }</td>
      </tr>`,
    )
    .join("");

  const bodyBlock = opts.bodyText
    ? `
      <tr>
        <td style="padding: 12px 28px 20px 28px;">
          <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 8px;">
            ${escapeHtml(opts.bodyTitle || "Details")}
          </div>
          <div style="background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; font-size: 14px; line-height: 1.6; color: #1e293b; white-space: pre-wrap;">${escapeHtml(opts.bodyText)}</div>
        </td>
      </tr>`
    : "";

  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `
      <tr>
        <td align="center" style="padding: 8px 28px 28px 28px;">
          <a href="${escapeHtml(opts.ctaUrl)}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 800; padding: 14px 28px; border-radius: 12px; text-transform: uppercase; letter-spacing: 0.5px;">
            ${escapeHtml(opts.ctaLabel)}
          </a>
        </td>
      </tr>`
      : "";

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(opts.heading)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 24px 0;">
      <tr>
        <td align="center">
          <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
            <tr>
              <td style="background: linear-gradient(135deg, #061220 0%, #091f38 50%, #040d1a 100%); padding: 30px 28px; text-align: left; border-bottom: 2px solid #0089C9;">
                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: #59D2F3; margin-bottom: 6px;">
                  ${escapeHtml(opts.badge)}
                </div>
                <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 900;">
                  ${escapeHtml(opts.heading)}
                </h1>
                <p style="margin: 6px 0 0 0; color: #94a3b8; font-size: 13px;">
                  ${escapeHtml(opts.subtitle)}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding: 22px 28px 12px 28px;">
                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; color: #334155;">
                    ${rowsHtml}
                  </table>
                </div>
              </td>
            </tr>
            ${bodyBlock}
            ${ctaBlock}
            <tr>
              <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 28px; text-align: center; font-size: 11px; color: #94a3b8;">
                Pool Supply Wholesalers Automated Notification · Delivered to ${escapeHtml(getAdminRecipients().join(", "))}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

export async function sendQuoteRequestAdminNotification(payload: {
  quoteId: string;
  projectName: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCompany?: string;
  projectLocation?: string;
  targetCompletionDate?: string;
  estimatedBudget?: number;
  notes?: string;
  items?: Array<{ name?: string; qty?: number; price?: number }>;
}) {
  try {
    const dateStr = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    const itemsSummary = (payload.items || [])
      .map((i) => `- ${i.name || "Item"} (Qty: ${i.qty || 1}${i.price ? `, $${Number(i.price).toFixed(2)}` : ""})`)
      .join("\n");
    const fullNotes = [payload.notes, itemsSummary ? `Requested Items:\n${itemsSummary}` : ""]
      .filter(Boolean)
      .join("\n\n");

    return await dispatchEmail({
      replyTo: payload.customerEmail || undefined,
      subject: `📋 New Quote Request #${payload.quoteId}: ${payload.projectName} — from ${payload.customerName}`,
      text: `New Commercial Quote Request #${payload.quoteId}\nProject: ${payload.projectName}\nCustomer: ${payload.customerName}\nEmail: ${payload.customerEmail || "N/A"}\nPhone: ${payload.customerPhone || "N/A"}\nCompany: ${payload.customerCompany || "N/A"}\n\n${fullNotes}`,
      html: buildSimpleAdminEmailHtml({
        badge: "📋 Commercial Quote Request Alert",
        heading: `New Quote Request #${payload.quoteId}`,
        subtitle: `Submitted on ${dateStr}`,
        rows: [
          { label: "Project Name", value: payload.projectName },
          { label: "Customer Name", value: payload.customerName },
          { label: "Email", value: payload.customerEmail || "", isEmail: true },
          { label: "Phone", value: payload.customerPhone || "Not Provided" },
          { label: "Company", value: payload.customerCompany || "Not Provided" },
          { label: "Location", value: payload.projectLocation || "Not Provided" },
          { label: "Target Date", value: payload.targetCompletionDate || "Next 30 Days" },
          ...(payload.estimatedBudget
            ? [{ label: "Est. Budget", value: `$${Number(payload.estimatedBudget).toLocaleString()}` }]
            : []),
        ],
        bodyTitle: "Project Notes & Requested Equipment",
        bodyText: fullNotes || "No additional notes provided.",
        ctaLabel: "Open Quotes in Admin Dashboard →",
        ctaUrl: "https://www.poolsupplywholesalers.com/admin/quotes",
      }),
    });
  } catch (error: any) {
    console.error("[Email Service] Error sending quote notification:", error);
    return { success: false, error: error.message };
  }
}

export async function sendReturnRequestAdminNotification(payload: {
  rmaId: string;
  orderId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  reason: string;
  preferredResolution?: string;
  notes?: string;
  orderTotal?: number;
}) {
  try {
    const dateStr = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    return await dispatchEmail({
      replyTo: payload.customerEmail || undefined,
      subject: `↩️ New Return / RMA Request ${payload.rmaId} (Order #${payload.orderId})`,
      text: `New Return / RMA Request ${payload.rmaId}\nOrder ID: #${payload.orderId}\nCustomer: ${payload.customerName || "Customer"}\nEmail: ${payload.customerEmail || "N/A"}\nReason: ${payload.reason}\nResolution: ${payload.preferredResolution || "N/A"}\nNotes: ${payload.notes || "N/A"}`,
      html: buildSimpleAdminEmailHtml({
        badge: "↩️ Return / RMA Request Alert",
        heading: `New Return Request ${payload.rmaId}`,
        subtitle: `Order #${payload.orderId} · Submitted on ${dateStr}`,
        rows: [
          { label: "RMA ID", value: payload.rmaId },
          { label: "Order ID", value: `#${payload.orderId}` },
          { label: "Customer", value: payload.customerName || "Commercial Client" },
          { label: "Email", value: payload.customerEmail || "", isEmail: true },
          { label: "Phone", value: payload.customerPhone || "Not Provided" },
          { label: "Reason", value: payload.reason },
          { label: "Preferred Action", value: payload.preferredResolution || "Replacement Unit" },
          ...(payload.orderTotal
            ? [{ label: "Order Total", value: `$${Number(payload.orderTotal).toFixed(2)}` }]
            : []),
        ],
        bodyTitle: "Customer Return Notes",
        bodyText: payload.notes || "No additional notes provided.",
        ctaLabel: "Open Returns in Admin Dashboard →",
        ctaUrl: "https://www.poolsupplywholesalers.com/admin/returns",
      }),
    });
  } catch (error: any) {
    console.error("[Email Service] Error sending return notification:", error);
    return { success: false, error: error.message };
  }
}

export async function sendNewsletterSubscriberAdminNotification(payload: { email: string }) {
  try {
    const dateStr = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    return await dispatchEmail({
      replyTo: payload.email,
      subject: `📰 New Newsletter Subscriber: ${payload.email}`,
      text: `New Newsletter Subscriber\nEmail: ${payload.email}\nSubscribed on: ${dateStr}`,
      html: buildSimpleAdminEmailHtml({
        badge: "📰 Newsletter Subscription Alert",
        heading: "New Email Subscriber",
        subtitle: `Subscribed on ${dateStr}`,
        rows: [
          { label: "Subscriber Email", value: payload.email, isEmail: true },
          { label: "Source", value: "Website Footer Newsletter Form" },
        ],
        ctaLabel: "Open Admin Dashboard →",
        ctaUrl: "https://www.poolsupplywholesalers.com/admin",
      }),
    });
  } catch (error: any) {
    console.error("[Email Service] Error sending newsletter notification:", error);
    return { success: false, error: error.message };
  }
}

export async function sendNewReviewAdminNotification(payload: {
  productId: string;
  productName?: string;
  author: string;
  rating: number;
  title?: string;
  content: string;
}) {
  try {
    const dateStr = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    const stars = "★".repeat(Math.max(1, Math.min(5, Math.round(payload.rating || 5))));
    return await dispatchEmail({
      subject: `⭐ New ${payload.rating}-Star Product Review from ${payload.author}`,
      text: `New Product Review (${payload.rating}/5)\nProduct: ${payload.productName || payload.productId}\nAuthor: ${payload.author}\nTitle: ${payload.title || ""}\nReview: ${payload.content}`,
      html: buildSimpleAdminEmailHtml({
        badge: "⭐ New Customer Review Alert",
        heading: `${stars} (${payload.rating}/5) Product Review`,
        subtitle: `Submitted on ${dateStr}`,
        rows: [
          { label: "Product", value: payload.productName || payload.productId },
          { label: "Product ID", value: payload.productId },
          { label: "Reviewer", value: payload.author },
          { label: "Review Title", value: payload.title || "No Title" },
        ],
        bodyTitle: "Review Content",
        bodyText: payload.content,
        ctaLabel: "View Product Page →",
        ctaUrl: `https://www.poolsupplywholesalers.com/products/${encodeURIComponent(payload.productId)}`,
      }),
    });
  } catch (error: any) {
    console.error("[Email Service] Error sending review notification:", error);
    return { success: false, error: error.message };
  }
}

export async function sendNewCustomerSignupAdminNotification(payload: {
  name: string;
  email?: string;
  phone?: string;
}) {
  try {
    const dateStr = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    return await dispatchEmail({
      replyTo: payload.email || undefined,
      subject: `👤 New Customer Account Registered: ${payload.name}`,
      text: `New Customer Registration\nName: ${payload.name}\nEmail: ${payload.email || "N/A"}\nPhone: ${payload.phone || "N/A"}\nRegistered on: ${dateStr}`,
      html: buildSimpleAdminEmailHtml({
        badge: "👤 New Customer Signup Alert",
        heading: "New Customer Account Created",
        subtitle: `Registered on ${dateStr}`,
        rows: [
          { label: "Customer Name", value: payload.name },
          { label: "Email", value: payload.email || "", isEmail: true },
          { label: "Phone", value: payload.phone || "Not Provided" },
        ],
        ctaLabel: "Open Customers in Admin Dashboard →",
        ctaUrl: "https://www.poolsupplywholesalers.com/admin/customers",
      }),
    });
  } catch (error: any) {
    console.error("[Email Service] Error sending customer signup notification:", error);
    return { success: false, error: error.message };
  }
}
