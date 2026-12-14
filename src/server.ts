import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!/"unhandled"\s*:\s*true/.test(body)) {
    return response;
  }

  const capturedErr = consumeLastCapturedError();
  const errorMsg =
    capturedErr instanceof Error
      ? capturedErr.stack || capturedErr.message
      : capturedErr
        ? String(capturedErr)
        : `h3 swallowed SSR error: ${body}`;
  console.error(capturedErr ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(errorMsg), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      // ── Geographic & Scraper Bot Restrictions ──────────────────────────────────
      const userAgent = request.headers.get("user-agent") || "";
      const isSearchEngine =
        /googlebot|storebot-google|adsbot-google|google-inspectiontool|googleother|apis-google|mediapartners-google|google-read-aloud|feedfetcher-google|google-site-verification|duplexweb-google|google-extended|google-safety|bingbot|duckduckbot|applebot|stripe\/1\.0/i.test(
          userAgent,
        );

      // 1. Block unwanted scraper, AI training, and aggressive backlink bots
      if (
        !isSearchEngine &&
        /bytespider|petalbot|scrapy|serankingbacklinksbot|mj12bot|dotbot|blexbot|barkrowler|dataforseobot|ahrefsbot|semrushbot|gptbot|claudebot|ccbot|amazonbot|anthropic-ai|omgili|meta-externalagent/i.test(
          userAgent,
        )
      ) {
        return new Response("Forbidden", {
          status: 403,
          headers: { "x-robots-tag": "noindex, nofollow" },
        });
      }

      // 2. Allow visitors from United States (US), Canada (CA), and Nepal (NP)
      const ALLOWED_COUNTRIES = new Set(["US", "CA", "NP"]);
      const country = (
        request.headers.get("x-vercel-ip-country") ||
        request.headers.get("cf-ipcountry") ||
        request.headers.get("x-country-code") ||
        ""
      )
        .trim()
        .toUpperCase();

      if (!isSearchEngine && country !== "" && !ALLOWED_COUNTRIES.has(country)) {
        const accept = request.headers.get("accept") || "";
        const isJson = accept.includes("application/json");

        if (isJson) {
          return new Response(
            JSON.stringify({ error: "Access Denied: Service unavailable in your region." }),
            {
              status: 403,
              headers: {
                "content-type": "application/json",
                "x-robots-tag": "noindex, nofollow",
                "cache-control": "private, no-cache, no-store, must-revalidate",
              },
            },
          );
        }

        let countryName = country;
        try {
          const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
          countryName = regionNames.of(country) || country;
        } catch {
          countryName = country;
        }
        const safeCountryName = countryName.replace(/[<>&"']/g, "");

        return new Response(
          `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>403 Forbidden - Access Restricted</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
    .card { max-width: 500px; width: 100%; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 36px 28px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 9999px; background: rgba(239, 68, 68, 0.15); color: #ef4444; font-size: 13px; font-weight: 600; margin-bottom: 16px; }
    h1 { font-size: 22px; margin: 0 0 12px; color: #ffffff; }
    p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0 0 16px; }
    .notice { background: rgba(15, 23, 42, 0.6); border: 1px solid #334155; border-radius: 10px; padding: 14px; font-size: 13px; color: #cbd5e1; text-align: left; margin: 16px 0; }
    .footer { font-size: 12px; color: #64748b; margin-top: 24px; padding-top: 16px; border-top: 1px solid #334155; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">HTTP 403 Forbidden</div>
    <h1>Access Restricted from Your Region</h1>
    <p>Access to Pool Supply Wholesalers is currently unavailable for visitors originating from <strong>${safeCountryName}</strong>.</p>
    <div class="notice">
      Pool Supply Wholesalers is a North American wholesale distributor serving licensed commercial pool operators and US residential swimming pools.
    </div>
    <div class="footer">Pool Supply Wholesalers &bull; 412 Ezell Pike, Nashville, TN 37217 &bull; sales@psws.us</div>
  </div>
</body>
</html>`,
          {
            status: 403,
            headers: {
              "content-type": "text/html; charset=utf-8",
              "x-robots-tag": "noindex, nofollow",
              "cache-control": "private, no-cache, no-store, must-revalidate",
            },
          },
        );
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error: any) {
      console.error(error);
      const errorMsg = error instanceof Error ? error.stack || error.message : String(error);
      return new Response(renderErrorPage(errorMsg), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
