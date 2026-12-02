import type { NextConfig } from 'next';

// A Next.js server on Vercel (docs/adr/0001): the request page, the Dashboard and the jobs need one. The pages that
// can be static still are; `next build` decides per route.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: { root: __dirname },
  // the photo credits are a plain file in public/; keep their clean URL
  async rewrites() {
    return [{ source: '/credits', destination: '/credits.html' }];
  },
  experimental: {
    // a Booking request carries its Proof of identity: a photo (downscaled in the browser) or a PDF of up to 4 MB.
    // Vercel refuses request bodies over 4.5 MB, so this stays under that.
    serverActions: { bodySizeLimit: '4.4mb' },
  },
};

export default nextConfig;
