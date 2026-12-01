import type { NextConfig } from 'next';

// a static export: `next build` writes the whole site to out/. On GitHub Pages the site lives under /alibio:
// the deploy workflow sets NEXT_PUBLIC_BASE_PATH, and lib/site.ts `withBase` prefixes the kit's own paths.
const nextConfig: NextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default nextConfig;
