import { migratedMediaResponse } from "../shared/media-redirects.mjs";
// Hidden Reef is hosted only in its standalone Cloudflare project.
function onRequestHiddenReef(context) {
  const url = new URL(context.request.url);
  const match = url.pathname.match(/^\/prototypes\/(?:hidden-reef|hidden-reef-header-preview)(?:\/(.*))?$/);
  if (!match) return null;
  const target = new URL('https://hidden-reef.pages.dev/' + (match[1] || ''));
  target.search = url.search;
  return Response.redirect(target.href, 302);
}
const GOOGLE_ANALYTICS_ID = "G-S7VKNPPZHV";
const FINAL_BLOW_SERVICE_WORKER_PATH = "/games/2026-08-20/final-blow/sw.js";

const BLOCKED_SOURCE_PREFIXES = [
  "/.claude/",
  "/.git/",
  "/.github/",
  "/.wrangler/",
  "/functions/",
  "/public/spreadsheets/",
  "/scripts/",
  "/stock-market-src/",
  "/tmp/",
  "/workers/",
];

const BLOCKED_SOURCE_PATHS = new Set([
  "/.claude",
  "/.git",
  "/.github",
  "/.wrangler",
  "/functions",
  "/ops/migrate_amiga_audio_to_r2.sh",
  "/public/spreadsheets",
  "/scripts",
  "/stock-market-src",
  "/tmp",
  "/workers",
]);

const BLOCKED_SOURCE_FILE_NAMES = new Set([
  ".env",
  ".env.local",
  ".npmrc",
  ".yarnrc",
  "package-lock.json",
  "package.json",
  "pnpm-lock.yaml",
  "wrangler.toml",
  "yarn.lock",
]);

class GoogleAnalyticsInjector {
  element(element) {
    element.append(
      `
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GOOGLE_ANALYTICS_ID}', location.search.includes('q=') ?
    {page_location: location.origin + location.pathname} : {});
</script>`,
      { html: true },
    );
  }
}

function notFound() {
  return new Response("Not Found\n", {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

function isBlockedSourcePath(pathname) {
  if (pathname === "/.well-known" || pathname.startsWith("/.well-known/")) {
    return false;
  }

  if (BLOCKED_SOURCE_PATHS.has(pathname)) return true;
  if (BLOCKED_SOURCE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return true;
  }

  const fileName = pathname.split("/").filter(Boolean).pop();
  return Boolean(fileName && BLOCKED_SOURCE_FILE_NAMES.has(fileName));
}

export async function onRequest(context) {
  const mediaRedirect = migratedMediaResponse(context.request);
  if (mediaRedirect) return mediaRedirect;
  const reefRedirect = onRequestHiddenReef(context); if (reefRedirect) return reefRedirect;
  const url = new URL(context.request.url);
  const retiredPaths = [
    "/about", "/about/", "/about/index.html",
    "/demos/bauder-signs",
    "/demos/assets/bauder-signs.jpg",
    "/games/2026-06-06/missile-command-3js",
    "/games/2026-06-06/missile-command-3js/",
    "/games/2026-06-06/missile-command-3js/index.html",
  ];

  // The shared games route lives on the canonical domain, not the Pages alias.
  if (url.hostname === "jez237-site.pages.dev" &&
      (url.pathname === "/games" || url.pathname.startsWith("/games/"))) {
    url.hostname = "jez237.com";
    return Response.redirect(url.toString(), 307);
  }
  if (url.hostname === "www.jez237.com") {
    url.hostname = "jez237.com";
    return Response.redirect(url.toString(), 301);
  }

  if (isBlockedSourcePath(url.pathname)) {
    return notFound();
  }

  if (retiredPaths.includes(url.pathname)
    // Do not fall through to cached entry pages or assets from this retired release.
    || /^\/(?:games|multimedia)\/project-237(?:\/|$)/.test(url.pathname)
    || url.pathname === "/games/previews/project-237.webp"
    || url.pathname === "/demos/assets/project-237.webp"
    || url.pathname === "/assets/home-cards/project-237-grain.png"
    || url.pathname.startsWith("/demos/bauder-signs/")
    || url.pathname === "/prototypes/bauder-70"
    || url.pathname.startsWith("/prototypes/bauder-70/")
    || url.pathname === "/demos/elderwood-webgpu"
    || url.pathname.startsWith("/demos/elderwood-webgpu/")) {
    return notFound();
  }

  const response = await context.next();

  if (url.pathname === FINAL_BLOW_SERVICE_WORKER_PATH) {
    const headers = new Headers(response.headers);
    // Pages' default four-hour JavaScript cache can pin a broken service
    // worker in browsers even after a deployment. Worker updates must always
    // reach the current production script.
    headers.set("Cache-Control", "no-store");
    headers.set("Service-Worker-Allowed", "/games/2026-08-20/final-blow/");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  const contentType = response.headers.get("content-type") || "";

  // LACUNA is a standalone player. Its optional specimen history stays local;
  // do not insert the site analytics tag into the experiment itself.
  if (url.pathname.startsWith("/screening/")
    || url.pathname === "/demos/lacuna-07"
    || url.pathname.startsWith("/demos/lacuna-07/")
    || !contentType.includes("text/html")) {
    return response;
  }

  return new HTMLRewriter()
    .on("head", new GoogleAnalyticsInjector())
    .transform(response);
}
