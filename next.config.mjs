/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.0.*.*'],
  env: { AI_MODEL: process.env.GEMINI_MODEL || '' },
};

export default nextConfig;
