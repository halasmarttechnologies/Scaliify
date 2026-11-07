import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const isProd = process.env.NODE_ENV === "production";

// ─────────────────────────────────────────────────────────────
// Security HTTP Headers
// ─────────────────────────────────────────────────────────────

const securityHeaders = [
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-inline' https://link.msgsndr.com https://www.googletagmanager.com${!isProd ? " 'unsafe-eval'" : ""};
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      font-src 'self' https://fonts.gstatic.com data:;
      img-src 'self' data: https: blob:;
      connect-src 'self' ${!isProd ? "http://localhost:5000 http://127.0.0.1:5000 " : ""}https://api.scaliify.com https://backend.leadconnectorhq.com https://staging.backend.leadconnectorhq.com https://services.leadconnectorhq.com https://link.msgsndr.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com;
      frame-src 'self' https://link.msgsndr.com https://*.leadconnectorhq.com https://www.googletagmanager.com;
      frame-ancestors 'none';
      form-action 'self';
      base-uri 'self';
      object-src 'none';
      ${isProd ? "upgrade-insecure-requests;" : ""}
      report-uri /api/csp-report;
      report-to csp-endpoint;
    `
      .replace(/\s{2,}/g, " ")
      .trim(),
  },
  // Pairs with `report-to` above: the modern Reporting API successor to report-uri.
  // Both are sent because browser support is still split.
  {
    key: "Reporting-Endpoints",
    value: `csp-endpoint="/api/csp-report"`,
  },
];

// NOTE ON `'unsafe-inline'` IN script-src
//
// Removing it requires a per-request nonce, and Next.js only injects nonces
// during *dynamic* rendering — "Static pages are generated at build time, when
// no request or response headers exist, so no nonce can be injected"
// (node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md).
//
// All 62 pages of this site are currently prerendered. Adopting a nonce would
// convert every one of them to per-request SSR, which costs far more than it
// buys on a marketing site. It would also likely break Google Tag Manager,
// which injects further tags at runtime.
//
// The sequencing that makes sense: decide the consent/CMP approach first (it
// restructures the tag setup anyway), then revisit a nonce with `strict-dynamic`
// against whatever tag container survives. Until then `report-uri` above makes
// violations visible instead of silent.

// ─────────────────────────────────────────────────────────────
// Next.js Config
// ─────────────────────────────────────────────────────────────

const nextConfig: NextConfig = {
  transpilePackages: ["@scaliify/shared"],

  // Never expose the framework version header
  poweredByHeader: false,

  // ── Source Map Protection ──────────────────────────────────
  // Disabling source maps in production prevents anyone from
  // reading your original source code via DevTools > Sources.
  // Minified/mangled output is all they will see.
  productionBrowserSourceMaps: false,

  // ── Compiler Options ──────────────────────────────────────
  compiler: {
    // Remove all console.* calls from production builds
    // so internal logs never appear in the browser console
    removeConsole: isProd
      ? { exclude: ["error"] } // keep console.error for runtime errors only
      : false,

    // `reactRemoveProperties` was removed deliberately: it stripped data-testid
    // from production builds, which breaks e2e selectors against a real build
    // while deterring nobody — client bundles are public either way.
  },

  // ── Image Security ────────────────────────────────────────
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.scaliify.com" },
    ],
  },

  // ── Security Headers ──────────────────────────────────────
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },

  // ── Redirects ─────────────────────────────────────────────
  async redirects() {
    return [
      {
        source: "/insights/blog",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/insights/blog/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
      {
        source: "/services/hr-it-implementation",
        destination: "/services/implementation-optimisation",
        permanent: true,
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
