import type { NextConfig } from 'next';
import { pictureWidths } from './src/lib/picture-sizes';

/** Next.js needs its own inline scripts, so scripts are not restricted here. That would take a nonce on every request. */
const security = {
  'Content-Security-Policy': "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    loader: 'custom',
    loaderFile: './src/lib/picture-sizes.ts',
    imageSizes: pictureWidths.slice(0, 1),
    deviceSizes: pictureWidths.slice(1),
  },
  headers: () => [{ source: '/:path*', headers: Object.entries(security).map(([key, value]) => ({ key, value })) }],
};

export default nextConfig;
