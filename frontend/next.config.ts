import type { NextConfig } from 'next';
import { getDataSource } from './src/lib/config';

// Throws when neither an API address nor sample mode is set, so a bad setup cannot be published.
const source = getDataSource();

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
  },
  // The browser calls our own address and Next.js forwards it, so no cross-site rules are needed.
  async rewrites() {
    if (source.kind === 'sample') return [];
    return [{ source: '/api/v1/:path*', destination: `${source.baseUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
