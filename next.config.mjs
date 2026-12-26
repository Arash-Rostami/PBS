import { existsSync } from 'node:fs';

const porterraPdf = '/products/porterra/porterra.pdf';

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.0.*.*'],
  env: {
    AI_MODEL: process.env.GEMINI_MODEL || '',
    PORTERRA_CATALOG: existsSync(`public${porterraPdf}`) ? porterraPdf : '',
  },
};

export default nextConfig;
