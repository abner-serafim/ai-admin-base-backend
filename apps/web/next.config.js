/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@shared/contracts'],
};

module.exports = nextConfig;
