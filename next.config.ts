import type { NextConfig } from "next";

/**
 * `npm run build:static` (STATIC_EXPORT=1) writes a plain static site to out/
 * for Cloudflare (wrangler.jsonc). Static exports do not support Cache
 * Components / Partial Prefetching yet, so they are off in that build only.
 */
const staticExport = process.env.STATIC_EXPORT === "1";

/**
 * MariaDB-WASM (public/mariadb) uses threads, which browsers allow only on
 * cross-origin isolated pages. Static exports cannot set headers here, so the
 * deployed site gets the same two headers from public/_headers.
 */
const isolation = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];

const nextConfig: NextConfig = {
  ...(staticExport
    ? { output: "export" as const, trailingSlash: false }
    : { cacheComponents: true, partialPrefetching: true, headers: async () => [{ source: "/:path*", headers: isolation }] }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
