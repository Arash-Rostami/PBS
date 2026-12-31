import { existsSync } from 'node:fs';

const porterraPdf = '/products/porterra/porterra.pdf';

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.0.*.*'],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
    ...['/:file(.*\\.(?:mp4|webp|png|jpg|jpeg|svg|woff2))', '/vendor/:path*', '/products/:file(.*\\.(?:js|css|json|pdf|webm|lottie))'].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
    })),
  ],
  env: {
    AI_MODEL: process.env.GEMINI_MODEL || '',
    PORTERRA_CATALOG: existsSync(`public${porterraPdf}`) ? porterraPdf : '',
  },
};

export default nextConfig;
