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

      // 2. Global visitor access currently enabled (all countries allowed for payment/compliance verification;
      //    unwanted scraper/AI bots remain blocked above).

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
