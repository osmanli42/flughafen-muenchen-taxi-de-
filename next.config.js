const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lokal: Assets/Seiten der statischen Site (FMT Frontend, :3002) durchreichen – live macht das nginx
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    const s = process.env.FMT_STATIC_URL || 'http://localhost:3002';
    return [
      { source: '/assets/:p*', destination: `${s}/assets/:p*` },
      { source: '/images/:p*', destination: `${s}/images/:p*` },
      { source: '/:page(index|anfrage|preise|business|fuhrpark|kontakt|impressum|datenschutz).html', destination: `${s}/:page.html` },
    ];
  },
  images: {
    domains: ['maps.googleapis.com', 'maps.gstatic.com'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
